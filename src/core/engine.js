// The deduction engine.
//
// Hidden state: (h, l) = (home community, country the person is in right now).
// Evidence: browser languages, regional tags, keyboard layouts, timezone, IP + network type,
// regional apps, referrers. Each family is a likelihood; families are weighted because they are
// correlated (your keyboard and your browser languages are not independent witnesses).
// Then a second, very human stage: given who you probably are and where you are, which interface
// language would you actually pick?

import { collapseLanguages, parseTag } from './bcp47.js';
import { COUNTRIES } from '../data/countries.js';
import { DEFAULT_REGION, DEFAULT_REGION_STRENGTH, POPULAR_ALT_REGIONS } from '../data/languages.js';
import { APP_HINTS, REFERRER_HINTS, TLD_FIXUPS, SENSITIVE, CRAWLER_RE } from '../data/hints.js';
import { VPN_EXITS, VPN_EXIT_FLOOR, SAME_COUNTRY_EXIT, STARLINK_POPS } from '../data/networks.js';
import { classifyNetwork, MOBILE_REASON } from '../providers/classify.js';
import * as M from './model.js';
import { resolveSupported } from './match.js';
import { decide } from './policy.js';
import { explain, countryName } from './explain.js';

const TYPE_WORD = { mobile: 'like a mobile carrier', residential: 'residential', datacenter: 'like a datacenter', vpn: 'like a VPN', tor: 'like Tor', relay: 'like a privacy relay', satellite: 'like a satellite link' };

export const WEIGHTS = { lang: 1, region: 0.7, kbd: 0.85, layoutMap: 0.6, tz: 1, ip: 1, app: 0.7, ref: 0.5, intl: 0.5 };
const HOST_FIRST = 0.12; // migrant whose device/browser runs the host-country language
const HOST_ADD = 0.3; // migrant who added the host-country language to the list
const HOST_LAYOUT = 0.35; // migrant who installed the host-country keyboard
const ABSENCE = 0.6;
const U_COUNTRY = 1 / 200;
const U_ZONE = 1 / 400;
const TAU = 1.6;
const TZ_ALIGNED = 0.04; // VPN users who also set the clock to the exit country (anti-detect browsers, AI-service workarounds)
const ID_W = 1.0;
const UNLISTED = 0.35; // their community's language is missing from a list that shows several
const UNLISTED_SINGLE = 0.8; // ...from a list that shows only one: unknown, not absent
const ONLY_EN = 0.45; // nothing but English, at home: mostly the untouched device default
const LATAM = new Set(['MX', 'GT', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'CL', 'AR', 'UY', 'PY', 'US']);
// Latin layouts that getLayoutMap() can actually tell apart from US QWERTY.
const DISTINCT_LATIN = ['de', 'fr', 'cs', 'sk', 'hu', 'tr', 'es', 'pt', 'it', 'et', 'sv', 'fi', 'nb', 'da', 'is', 'lt', 'ro', 'hr', 'sl', 'bs', 'az'];

const log = Math.log;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// ── Signal normalisation ─────────────────────────────────────────────────────
function normalizeLayouts(input) {
  const out = [];
  let complete = false;
  for (const item of input || []) {
    if (!item) continue;
    if (typeof item === 'string') {
      const p = parseTag(item);
      if (!p) continue;
      out.push({ keys: [p.key], region: p.region, source: 'installed', strength: 1, label: item });
      complete = true;
      continue;
    }
    if (item.us) {
      out.push({ keys: [], us: true, source: item.source || 'layoutMap', strength: 1, label: item.label || 'US QWERTY' });
      continue;
    }
    const keys = (item.keys || (item.lang ? [].concat(item.lang) : [])).map((k) => parseTag(k)?.key || k).filter(Boolean);
    if (!keys.length && !item.trait) continue;
    out.push({
      keys,
      region: item.region || null,
      source: item.source || 'installed',
      strength: item.strength ?? 1,
      label: item.label || keys.join('/'),
      trait: item.trait || null,
    });
    if ((item.source || 'installed') === 'installed') complete = true;
  }
  return { list: out, complete };
}

function tldCountry(host) {
  if (!host) return null;
  const parts = host.toLowerCase().split('.').filter(Boolean);
  const tld = parts[parts.length - 1];
  if (!tld || tld.length !== 2) return null;
  if (tld in TLD_FIXUPS) return TLD_FIXUPS[tld];
  const cc = tld.toUpperCase();
  return COUNTRIES[cc] ? cc : null;
}

