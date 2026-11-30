// Human-readable reasoning: which clue pushed the verdict, and how hard.
import { COUNTRIES } from '../data/countries.js';
import { SENSITIVE } from '../data/hints.js';
import { endonym } from '../data/languages.js';
import * as M from './model.js';

let regionNames = null;
export function countryName(cc) {
  if (!cc) return '';
  if (cc === '*') return 'Elsewhere';
  if (cc === 'XK') return 'Kosovo';
  try {
    regionNames = regionNames || new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(cc) || cc;
  } catch {
    return cc;
  }
}

const FAMILY_LABEL = {
  lang: (ctx) => `Browser languages ${ctx.rawLanguages.slice(0, 5).join(', ')}`,
  region: (ctx) => `Regional tags ${ctx.langs.flatMap((e) => e.regions.map((r) => `${e.lang}-${r}`)).join(', ')}`,
  kbd: (ctx) => `Keyboard: ${ctx.layouts.filter((o) => o.source !== 'layoutMap' && o.keys.length).map((o) => (o.source === 'typed' ? `typed ${o.label}` : o.label)).join(', ')}`,
  layoutMap: (ctx) => `Physical layout map: ${ctx.layouts.filter((o) => o.source === 'layoutMap').map((o) => o.label).join(', ')}`,
  tz: (ctx) => `Timezone ${ctx.tz}`,
  ip: (ctx) => `IP in ${countryName(ctx.ip?.country)}${ctx.net ? ` (${ctx.net.type})` : ''}`,
  app: (ctx) => [...ctx.apps.map((a) => a.label), ...ctx.referrerHints.map((r) => `referrer ${ctx.referrerHost}`)].join(', '),
  ref: (ctx) => `Came from ${ctx.referrerHost}`,
  intl: (ctx) => `Browser UI language ${ctx.intl?.tag}`,
};

const WHO = ['lang', 'kbd', 'layoutMap', 'region', 'app', 'ref', 'intl'];

function fmtFactor(x) {
  if (x >= 1000) return '×1000+';
  if (x >= 10) return `×${Math.round(x)}`;
  return `×${x.toFixed(1)}`;
}

function logSumExp(values) {
  let mx = -Infinity;
  for (const v of values) if (v > mx) mx = v;
  if (mx === -Infinity) return mx;
  let s = 0;
  for (const v of values) s += Math.exp(v - mx);
  return mx + Math.log(s);
}

/** log P(one family's evidence | community), weighting each (community, here) pair by its posterior. */
function communityLL(group, pick) {
  let W = 0;
  for (const s of group) W += s.w;
  if (W <= 0) return -Infinity;
  return logSumExp(group.map((s) => Math.log(Math.max(s.w / W, 1e-300)) + pick(s)));
}

const PICK = { tz: (s) => s.parts.tz, ip: (s) => s.ipAlone || 0 };

/** Where a single clue puts the person (prior over all pairs × that clue). */
function whereVerdict(scored, pick) {
  const vals = scored.map((s) => Math.log(Math.max(s.prior, 1e-12)) + pick(s));
  const Z = logSumExp(vals);
  const byL = {};
  scored.forEach((s, i) => {
    byL[s.l] = (byL[s.l] || 0) + Math.exp(vals[i] - Z);
  });
  return Object.entries(byL).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([country, p]) => ({ country, p }));
}

function compare(ctx, groups, h1, h2, min, families) {
  const rows = [];
  if (!h2 || !groups[h1] || !groups[h2]) return rows;
  for (const f of families) {
    const pick = PICK[f] || ((s) => s.parts[f]);
    if (!groups[h1].some((s) => pick(s) !== 0) && !groups[h2].some((s) => pick(s) !== 0)) continue;
    const d = communityLL(groups[h1], pick) - communityLL(groups[h2], pick);
    if (!Number.isFinite(d) || Math.abs(d) < min) continue;
    const fav = d > 0 ? h1 : h2;
    const other = d > 0 ? h2 : h1;
    rows.push({ kind: f, favors: fav, against: other, factor: Math.exp(Math.min(Math.abs(d), 50)), agrees: fav === h1, text: `${FAMILY_LABEL[f](ctx)} → ${countryName(fav)} ${fmtFactor(Math.exp(Math.abs(d)))} vs ${countryName(other)}` });
  }
  return rows.sort((a, b) => b.factor - a.factor);
}

