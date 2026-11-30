// React bindings. Plain createElement — ships without a build step, works with React 17–19.
import { createElement as h, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSherlang } from '../index.js';

/**
 * const { language, prompt, choose, result, status } = useSherlang({ supported: ['en','uk','pl'] })
 */
export function useSherlang(options = {}) {
  const optsRef = useRef(options);
  optsRef.current = options;
  const key = JSON.stringify({ s: options.supported, ip: Boolean(options.ip), d: options.default, a: options.audience });
  const [state, setState] = useState({ status: 'idle', result: null, error: null });
  const instance = useMemo(() => createSherlang(optsRef.current), [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, status: 'detecting' }));
    const off = instance.on('change', (result) => alive && setState({ status: 'ready', result, error: null }));
    instance
      .detect()
      .then((result) => alive && setState({ status: 'ready', result, error: null }))
      .catch((error) => alive && setState({ status: 'error', result: null, error }));
    const stop = optsRef.current.observeKeyboard === false ? null : instance.observe();
    return () => {
      alive = false;
      off();
      if (stop) stop();
      instance.destroy();
    };
  }, [instance]);

  const [dismissed, setDismissed] = useState(false);
  const choose = useCallback(
    (lang, opts) => {
      const result = instance.choose(lang, opts);
      setState({ status: 'ready', result, error: null });
      optsRef.current.onChoose && optsRef.current.onChoose(lang);
    },
    [instance],
  );
  const dismiss = useCallback(() => setDismissed(true), []);
  const result = state.result;
  return {
    status: state.status,
    error: state.error,
    result,
    language: result ? result.language : options.default || null,
    confidence: result ? result.confidence : 0,
    prompt: result && result.ask && !dismissed ? result.prompt : null,
    candidates: result ? result.candidates : [],
    choose,
    dismiss,
    reset: () => setState({ status: 'ready', result: instance.reset(), error: null }),
    feedTyped: (obs) => setState({ status: 'ready', result: instance.feedTyped(obs), error: null }),
  };
}

const css = {
  backdrop: { position: 'fixed', inset: 0, zIndex: 2147483000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(20,16,28,.38)', backdropFilter: 'blur(6px)' },
  card: { width: 'min(420px, 100%)', background: 'var(--sherlang-paper, #fff)', color: 'var(--sherlang-ink, #1c1a22)', borderRadius: 18, padding: 24, boxShadow: '0 24px 60px -18px rgba(20,16,28,.45)', font: '16px/1.45 var(--sherlang-font, ui-sans-serif, system-ui, sans-serif)' },
  title: { margin: '0 0 4px', font: '700 22px/1.2 inherit', fontSize: 22, fontWeight: 700 },
  sub: { margin: '0 0 18px', opacity: 0.68 },
  opts: { display: 'grid', gap: 10 },
  opt: { all: 'unset', boxSizing: 'border-box', cursor: 'pointer', padding: '14px 16px', borderRadius: 12, border: '1.5px solid rgba(0,0,0,.14)', fontSize: 18, fontWeight: 600 },
  lead: { background: 'var(--sherlang-accent, #5b2bd6)', borderColor: 'var(--sherlang-accent, #5b2bd6)', color: 'var(--sherlang-on-accent, #fff)' },
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, gap: 12, fontSize: 14 },
  more: { all: 'unset', cursor: 'pointer', color: 'var(--sherlang-accent, #5b2bd6)', textDecoration: 'underline', textUnderlineOffset: 3 },
  list: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 6, marginTop: 12, maxHeight: 220, overflow: 'auto' },
  item: { all: 'unset', cursor: 'pointer', padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(0,0,0,.12)', fontSize: 15 },
};

/**
 * <LanguagePrompt prompt={prompt} onChoose={choose} all={candidates} />
 * Unstyled-ish defaults via CSS variables (--sherlang-accent, --sherlang-paper, --sherlang-ink,
 * --sherlang-font). Pass `render` to draw it yourself and keep only the logic.
 */
export function LanguagePrompt({ prompt, onChoose, onDismiss, all = [], render, className, style }) {
  const [remember, setRemember] = useState(true);
  const [open, setOpen] = useState(Boolean(prompt && prompt.showAll));
  const first = useRef(null);
  useEffect(() => {
    if (first.current) first.current.focus();
    const onKey = (e) => e.key === 'Escape' && onDismiss && onDismiss();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onDismiss]);
  if (!prompt) return null;
  const pick = (tag) => onChoose && onChoose(tag, { remember });
  if (render) return render({ prompt, pick, remember, setRemember, all });
  const shown = new Set(prompt.options.map((o) => o.tag));
  const rest = all.filter((c) => !shown.has(c.tag));
  return h(
    'div',
    { style: css.backdrop, onClick: (e) => e.target === e.currentTarget && onDismiss && onDismiss() },
    h(
      'div',
      { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'sherlang-title', lang: prompt.lang, dir: prompt.dir, className, style: { ...css.card, ...style } },
      h('h2', { id: 'sherlang-title', style: css.title }, prompt.title),
      h('p', { style: css.sub }, prompt.subtitle),
      h(
        'div',
        { style: css.opts },
        prompt.options.map((o, i) =>
          h('button', { key: o.tag, ref: i === 0 ? first : undefined, type: 'button', lang: o.tag, dir: o.dir, onClick: () => pick(o.tag), style: { ...css.opt, ...(i === 0 ? css.lead : null) } }, o.label),
        ),
      ),
      h(
        'div',
        { style: css.row },
        h('label', { style: { display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: remember, onChange: (e) => setRemember(e.target.checked) }), prompt.remember),
        rest.length ? h('button', { type: 'button', style: css.more, 'aria-expanded': open, onClick: () => setOpen(!open) }, prompt.other) : null,
      ),
      open && rest.length ? h('div', { style: css.list }, rest.map((c) => h('button', { key: c.tag, type: 'button', lang: c.tag, style: css.item, onClick: () => pick(c.tag) }, c.label))) : null,
    ),
  );
}

const Ctx = createContext(null);

/** <SherlangProvider supported={['en','uk']}> … useLanguage() anywhere below. */
export function SherlangProvider({ children, prompt = true, ...options }) {
  const value = useSherlang(options);
  return h(
    Ctx.Provider,
    { value },
    children,
    prompt && value.prompt ? h(LanguagePrompt, { prompt: value.prompt, all: value.candidates, onChoose: value.choose, onDismiss: value.dismiss }) : null,
  );
}

export function useLanguage() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLanguage() must be used inside <SherlangProvider>');
  return v;
}
