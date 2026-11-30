// Turns the human-readable atlases into fast lookup tables the engine can hammer.
import { COUNTRIES } from '../data/countries.js';
import { DIASPORA } from '../data/diaspora.js';
import { LANGUAGES } from '../data/languages.js';
import { ZONES, ALIASES } from '../data/timezones.js';

export const EPS = 1e-6;

// ── Timezones ────────────────────────────────────────────────────────────────
const ZONE_MAP = new Map();
for (const line of ZONES.split('\n')) {
  const [name, spec] = line.split(' ');
  if (!name || !spec) continue;
  ZONE_MAP.set(
    name,
    spec.split(',').map((part) => {
      const [cc, w] = part.split(':');
      return { cc, w: w === undefined ? 1 : Number(w) };
    }),
  );
}
for (const line of ALIASES.split('\n')) {
  const [alias, target] = line.split('=');
  if (alias && target && ZONE_MAP.has(target) && !ZONE_MAP.has(alias)) ZONE_MAP.set(alias, ZONE_MAP.get(target));
}
export const ZONE_COUNT = ZONE_MAP.size;

const SPOOFED_ZONES = /^(UTC|Etc\/UTC|Etc\/GMT|GMT|Etc\/Universal|Universal|Zulu|Etc\/Zulu|Etc\/UCT|UCT|Etc\/Greenwich|Greenwich)$/;

/** Countries a timezone belongs to with the share of each country's users living there. */
export function zoneCountries(tz) {
  if (!tz) return null;
  return ZONE_MAP.get(tz) || null;
}

export function isNeutralZone(tz) {
  return !tz || SPOOFED_ZONES.test(tz) || /^Etc\/GMT[+-]\d+$/.test(tz);
}

export function zoneWeight(tz, cc) {
  const list = ZONE_MAP.get(tz);
  if (!list) return 0;
  for (const z of list) if (z.cc === cc) return z.w;
  return 0;
}

export function allZones() {
  return [...ZONE_MAP.keys()].filter((z) => !/^(Etc|SystemV|US|Canada|Mexico|Brazil|Chile)\//.test(z) && z.includes('/'));
}

// ── Countries ────────────────────────────────────────────────────────────────
export function country(cc) {
  return COUNTRIES[cc] || null;
}

/** P(first browser language = key | community) */
export function firstShare(cc, key) {
  const c = COUNTRIES[cc];
  if (!c) return 0;
  const l = c.langs[key];
  return l ? l.first : 0;
}

/** P(key anywhere in the list | community) */
export function listedShare(cc, key) {
  const c = COUNTRIES[cc];
  if (!c) return 0;
  const l = c.langs[key];
  return l ? l.listed : 0;
}

export function outsiderRate(key) {
  const info = LANGUAGES[key];
  if (!info) return 0.0005;
  if (key === 'en') return 0.6;
  return Math.max(info.outsider, 0.00002);
}

/** P(key listed somewhere after the first slot | community, key is not first) */
export function laterShare(cc, key) {
  const c = COUNTRIES[cc];
  const base = outsiderRate(key);
  if (!c) return base;
  const l = c.langs[key];
  if (!l) return base;
  const p = (l.listed - l.first) / Math.max(1e-3, 1 - l.first);
  return Math.max(base, Math.min(0.97, p));
}

const NON_LATIN = new Set(['Cyrl', 'Grek', 'Arab', 'Hebr', 'Geor', 'Armn', 'Deva', 'Beng', 'Thai', 'Laoo', 'Khmr', 'Mymr', 'Kore', 'Jpan', 'Hans', 'Hant', 'Ethi', 'Taml', 'Telu', 'Knda', 'Mlym', 'Gujr', 'Guru', 'Orya', 'Sinh', 'Tibt', 'Thaa', 'Tfng']);

/** P(has a keyboard layout for key | community) */
export function layoutShare(cc, key) {
  const c = COUNTRIES[cc];
  const info = LANGUAGES[key];
  const outsider = Math.max(0.0005, outsiderRate(key) * 0.6);
  if (!c) return outsider;
  if (c.layouts[key] !== undefined) return Math.max(outsider, c.layouts[key]);
  const l = c.langs[key];
  if (!l) return outsider;
  const factor = info && NON_LATIN.has(info.script) ? 1.15 : 0.9;
  return Math.max(outsider, Math.min(0.98, l.listed * factor));
}

/** Languages a community actually runs, strongest first. */
export function majorLanguages(cc, min = 0.05) {
  const c = COUNTRIES[cc];
  if (!c) return [];
  return Object.entries(c.langs)
    .filter(([, v]) => v.first >= min || v.listed >= min * 4)
    .sort((a, b) => b[1].first - a[1].first)
    .map(([k]) => k);
}

/** Share of a community that treats `key` as *their* language (English excluded). */
export function identityShare(cc, key) {
  const c = COUNTRIES[cc];
  if (!c || key === 'en' && !c.anglophone) return 0;
  let total = 0;
  for (const [k, v] of Object.entries(c.langs)) if (k !== 'en' || c.anglophone) total += v.first;
  const own = c.langs[key];
  if (!own || !total) return 0;
  let share = own.first / total;
  if (key === c.identity) share = Math.max(share, 0.6); // titular language: people identify with it even if they type Russian
  return Math.min(1, share);
}

// ── Hypotheses: (home community, current country) ───────────────────────────
const TRAVEL = 0.01;
let BASE_HYPOTHESES = null;

function buildBase() {
  const list = [];
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    if (!c.users) continue;
    const abroad = DIASPORA[cc] || {};
    let abroadTotal = 0;
    for (const v of Object.values(abroad)) abroadTotal += v / 1000;
    const community = c.users + abroadTotal; // millions
    const stay = (c.users / community) * (1 - TRAVEL);
    list.push({ h: cc, l: cc, prior: community * stay });
    for (const [dest, k] of Object.entries(abroad)) {
      if (!COUNTRIES[dest]) continue;
      list.push({ h: cc, l: dest, prior: community * (k / 1000 / community) * (1 - TRAVEL) });
    }
    list.push({ h: cc, l: '*', prior: community * TRAVEL });
  }
  return list;
}

/** Every (home, here) pair with its prior mass, optionally re-weighted by your audience. */
export function hypotheses(audience) {
  if (!BASE_HYPOTHESES) BASE_HYPOTHESES = buildBase();
  if (!audience || audience === 'global') return BASE_HYPOTHESES;
  return BASE_HYPOTHESES.map((x) => {
    const w = audience[x.h] ?? audience['*'] ?? 1;
    return w === 1 ? x : { ...x, prior: x.prior * w };
  });
}