export function explain(ctx, scored, decision, preferences, network, origins = []) {
  const out = [];
  const A = scored[0];
  if (!A) return out;
  const h1 = origins[0]?.country || A.h;
  const h2 = origins[1]?.country || scored.find((s) => s.h !== h1)?.h;
  const groups = {};
  for (const s of scored) (groups[s.h] = groups[s.h] || []).push(s);
  out.push(...compare(ctx, groups, h1, h2, 0.25, [...WHO, 'tz', 'ip']));
  const geo = ctx.ip && ctx.ip.country;
  if (geo && geo !== h1 && geo !== h2 && groups[geo]) {
    for (const r of compare(ctx, groups, h1, geo, 1, [...WHO, 'tz', 'ip'])) out.push({ ...r, geoip: true, text: `${r.text} (plain GeoIP would say ${countryName(geo)})` });
  }
  const anon = network && network.detected !== null && network.detected >= 0.5;
  const where = [
    ['tz', PICK.tz, ctx.tzKnown],
    ['ip', PICK.ip, Boolean(geo) && !anon],
  ];
  for (const [kind, pick, ok] of where) {
    if (!ok) continue;
    const [lead, runner] = whereVerdict(scored, pick);
    if (!lead) continue;
    const place = (c) => (c === '*' ? 'travelling' : countryName(c));
    out.push({ kind, where: true, favors: lead.country, p: lead.p, text: `${FAMILY_LABEL[kind](ctx)} → physically in ${place(lead.country)} ${Math.round(lead.p * 100)}%${runner && runner.p >= 0.05 ? `, ${place(runner.country)} ${Math.round(runner.p * 100)}%` : ''}` });
  }
  if (geo && anon) out.push({ kind: 'ip', where: true, text: `IP ${countryName(geo)} is a ${network.type === 'tor' ? 'Tor exit' : 'datacenter'} — it says where the server is, not where you are` });
  const D = ctx.langs.map((e) => e.key);
  const home = COUNTRIES[A.h];
  if (D[0] === 'en' && home && !home.anglophone) {
    out.push({ kind: 'policy', text: 'English is listed first — on most non-English devices that is a factory default, so it counts for less' });
  }
  if (A.l !== A.h && A.l !== '*') {
    for (const k of D) {
      if (M.firstShare(A.l, k) >= 0.3 && M.firstShare(A.h, k) < 0.08 && k !== home?.identity) {
        out.push({ kind: 'policy', text: `${endonym(k, k)} is the local language of ${countryName(A.l)} — readable, rarely the comfort zone, so it is discounted` });
      }
    }
  }
  const sens = SENSITIVE[A.h];
  if (sens) {
    const seen = new Set([...D, ...ctx.layouts.flatMap((o) => o.keys)]);
    for (const k of Object.keys(sens)) {
      if (!seen.has(k)) continue;
      out.push({
        kind: 'policy',
        text: D[0] === k
          ? `${endonym(k, k)} is listed first, but for people from ${countryName(A.h)} it is a loaded choice — kept as an option, not forced`
          : `${endonym(k, k)} is never auto-picked for people from ${countryName(A.h)} unless they put it first`,
      });
    }
  }
  if (decision.identityAdded) {
    const c = decision.options.find((o) => o.tag === decision.identityAdded);
    out.push({ kind: 'policy', text: `Added ${c ? c.label : decision.identityAdded} to the choices — it is the own language of the most likely community` });
  }
  if (ctx.privacy.spoofed) out.push({ kind: 'privacy', text: 'Privacy mode (Tor / resistFingerprinting): languages and timezone are spoofed, so we ask instead of guessing' });
  if (ctx.singleLanguage && !ctx.privacy.spoofed && ctx.langs.length === 1) out.push({ kind: 'privacy', text: 'Only one browser language is exposed (Safari, Brave or a trimmed list) — missing languages prove nothing' });
  if (ctx.bot) out.push({ kind: 'bot', text: 'Crawler or automation detected — serve the default language, never redirect' });
  if (network) for (const r of network.reasons) out.push({ kind: 'network', text: r });
  return out;
}
