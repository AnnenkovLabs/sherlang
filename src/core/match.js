// Map "what this person would pick among ALL languages" onto what your site actually ships.
import { parseTag } from './bcp47.js';
import { LANGUAGES, VARIANT_SIMILARITY, endonym, englishName } from '../data/languages.js';
import { SENSITIVE } from '../data/hints.js';
import * as M from './model.js';

const LATAM = new Set(['MX', 'GT', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'US', '419']);

function preferredRegion(key, ctx, origins) {
  const entry = ctx.langs.find((e) => e.key === key);
  if (entry && entry.regions.length) return entry.regions[0];
  const lay = ctx.layouts.find((o) => o.region && o.keys.includes(key));
  if (lay) return lay.region;
  for (const o of origins) {
    if (o.p < 0.05) break;
    if (M.firstShare(o.country, key) >= 0.2) return o.country;
  }
  return null;
}

// Languages this person told us they read: their browser list (in their order) and the keyboards
// they type on. When the favourite is missing these beat any "related language": a Ukrainian in
// Warsaw with Polish in the browser wants Polish, not Belarusian.
const DECLARED_TOP = 0.9;
const DECLARED_STEP = 0.05;
const DECLARED_FLOOR = 0.6;
const KEYBOARD_COMFORT = 0.6;

function declaredComfort(ctx) {
  const out = new Map();
  const seen = new Set();
  (ctx.langs || []).forEach((e, i) => {
    // A bare "zh" after "zh-TW" is the browser padding the list, not a vote for Simplified.
    const padding = seen.has(e.lang) && !(e.regions && e.regions.length);
    seen.add(e.lang);
    if (!padding && !out.has(e.key)) out.set(e.key, { q: Math.max(DECLARED_FLOOR, DECLARED_TOP - DECLARED_STEP * i), browser: true });
  });
  for (const o of ctx.layouts || []) for (const k of o.keys || []) if (!out.has(k)) out.set(k, { q: KEYBOARD_COMFORT, browser: false });
  return out;
}

function quality(key, region, s, topOrigin, declared) {
  if (s.key === key) {
    let q = 1;
    if (s.region && region && s.region !== region) {
      const bothLatam = LATAM.has(s.region) && LATAM.has(region) && s.lang === 'es';
      q = bothLatam ? 0.99 : VARIANT_SIMILARITY[s.lang] ?? 0.95;
    } else if (s.region && !region) {
      q = 0.985;
    }
    return q;
  }
  const info = LANGUAGES[key];
  const fb = (info && info.fallbacks[s.key]) || 0;
  const d = declared.get(s.key);
  const base = Math.max(fb, d ? d.q : 0);
  if (!base) return 0;
  // A language they put in the browser themselves is fine even where it is touchy; one they merely
  // could read (or only type in) gets the community's sensitivity discount.
  if (d && d.browser) return base;
  const sens = topOrigin && SENSITIVE[topOrigin] && SENSITIVE[topOrigin][s.key];
  return base * (sens ? sens.other : 1);
}

/**
 * @returns {{candidates: Array<{tag, key, p, quality, label, english}>, satisfaction: number}}
 */
export function resolveSupported(prefs, ctx, origins, options = {}) {
  const topOrigin = origins[0] && origins[0].p >= 0.5 ? origins[0].country : null;
  const supportedRaw = options.supported && options.supported.length ? options.supported : null;
  if (!supportedRaw) {
    const candidates = Object.entries(prefs)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([key, p]) => {
        const region = preferredRegion(key, ctx, origins);
        const tag = key.startsWith('zh-') ? key : region && /^(pt|es|en|fr|de|zh)$/.test(key) ? `${key}-${region}` : key;
        return { tag, key, p, quality: 1, label: endonym(tag, key), english: englishName(tag, key) };
      });
    return { candidates, satisfaction: 1 };
  }
  const supported = supportedRaw
    .map((input) => {
      const p = parseTag(input);
      return p ? { ...p, input } : null;
    })
    .filter(Boolean);
  const alloc = new Map(supported.map((s) => [s.input, 0]));
  const qual = new Map(supported.map((s) => [s.input, 0]));
  const declared = declaredComfort(ctx);
  const none = new Map();
  let orphan = 0;
  let satisfaction = 0;
  for (const [key, p] of Object.entries(prefs)) {
    const region = preferredRegion(key, ctx, origins);
    // What they told us they read only matters when the site lacks their language altogether.
    const missing = !supported.some((s) => s.key === key);
    const qs = supported.map((s) => quality(key, region, s, topOrigin, missing ? declared : none));
    const best = Math.max(0, ...qs);
    if (best < 0.3) {
      orphan += p;
      continue;
    }
    satisfaction += p * best;
    // Only the comfortable share moves to a substitute. The rest goes wherever the person's other
    // preferences point (the orphan pass below), so a half-readable cousin never takes it all.
    const kept = p * best;
    orphan += p - kept;
    let sum = 0;
    const ws = qs.map((q) => (q >= 0.3 ? Math.pow(q, 8) : 0));
    for (const w of ws) sum += w;
    supported.forEach((s, i) => {
      if (!ws[i]) return;
      alloc.set(s.input, alloc.get(s.input) + (kept * ws[i]) / sum);
      qual.set(s.input, Math.max(qual.get(s.input), qs[i]));
    });
  }
  let total = 0;
  for (const v of alloc.values()) total += v;
  if (orphan > 0) {
    if (total > 0) {
      for (const [k, v] of alloc) alloc.set(k, v + (orphan * v) / total);
    } else {
      const fallback = supported.find((s) => s.input === options.default) || supported.find((s) => s.key === 'en') || supported[0];
      alloc.set(fallback.input, alloc.get(fallback.input) + orphan);
    }
  }
  let norm = 0;
  for (const v of alloc.values()) norm += v;
  const candidates = supported
    .map((s) => ({
      tag: s.input,
      key: s.key,
      p: norm ? alloc.get(s.input) / norm : 0,
      quality: qual.get(s.input),
      label: endonym(s.tag, s.key),
      english: englishName(s.tag, s.key),
    }))
    .sort((a, b) => b.p - a.p);
  return { candidates, satisfaction };
}
