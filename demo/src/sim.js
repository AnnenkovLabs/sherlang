// A staged traveller → the raw signals a real browser and IP lookup would hand the engine.
import { allZones, zoneCountries } from './engine.js';
import { ORGS, APPS, KEYCAPS, NET_TYPES } from './catalog.js';
import { EMPTY } from './presets.js';

const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  brave: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  tor: 'Mozilla/5.0 (Windows NT 10.0; rv:128.0) Gecko/20100101 Firefox/128.0',
};
const BOT_UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

export function ipFrom(ip) {
  if (!ip || !ip.country) return null;
  const org = ip.org === 'custom' ? ip.custom : ORGS.find((o) => o.id === ip.org);
  return { country: ip.country, ...(ip.type && ip.type !== 'auto' ? { type: ip.type } : {}), ...(org && org.org ? { org: org.org, ...(org.asn ? { asn: org.asn } : {}) } : {}) };
}

export function simSignals(st, typed = []) {
  let ua = UA[st.browser] || UA.chrome;
  for (const [id, , suffix] of APPS) if (st.apps.includes(id)) ua += suffix;
  if (st.bot) ua = BOT_UA;
  const tor = st.browser === 'tor';
  const single = st.browser === 'safari' || st.browser === 'brave';
  return {
    languages: tor ? ['en-US', 'en'] : single ? st.languages.slice(0, 1) : st.languages,
    timezone: tor ? 'UTC' : st.timezone || null,
    layouts: tor ? [] : [...st.layouts.map((k) => ({ keys: [k], source: 'installed', label: k })), ...typed],
    layoutsComplete: !tor && st.layouts.length > 0,
    ip: ipFrom(st.ip),
    userAgent: ua,
    referrer: st.referrer ? `https://${st.referrer}/` : null,
    browser: { safari: st.browser === 'safari', brave: st.browser === 'brave', rfp: tor, webdriver: st.bot },
  };
}

let main = null;
/** The zone most of a country's people live in: America/New_York for the US. */
export function mainZone(cc) {
  if (!cc) return null;
  if (!main) {
    main = new Map();
    for (const z of allZones()) for (const { cc: c, w } of zoneCountries(z) || []) if (!main.has(c) || main.get(c).w < w) main.set(c, { z, w });
  }
  return main.get(cc)?.z || null;
}

/** "UTC+2" for a zone, right now (DST included). */
export function zoneOffset(z) {
  if (!z) return '';
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');
    return part ? part.value.replace('GMT', 'UTC').replace(/^UTC$/, 'UTC±0') : '';
  } catch {
    return '';
  }
}

/** Copy what this browser really reports into an editable traveller. */
export function stageFromLive(live, ip) {
  const ua = live.userAgent || '';
  const b = live.browser || {};
  const browser = b.rfp ? 'tor' : b.brave ? 'brave' : b.safari ? 'safari' : /Firefox\//.test(ua) ? 'firefox' : 'chrome';
  const caps = new Set(KEYCAPS.map((k) => k.key));
  const layouts = [...new Set((live.layoutMap?.keys || []).filter((k) => caps.has(k)))];
  let net = { ...EMPTY.ip };
  if (ip && ip.country) {
    const type = NET_TYPES.some(([t]) => t === ip.type) ? ip.type : 'auto';
    net = ip.org && ORGS.some((o) => o.id === ip.org) ? { country: ip.country, type, org: ip.org } : { country: ip.country, type, org: ip.orgName ? 'custom' : 'none', ...(ip.orgName ? { custom: { label: ip.orgName, org: ip.orgName, asn: ip.asn } } : {}) };
  }
  return {
    ...EMPTY,
    languages: [...new Set(live.languages || [])].slice(0, 8),
    layouts,
    timezone: live.timezone || '',
    ip: net,
    browser,
    apps: APPS.filter(([, , suffix]) => ua.includes(suffix.trim().split('/')[0])).map(([id]) => id),
  };
}