export function normalizeSignals(signals = {}) {
  const ua = signals.userAgent || '';
  const browser = { ...(signals.browser || {}) };
  const rawLangs = (signals.languages || []).filter(Boolean);
  const langs = collapseLanguages(rawLangs);
  const tz = signals.timezone || null;
  const tzNeutral = M.isNeutralZone(tz);
  const enOnly = langs.length > 0 && langs.every((l) => l.key === 'en') && langs[0].tags.every((t) => /^en(-US)?$/i.test(t));
  const rfp = Boolean(browser.rfp) || (tzNeutral && tz !== null && enOnly);
  const singleLanguage = Boolean(browser.singleLanguage || browser.brave || browser.safari || rfp || langs.length <= 1);
  const layouts = normalizeLayouts(signals.layouts);
  if (signals.layoutsComplete !== undefined) layouts.complete = Boolean(signals.layoutsComplete);

  let ip = signals.ip ? { ...signals.ip } : null;
  if (ip && ip.country) ip.country = String(ip.country).toUpperCase();
  if (ip && (ip.country === 'T1' || ip.country === 'XX')) {
    ip.flags = { ...(ip.flags || {}), tor: ip.country === 'T1' || (ip.flags || {}).tor };
    ip.country = null;
  }
  const net = ip ? classifyNetwork(ip) : null;
  if (ip && ip.type && net) {
    // A caller (or the demo) may state the type outright.
    const forced = {
      residential: [0.03, 'residential'], business: [0.08, 'residential'], mobile: [0.04, 'mobile'],
      datacenter: [0.9, 'datacenter'], hosting: [0.9, 'datacenter'], vpn: [0.95, 'vpn'], proxy: [0.9, 'datacenter'],
      tor: [0.98, 'tor'], relay: [0.06, 'relay'], satellite: [0.05, 'satellite'],
    }[ip.type];
    if (forced) {
      const was = net.type;
      net.anonymized = forced[0];
      net.type = forced[1];
      net.satellite = ip.type === 'satellite' || net.satellite;
      if (was !== net.type) {
        net.reasons = net.reasons.filter((r) => r !== MOBILE_REASON);
        net.reasons.unshift(`Connection type given as ${ip.type}${TYPE_WORD[was] ? ` (the network alone looks ${TYPE_WORD[was]})` : ''}`);
      }
      if (net.type === 'mobile' && !net.reasons.includes(MOBILE_REASON)) net.reasons.push(MOBILE_REASON);
    }
  }

  let referrerHost = null;
  if (signals.referrer) {
    try {
      referrerHost = new URL(signals.referrer).hostname;
    } catch {
      referrerHost = null;
    }
  }
  const apps = APP_HINTS.filter((a) => a.re.test(ua));
  const bot = Boolean(browser.webdriver) || CRAWLER_RE.test(ua) || Boolean(net && net.crawler);
  const intl = signals.intlLocale ? parseTag(signals.intlLocale) : null;

  return {
    rawLanguages: rawLangs,
    langs,
    intl,
    tz: tzNeutral ? null : tz,
    rawTimezone: tz,
    tzKnown: Boolean(tz && !tzNeutral && M.zoneCountries(tz)),
    tzNeutral,
    layouts: layouts.list,
    layoutsComplete: layouts.complete,
    ip,
    net,
    apps,
    referrerHost,
    referrerCountry: tldCountry(referrerHost),
    referrerHints: referrerHost ? REFERRER_HINTS.filter((r) => r.re.test(referrerHost)) : [],
    userAgent: ua,
    singleLanguage,
    privacy: {
      mode: rfp ? 'rfp' : browser.brave ? 'brave' : browser.safari ? 'safari' : null,
      spoofed: rfp,
    },
    bot,
    explicit: signals.explicit && signals.explicit.lang ? signals.explicit : null,
  };
}

