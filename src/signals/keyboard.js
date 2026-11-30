// Keyboard evidence: the layout map (Chromium) and what the person actually types.
import { LAYOUT_MAP_RULES, CHAR_SIGNATURES, SCRIPT_RANGES } from '../data/layouts.js';

/** Match a layout map (Map or plain object, code → produced key) against known layouts. */
export function classifyLayoutMap(map) {
  if (!map) return null;
  const get = (code) => String((typeof map.get === 'function' ? map.get(code) : map[code]) || '').toLowerCase();
  for (const rule of LAYOUT_MAP_RULES) {
    if (Object.entries(rule.keys).every(([code, ch]) => get(code) === ch)) {
      if (rule.id === 'us') return { us: true, keys: [], source: 'layoutMap', label: 'US QWERTY', strength: 1 };
      return { keys: rule.lang ? [].concat(rule.lang) : [], region: rule.region || null, source: 'layoutMap', label: rule.id, trait: rule.trait || null, strength: Array.isArray(rule.lang) ? 0.7 : 1 };
    }
  }
  return null;
}

/**
 * navigator.keyboard.getLayoutMap() — Chromium only, secure contexts, blocked in cross-origin
 * iframes unless the "keyboard-map" permission policy allows it. Remember: it reports the first
 * ASCII-capable layout, so Cyrillic/Greek/Arabic users show up as their Latin layout.
 */
export async function readLayoutMap() {
  try {
    const kb = globalThis.navigator && globalThis.navigator.keyboard;
    if (!kb || typeof kb.getLayoutMap !== 'function') return null;
    const map = await kb.getLayoutMap();
    return classifyLayoutMap(map);
  } catch {
    return null;
  }
}

/** Which layouts a single typed character points to. */
export function charEvidence(ch) {
  if (!ch) return [];
  const c = ch.toLowerCase();
  const out = [];
  for (const sig of CHAR_SIGNATURES) if (sig.chars.includes(c)) out.push({ id: sig.chars, langs: sig.langs, strength: sig.strength });
  for (const r of SCRIPT_RANGES) if (r.re.test(ch)) out.push({ id: r.re.source, langs: r.langs, strength: r.strength, region: r.region });
  return out;
}

/** Turn character counts into layout observations the engine understands. */
export function observationsFromCounts(counts) {
  const groups = Object.values(counts);
  const score = {};
  const label = {};
  for (const g of groups) {
    const confidence = Math.min(1, 0.55 + 0.15 * g.count);
    const spec = 1 / Math.sqrt(g.langs.length);
    for (const l of g.langs) {
      score[l] = 1 - (1 - (score[l] || 0)) * (1 - g.strength * confidence * spec);
      label[l] = [...new Set([...(label[l] || []), ...g.sample])].slice(0, 6);
    }
  }
  const out = [];
  const covered = new Set();
  for (const [l, s] of Object.entries(score).sort((a, b) => b[1] - a[1])) {
    if (s < 0.5) continue;
    const region = groups.find((g) => g.region && g.langs.includes(l))?.region || null;
    out.push({ keys: [l], source: 'typed', strength: Math.round(s * 100) / 100, region, label: `${l} (${label[l].join(' ')})` });
    covered.add(l);
  }
  for (const g of groups) {
    if (g.langs.some((l) => covered.has(l))) continue;
    out.push({ keys: g.langs.slice(), source: 'typed', strength: Math.round(g.strength * 60) / 100, label: `${g.langs.join('/')} (${g.sample.join(' ')})` });
    g.langs.forEach((l) => covered.add(l));
  }
  return out;
}

/** Feed a string (e.g. from a test or a native app) and get the same observations. */
export function typedEvidence(text) {
  const counts = {};
  for (const ch of String(text || '')) {
    for (const e of charEvidence(ch)) {
      const g = (counts[e.id] = counts[e.id] || { langs: e.langs, strength: e.strength, region: e.region, count: 0, sample: [] });
      g.count++;
      if (!g.sample.includes(ch.toLowerCase())) g.sample.push(ch.toLowerCase());
    }
  }
  return observationsFromCounts(counts);
}

const IGNORE_SELECTOR = 'input[type=password],[autocomplete^="cc-"],[autocomplete="one-time-code"],[data-sherlang-ignore]';

/**
 * Watch typing (beforeinput / IME composition) and report which layouts appear.
 * Only counts of distinctive characters are kept — never the text, never password fields.
 */
export function createKeyboardObserver({ target = globalThis.document, onChange, debounce = 400, ignore } = {}) {
  const counts = {};
  let timer = null;
  let last = '';
  const emit = () => {
    timer = null;
    const obs = observationsFromCounts(counts);
    const sig = JSON.stringify(obs.map((o) => [o.keys, o.strength >= 0.8]));
    if (sig !== last) {
      last = sig;
      onChange && onChange(obs);
    }
  };
  const feed = (text, el) => {
    if (!text) return;
    if (el && el.closest && el.closest(IGNORE_SELECTOR)) return;
    if (ignore && el && ignore(el)) return;
    let touched = false;
    for (const ch of String(text).slice(0, 16)) {
      for (const e of charEvidence(ch)) {
        const g = (counts[e.id] = counts[e.id] || { langs: e.langs, strength: e.strength, region: e.region, count: 0, sample: [] });
        g.count++;
        if (g.sample.length < 4 && !g.sample.includes(ch.toLowerCase())) g.sample.push(ch.toLowerCase());
        touched = true;
      }
    }
    if (touched && !timer) timer = setTimeout(emit, debounce);
  };
  const onBeforeInput = (e) => {
    if (e.inputType && !/^insert(Text|CompositionText|ReplacementText)$/.test(e.inputType)) return;
    if (e.isComposing) return;
    feed(e.data, e.target);
  };
  const onCompositionEnd = (e) => feed(e.data, e.target);
  const onKeyDown = (e) => {
    if (supportsBeforeInput || e.isComposing || e.metaKey || (e.ctrlKey && !e.altKey)) return;
    if (e.key && [...e.key].length === 1) feed(e.key, e.target);
  };
  const supportsBeforeInput = typeof globalThis.InputEvent !== 'undefined' && 'getTargetRanges' in (globalThis.InputEvent.prototype || {});
  if (target && target.addEventListener) {
    target.addEventListener('beforeinput', onBeforeInput, true);
    target.addEventListener('compositionend', onCompositionEnd, true);
    target.addEventListener('keydown', onKeyDown, true);
  }
  return {
    observations: () => observationsFromCounts(counts),
    feed: (text) => feed(text, null),
    reset() {
      for (const k of Object.keys(counts)) delete counts[k];
      last = '';
    },
    stop() {
      if (timer) clearTimeout(timer);
      if (target && target.removeEventListener) {
        target.removeEventListener('beforeinput', onBeforeInput, true);
        target.removeEventListener('compositionend', onCompositionEnd, true);
        target.removeEventListener('keydown', onKeyDown, true);
      }
    },
  };
}
