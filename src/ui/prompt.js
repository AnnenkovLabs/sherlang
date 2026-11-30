// A framework-free "which language?" chooser. Shadow DOM, so your CSS and ours never fight.
// Endonyms only — never flags (🇺🇸 for English insults the British, 🇷🇺 for Russian insults half of
// the people who read it).

const CSS = `
:host{all:initial}
.wrap{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;
  background:color-mix(in oklab,var(--sl-ink) 38%,transparent);backdrop-filter:blur(6px);
  animation:fade .22s ease both;font:16px/1.45 var(--sl-font)}
.wrap.bottom{place-items:end center;background:transparent;backdrop-filter:none;pointer-events:none}
.card{pointer-events:auto;width:min(420px,100%);background:var(--sl-paper);color:var(--sl-ink);border-radius:18px;
  box-shadow:0 1px 0 color-mix(in oklab,var(--sl-ink) 10%,transparent),0 24px 60px -18px color-mix(in oklab,var(--sl-ink) 45%,transparent);
  padding:24px;animation:rise .32s cubic-bezier(.2,.9,.25,1.2) both}
h2{margin:0 0 4px;font:700 22px/1.2 var(--sl-font);letter-spacing:-.01em}
p{margin:0 0 18px;color:color-mix(in oklab,var(--sl-ink) 62%,var(--sl-paper))}
.opts{display:grid;gap:10px}
button.opt{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;
  padding:14px 16px;border-radius:12px;border:1.5px solid color-mix(in oklab,var(--sl-ink) 14%,transparent);font:600 18px/1.2 var(--sl-font);
  transition:transform .12s ease,border-color .12s ease,background .12s ease}
button.opt:hover{border-color:var(--sl-accent);background:color-mix(in oklab,var(--sl-accent) 8%,var(--sl-paper))}
button.opt:focus-visible{outline:3px solid color-mix(in oklab,var(--sl-accent) 55%,transparent);outline-offset:2px}
button.opt:active{transform:scale(.985)}
button.opt.lead{background:var(--sl-accent);border-color:var(--sl-accent);color:var(--sl-on-accent)}
button.opt.lead:hover{background:color-mix(in oklab,var(--sl-accent) 88%,var(--sl-ink))}
.hint{font:500 13px/1 var(--sl-font);opacity:.7}
.row{display:flex;align-items:center;justify-content:space-between;margin-top:16px;gap:12px}
label{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;user-select:none}
input{accent-color:var(--sl-accent);width:16px;height:16px;margin:0}
button.more{all:unset;cursor:pointer;font-size:14px;color:var(--sl-accent);text-decoration:underline;text-underline-offset:3px}
.list{display:none;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin-top:12px;max-height:220px;overflow:auto}
.list.open{display:grid}
.list button{all:unset;cursor:pointer;padding:8px 10px;border-radius:8px;font-size:15px;border:1px solid color-mix(in oklab,var(--sl-ink) 12%,transparent)}
.list button:hover{border-color:var(--sl-accent)}
@keyframes fade{from{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(10px) scale(.98)}}
@media (prefers-reduced-motion:reduce){.wrap,.card{animation:none}}
`;

function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(children)) if (c) n.append(c);
  return n;
}

/**
 * Show the chooser for `result.prompt` (or a prompt object you built yourself).
 * @returns {{ close: () => void }}
 */
export function showPrompt(input, options = {}) {
  const prompt = input && input.prompt ? input.prompt : input;
  if (!prompt || typeof document === 'undefined') return { close() {} };
  const {
    onChoose = () => {},
    onDismiss = () => {},
    mount = document.body,
    accent = '#5b2bd6',
    onAccent = '#ffffff',
    paper = null,
    ink = null,
    font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif',
    position = 'center',
    all = (input && input.candidates) || [],
    remember = true,
  } = options;
  const dark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const host = el('div', { 'data-sherlang': 'prompt' });
  const root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  host.style.setProperty('--sl-accent', accent);
  host.style.setProperty('--sl-on-accent', onAccent);
  host.style.setProperty('--sl-paper', paper || (dark ? '#17151c' : '#ffffff'));
  host.style.setProperty('--sl-ink', ink || (dark ? '#f3f0f7' : '#1c1a22'));
  host.style.setProperty('--sl-font', font);
  const lastFocus = document.activeElement;
  let rememberBox;
  const done = (tag) => {
    close();
    onChoose(tag, { remember: rememberBox ? rememberBox.checked : remember });
  };
  const opts = prompt.options.map((o, i) =>
    el('button', { class: `opt${i === 0 ? ' lead' : ''}`, type: 'button', lang: o.tag, dir: o.dir || 'auto', onclick: () => done(o.tag) }, [
      el('span', { text: o.label }),
      el('span', { class: 'hint', text: i === 0 ? '↵' : '' }),
    ]),
  );
  const shown = new Set(prompt.options.map((o) => o.tag));
  const rest = all.filter((c) => !shown.has(c.tag));
  const list = el('div', { class: `list${prompt.showAll ? ' open' : ''}`, role: 'list' }, rest.map((c) => el('button', { type: 'button', lang: c.tag, role: 'listitem', onclick: () => done(c.tag), text: c.label })));
  rememberBox = el('input', { type: 'checkbox', checked: remember });
  const card = el('div', { class: 'card', role: 'dialog', 'aria-modal': position === 'center' ? 'true' : 'false', 'aria-labelledby': 'sl-title', lang: prompt.lang, dir: prompt.dir }, [
    el('h2', { id: 'sl-title', text: prompt.title }),
    el('p', { text: prompt.subtitle }),
    el('div', { class: 'opts' }, opts),
    el('div', { class: 'row' }, [
      el('label', {}, [rememberBox, el('span', { text: prompt.remember })]),
      rest.length ? el('button', { class: 'more', type: 'button', 'aria-expanded': prompt.showAll ? 'true' : 'false', onclick: (e) => { list.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', list.classList.contains('open')); }, text: prompt.other }) : null,
    ]),
    list,
  ]);
  const wrap = el('div', { class: `wrap ${position}`, onclick: (e) => { if (e.target === wrap && position === 'center') dismiss(); } }, card);
  const onKey = (e) => {
    if (e.key === 'Escape') dismiss();
    if (e.key === 'Tab') {
      const f = [...root.querySelectorAll('button,input')].filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(root.activeElement || document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  };
  const style = el('style', { text: CSS });
  root.append(style, wrap);
  mount.append(host);
  document.addEventListener('keydown', onKey, true);
  requestAnimationFrame(() => opts[0] && opts[0].focus());
  function close() {
    document.removeEventListener('keydown', onKey, true);
    host.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function dismiss() {
    close();
    onDismiss();
  }
  return { close };
}