// ── Likelihood families ──────────────────────────────────────────────────────
function llLanguages(ctx, h, l) {
  const D = ctx.langs;
  if (!D.length) return 0;
  const migrant = l !== h && l !== '*';
  const k0 = D[0].key;
  let p = M.firstShare(h, k0);
  if (migrant) p = (1 - HOST_FIRST) * p + HOST_FIRST * M.firstShare(l, k0);
  let ll = log(Math.max(p, M.outsiderRate(k0) * 0.04, 2e-5));
  for (let i = 1; i < D.length; i++) {
    const k = D[i].key;
    let q = M.laterShare(h, k);
    if (migrant) q = 1 - (1 - q) * (1 - HOST_ADD * M.listedShare(l, k));
    ll += log(q);
  }
  if (!ctx.singleLanguage && D.length >= 2) {
    const have = new Set(D.map((e) => e.key));
    for (const k of M.majorLanguages(h, 0.15)) {
      if (have.has(k)) continue;
      ll += ABSENCE * log(1 - 0.9 * M.laterShare(h, k));
    }
  }
  return ll;
}

function defaultRegionOf(entry) {
  return DEFAULT_REGION[entry.key] || DEFAULT_REGION[entry.lang] || null;
}

function llRegions(ctx, h, l) {
  let ll = 0;
  for (const e of ctx.langs) {
    for (const R of e.regions) {
      let p = 0.003;
      if (R === h || R === l) p += 0.35;
      if (R === defaultRegionOf(e)) p += DEFAULT_REGION_STRENGTH[e.lang] ?? 0.6;
      if ((POPULAR_ALT_REGIONS[e.lang] || []).includes(R)) p += 0.08;
      if (R === '419' && (LATAM.has(h) || LATAM.has(l))) p += 0.35;
      ll += log(p);
    }
  }
  return ll;
}

function anyLayoutShare(cc, keys) {
  let miss = 1;
  for (const k of keys) miss *= 1 - M.layoutShare(cc, k);
  return 1 - miss;
}

function llKeyboard(ctx, h, l) {
  if (!ctx.layouts.length) return { kbd: 0, map: 0 };
  const migrant = l !== h && l !== '*';
  let kbd = 0;
  let map = 0;
  const seen = new Set();
  for (const obs of ctx.layouts) {
    if (obs.us) {
      // A plain US map is informative only for communities that normally type on QWERTZ/AZERTY & co.
      let best = 0;
      for (const k of DISTINCT_LATIN) best = Math.max(best, M.firstShare(h, k) >= 0.3 ? M.layoutShare(h, k) : 0);
      map += log(1 - 0.92 * best);
      continue;
    }
    const keys = obs.keys.filter((k) => k !== 'en');
    if (obs.region) {
      const R = obs.region;
      const hit = R === h || R === l || (R === '419' && (LATAM.has(h) || LATAM.has(l))) || (R === 'JP' && h === 'JP');
      const f = log(hit ? 0.9 : 0.08);
      if (obs.source === 'layoutMap') map += f;
      else kbd += f * 0.8;
    }
    if (!keys.length) continue;
    const id = keys.join('/');
    if (seen.has(id)) continue;
    seen.add(id);
    let p = anyLayoutShare(h, keys);
    if (migrant) p = 1 - (1 - p) * (1 - HOST_LAYOUT * anyLayoutShare(l, keys));
    const s = clamp(obs.strength ?? 1, 0.05, 1);
    const term = s * log(Math.max(p, 1e-5)) + (1 - s) * log(0.5);
    if (obs.source === 'layoutMap') map += term;
    else kbd += term;
  }
  if (ctx.layoutsComplete) {
    const have = new Set(ctx.layouts.flatMap((o) => o.keys));
    const c = COUNTRIES[h];
    if (c) {
      for (const k of new Set([...Object.keys(c.layouts), ...Object.keys(c.langs)])) {
        if (k === 'en' || have.has(k)) continue;
        const share = M.layoutShare(h, k);
        if (share < 0.3) continue;
        kbd += log(1 - 0.92 * share);
      }
    }
  }
  return { kbd, map };
}

function tzProb(ctx, h, l) {
  const wh = M.zoneWeight(ctx.tz, h);
  if (l === '*') return 0.94 * U_ZONE + 0.04 * wh + 0.02 * U_ZONE;
  if (l === h) return 0.98 * wh + 0.02 * U_ZONE;
  return 0.94 * M.zoneWeight(ctx.tz, l) + 0.04 * wh + 0.02 * U_ZONE;
}

