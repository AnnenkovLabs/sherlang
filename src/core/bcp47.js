// Tiny BCP 47 toolkit: enough to survive what real browsers, servers and humans send.

const DEPRECATED = { iw: 'he', in: 'id', ji: 'yi', jw: 'jv', mo: 'ro', tl: 'fil', no: 'nb', prs: 'fa', zh_cn: 'zh-CN' };
const HANT_REGIONS = new Set(['TW', 'HK', 'MO']);

/**
 * Parse a language tag into its parts.
 * "zh-TW" → { lang: 'zh', script: 'Hant', region: 'TW', key: 'zh-Hant', tag: 'zh-Hant-TW' }
 * "sh" → Serbo-Croatian is resolved to Latin Serbian; "es-419" keeps the UN M.49 region.
 */
export function parseTag(input) {
  if (!input || typeof input !== 'string') return null;
  let raw = input.trim().replace(/_/g, '-');
  if (!raw || raw === '*') return null;
  raw = raw.split(';')[0].split('.')[0].split('@')[0]; // "en_US.UTF-8@euro" from POSIX locales
  const parts = raw.split('-').filter(Boolean);
  if (!parts.length) return null;
  let lang = parts[0].toLowerCase();
  if (!/^[a-z]{2,3}$/.test(lang)) return null;
  let script = null;
  let region = null;
  for (const p of parts.slice(1)) {
    if (/^[A-Za-z]{4}$/.test(p) && !script) script = p[0].toUpperCase() + p.slice(1).toLowerCase();
    else if (/^([A-Za-z]{2}|\d{3})$/.test(p) && !region) region = p.toUpperCase();
  }
  if (lang === 'sh') {
    lang = 'sr';
    script = script || 'Latn';
  }
  if (DEPRECATED[lang]) lang = DEPRECATED[lang];
  if (lang === 'zh') {
    if (!script) script = region && HANT_REGIONS.has(region) ? 'Hant' : 'Hans';
    if (script !== 'Hant') script = 'Hans';
  }
  const key = lang === 'zh' ? `zh-${script}` : lang;
  const tag = [lang, script, region].filter(Boolean).join('-');
  return { lang, script, region, key, tag, input };
}

/** Language key used across the data tables ("uk", "pt", "zh-Hant"). */
export function langKey(input) {
  const p = typeof input === 'string' ? parseTag(input) : input;
  return p ? p.key : null;
}

/** RFC 9110 Accept-Language → ordered tags (q-values respected, duplicates removed). */
export function parseAcceptLanguage(header) {
  if (!header || typeof header !== 'string') return [];
  return header
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(';');
      let q = 1;
      for (const p of params) {
        const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(p);
        if (m) q = Number(m[1]);
      }
      return { tag: tag.trim(), q: Number.isFinite(q) ? q : 0, i };
    })
    .filter((x) => x.tag && x.tag !== '*' && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)
    .map((x) => x.tag)
    .filter((t, i, arr) => arr.findIndex((o) => o.toLowerCase() === t.toLowerCase()) === i);
}

/**
 * Collapse ["uk-UA", "uk", "ru-RU", "ru", "en-US", "en"] into one entry per language,
 * remembering every region the user mentioned for it.
 */
export function collapseLanguages(tags) {
  const out = [];
  const byKey = new Map();
  for (const t of tags || []) {
    const p = parseTag(t);
    if (!p) continue;
    let entry = byKey.get(p.key);
    if (!entry) {
      entry = { key: p.key, lang: p.lang, script: p.script, tag: p.tag, regions: [], tags: [] };
      byKey.set(p.key, entry);
      out.push(entry);
    }
    entry.tags.push(p.tag);
    if (p.region && !entry.regions.includes(p.region)) entry.regions.push(p.region);
    if (p.region && entry.tag === p.lang) entry.tag = p.tag; // prefer the most specific spelling
  }
  return out;
}