function llTimezone(ctx, h, l) {
  return ctx.tzKnown ? log(tzProb(ctx, h, l)) : 0;
}

function vpnShare(cc) {
  if (cc === '*') return 0.15;
  const c = COUNTRIES[cc];
  return c ? c.vpn : 0.12;
}

function ipLikelihood(ctx, h, l) {
  const ip = ctx.ip;
  if (!ip || !ip.country) return { ll: 0, alone: 0, pdc: null, hint: 0 };
  const c = ip.country;
  const net = ctx.net || { type: 'unknown', anonymized: null };
  const here = l === '*' ? null : l;
  const atHere = here ? (c === here ? 1 : 0) : U_COUNTRY;
  const atHome = c === h ? 1 : 0;
  let pRes;
  if (net.type === 'relay') pRes = 0.92 * atHere + 0.08 * U_COUNTRY;
  else if (net.type === 'satellite' || net.satellite) pRes = 0.6 * atHere + 0.4 * (STARLINK_POPS.includes(c) ? 1 / STARLINK_POPS.length : U_COUNTRY);
  else if (net.type === 'mobile') pRes = 0.82 * atHere + 0.15 * atHome + 0.03 * U_COUNTRY;
  else pRes = 0.95 * atHere + 0.02 * atHome + 0.03 * U_COUNTRY;
  const exit = VPN_EXITS[c] ?? VPN_EXIT_FLOOR;
  const q = SAME_COUNTRY_EXIT[here] ?? SAME_COUNTRY_EXIT.default;
  let pDc = net.type === 'tor' ? exit : q * atHere + (1 - q) * exit;
  const prior = clamp(vpnShare(here || '*') * 0.85 + 0.03, 0.02, 0.9);
  let obsRes = 1;
  let obsDc = 1;
  if (net.anonymized !== null && net.anonymized !== undefined) {
    obsDc = net.anonymized;
    obsRes = 1 - net.anonymized;
  }
  // Timezone and IP are judged jointly: behind a VPN the clock is the honest witness — unless the
  // person aligned it with the exit country, which a few percent of VPN users do on purpose.
  const tzRes = ctx.tzKnown ? tzProb(ctx, h, l) : 1;
  const tzDc = ctx.tzKnown ? (1 - TZ_ALIGNED) * tzRes + TZ_ALIGNED * (0.98 * M.zoneWeight(ctx.tz, c) + 0.02 * U_ZONE) : 1;
  const res = (1 - prior) * obsRes * pRes * tzRes;
  const dc = prior * obsDc * pDc * tzDc;
  const L = res + dc;
  let hint = 0;
  if (net.hint && net.anonymized >= 0.5) hint = 0.7 * log(net.hint.weights[h] ?? net.hint.base);
  const alone = log(Math.max((1 - prior) * obsRes * pRes + prior * obsDc * pDc, 1e-300)) + hint;
  // Report the IP's own share; the timezone part is reported by its own family.
  return { ll: log(Math.max(L, 1e-300)) - log(tzRes) + hint, alone, pdc: dc / Math.max(L, 1e-300), hint };
}

function llApps(ctx, h) {
  let ll = 0;
  for (const a of ctx.apps) ll += log(a.weights[h] ?? a.base);
  for (const r of ctx.referrerHints) ll += log(r.weights[h] ?? r.base);
  return ll;
}

function llReferrer(ctx, h, l) {
  const c = ctx.referrerCountry;
  if (!c) return 0;
  return log(0.5 * (c === h || c === l ? 1 : 0) + 0.5 * (1 / 150));
}

function llIntl(ctx, h, l) {
  const intl = ctx.intl;
  if (!intl || !ctx.langs.length) return 0;
  if (ctx.langs.some((e) => e.key === intl.key)) return 0;
  const migrant = l !== h && l !== '*';
  let p = M.firstShare(h, intl.key);
  if (migrant) p = (1 - HOST_FIRST) * p + HOST_FIRST * M.firstShare(l, intl.key);
  return log(Math.max(p, M.outsiderRate(intl.key) * 0.04, 2e-5));
}

/** Log-likelihood of every evidence family for one hypothesis. */
export function scoreHypothesis(ctx, h, l, weights = WEIGHTS) {
  const spoof = ctx.privacy.spoofed ? 0.15 : 1;
  const k = llKeyboard(ctx, h, l);
  const ip = ipLikelihood(ctx, h, l);
  const parts = {
    lang: weights.lang * spoof * llLanguages(ctx, h, l),
    region: weights.region * spoof * llRegions(ctx, h, l),
    kbd: weights.kbd * k.kbd,
    layoutMap: weights.layoutMap * k.map,
    tz: weights.tz * llTimezone(ctx, h, l),
    ip: weights.ip * ip.ll,
    app: weights.app * llApps(ctx, h),
    ref: weights.ref * llReferrer(ctx, h, l),
    intl: weights.intl * spoof * llIntl(ctx, h, l),
  };
  let total = 0;
  for (const v of Object.values(parts)) total += v;
  return { parts, total, pdc: ip.pdc, ipAlone: weights.ip * ip.alone };
}

// ── Stage 2: which language would this person actually pick? ─────────────────
function preferenceFor(ctx, h, l) {
  const c = COUNTRIES[h];
  if (!c) return { en: 1 };
  const migrant = l !== h && l !== '*';
  const host = migrant ? COUNTRIES[l] : null;
  const D = ctx.langs.map((e) => e.key);
  const typed = new Map();
  const installed = new Set();
  for (const o of ctx.layouts) {
    if (o.us || o.keys.length !== 1) continue;
    const k = o.keys[0];
    if (k === 'en') continue;
    if (o.source === 'typed') typed.set(k, Math.max(typed.get(k) || 0, o.strength ?? 1));
    else if (o.source !== 'layoutMap' || (o.strength ?? 1) >= 0.8) installed.add(k);
  }
  const evidenced = (k) => D.includes(k) || typed.has(k) || installed.has(k);
  const cands = new Set([...D, ...typed.keys(), ...installed, ...M.majorLanguages(h, 0.05), 'en']);
  if (host) for (const k of M.majorLanguages(l, 0.3)) cands.add(k);
  const scores = {};
  for (const k of cands) {
    let S = 0;
    const r = D.indexOf(k);
    if (r >= 0) {
      let s = 1 / Math.pow(1 + r, 1.25);
      if (k === 'en' && r === 0 && !c.anglophone) {
        s *= 0.35 + 0.65 * c.eng; // en-US first is often just the device default
        // A list that is English and nothing else is exactly what an English OS ships with. At home
        // (or abroad anywhere but an English-speaking country) that says little about their taste.
        if (D.length === 1 && !(host && host.anglophone)) s *= ONLY_EN;
      }
      S += s;
    }
    let id = M.identityShare(h, k);
    // Heritage: a non-English keyboard you actually use is personal identity, even when your
    // community (say, Americans) mostly does not share it.
    const isHostLang = host && M.firstShare(l, k) >= 0.3;
    if (k !== 'en' && !isHostLang && (typed.has(k) || installed.has(k))) id = Math.max(id, 0.5);
    // Safari, Brave and untouched English lists expose a single language: the rest is unknown.
    if (id > 0) S += ID_W * id * (evidenced(k) ? 1 : D.length === 1 ? UNLISTED_SINGLE : UNLISTED);
    if (typed.has(k)) S += 0.45 * typed.get(k);
    else if (installed.has(k)) S += 0.3;
    if (k === 'en') S += 0.15 * (c.anglophone ? 1 : c.eng);
    const native = M.firstShare(h, k) >= 0.08 || k === c.identity || (k === 'en' && c.anglophone);
    if (host && !native && M.firstShare(l, k) >= 0.3) {
      const nativeDeclared = D.some((x) => x !== k && (M.firstShare(h, x) >= 0.08 || x === c.identity));
      S *= r === 0 && !nativeDeclared ? 0.85 : 0.55; // host language: readable, rarely the comfort zone
    }
    if (host && host.anglophone && k === 'en') S += 0.12; // immersion
    const sens = SENSITIVE[h] && SENSITIVE[h][k];
    if (sens) S *= D[0] === k ? sens.first : sens.other;
    if (S > 0) scores[k] = Math.pow(S, TAU);
  }
  let sum = 0;
  for (const v of Object.values(scores)) sum += v;
  for (const k of Object.keys(scores)) scores[k] /= sum || 1;
  return scores;
}

// ── Orchestration ────────────────────────────────────────────────────────────
function top(map, n = 8) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

/**
 * Pure, synchronous analysis. Feed it signals (from the browser, a server, a native app, or a
 * simulator) and get probabilities back. No network, no DOM.
 */
export function analyze(signals = {}, options = {}) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const ctx = normalizeSignals(signals);
  const hyps = M.hypotheses(options.audience);
  const scored = new Array(hyps.length);
  let max = -Infinity;
  for (let i = 0; i < hyps.length; i++) {
    const hyp = hyps[i];
    const s = scoreHypothesis(ctx, hyp.h, hyp.l, options.weights || WEIGHTS);
    const total = log(Math.max(hyp.prior, 1e-9)) + s.total;
    scored[i] = { ...hyp, ...s, total };
    if (total > max) max = total;
  }
  let Z = 0;
  for (const s of scored) {
    s.w = Math.exp(s.total - max);
    Z += s.w;
  }
  const origin = {};
  const location = {};
  let pAnon = 0;
  let anonKnown = false;
  for (const s of scored) {
    s.w /= Z;
    origin[s.h] = (origin[s.h] || 0) + s.w;
    const where = s.l === '*' ? '*' : s.l;
    location[where] = (location[where] || 0) + s.w;
    if (s.pdc !== null && s.pdc !== undefined) {
      pAnon += s.w * s.pdc;
      anonKnown = true;
    }
  }
  scored.sort((a, b) => b.w - a.w);

  // Stage 2 over the hypotheses that matter.
  const prefs = {};
  let covered = 0;
  for (const s of scored) {
    if (covered > 0.995 || s.w < 1e-5) break;
    const pref = preferenceFor(ctx, s.h, s.l);
    for (const [k, p] of Object.entries(pref)) prefs[k] = (prefs[k] || 0) + s.w * p;
    covered += s.w;
  }
  for (const k of Object.keys(prefs)) prefs[k] /= covered || 1;

  const originList = top(origin, 10).map(([country, p]) => ({ country, p, name: countryName(country) }));
  const locationList = top(location, 6).map(([country, p]) => ({ country, p, name: country === '*' ? 'Elsewhere (travelling)' : countryName(country) }));
  const preferences = top(prefs, 12).map(([key, p]) => ({ key, p }));

  const network = ctx.ip
    ? {
        country: ctx.ip.country || null,
        type: ctx.net ? ctx.net.type : 'unknown',
        anonymized: anonKnown ? pAnon : null,
        detected: ctx.net ? ctx.net.anonymized : null,
        asn: ctx.net ? ctx.net.asn : null,
        org: ctx.ip.org || ctx.ip.isp || null,
        reasons: ctx.net ? ctx.net.reasons.slice() : [],
        providers: ctx.ip.providers || [],
      }
    : null;
  if (network && ctx.tzKnown && network.country) {
    const zoneCcs = (M.zoneCountries(ctx.tz) || []).map((z) => z.cc);
    network.mismatch = !zoneCcs.includes(network.country) && network.type !== 'relay';
    if (network.mismatch) network.reasons.push(`Timezone ${ctx.tz} (${zoneCcs.map(countryName).join(' / ')}) disagrees with the IP country (${countryName(network.country)})`);
  }

  const resolved = resolveSupported(prefs, ctx, originList, options);
  const decision = decide(resolved, ctx, originList, options);
  const reasons = explain(ctx, scored, decision, preferences, network, originList);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    ...decision,
    candidates: resolved.candidates,
    satisfaction: resolved.satisfaction,
    preferences,
    origin: originList,
    location: locationList,
    network,
    privacy: ctx.privacy,
    bot: ctx.bot,
    reasons,
    signals: {
      languages: ctx.rawLanguages,
      timezone: ctx.rawTimezone,
      layouts: ctx.layouts.map((o) => ({ keys: o.keys, source: o.source, region: o.region, strength: o.strength, us: Boolean(o.us), trait: o.trait || undefined })),
      ip: ctx.ip ? { country: ctx.ip.country, asn: ctx.net?.asn ?? null, org: ctx.ip.org || null, type: network?.type } : null,
      apps: ctx.apps.map((a) => a.id),
      referrer: ctx.referrerHost,
    },
    ms: Math.round((t1 - t0) * 10) / 10,
    _scored: options.debug ? scored.slice(0, 50) : undefined,
  };
}
