// The mirror map: every IP-location service worth knowing, normalised to one shape.
// Verified against public docs / live browser tests (Oct–Nov 2026). Free tiers change constantly —
// that is exactly why there are many mirrors, a circuit breaker and an offline ASN classifier.
//
// Normalised result:
//   { provider, ip, country, region, city, timezone, asn, org, isp,
//     flags: { hosting, vpn, proxy, tor, relay, mobile, satellite }, checked }
// `checked: true` means the provider actually ran anonymity detection (so "no flags" means clean).

import { COUNTRY_CODES } from '../data/countries.js';

const str = (v) => (v === undefined || v === null || v === '' ? null : String(v));
const bool = (v) => v === true || v === 'true' || v === 'yes' || v === 1 || v === '1';
const cc = (v) => {
  const s = str(v);
  return s && /^[A-Za-z]{2}$/.test(s) ? s.toUpperCase() : null;
};
const asnOf = (v) => {
  const m = /(\d{1,10})/.exec(String(v ?? ''));
  return m ? Number(m[1]) : null;
};
const stripAs = (v) => (str(v) ? String(v).replace(/^AS\d+\s*/i, '').trim() || null : null);
const ianaOnly = (v) => (str(v) && /^[A-Za-z_]+\/[A-Za-z0-9_+\-/]+$/.test(v) ? v : null);

let nameToCode = null;
/** ipapi.is (keyless) and a few others return country NAMES — map them back to ISO codes. */
export function countryFromName(name) {
  if (!name) return null;
  if (!nameToCode) {
    nameToCode = new Map();
    try {
      const dn = new Intl.DisplayNames(['en'], { type: 'region' });
      for (const code of COUNTRY_CODES) {
        const n = dn.of(code);
        if (n) nameToCode.set(n.toLowerCase(), code);
      }
    } catch {
      /* very old runtime */
    }
    for (const [n, c] of Object.entries({ 'united states of america': 'US', 'russian federation': 'RU', 'czech republic': 'CZ', 'south korea': 'KR', 'korea, republic of': 'KR', 'iran, islamic republic of': 'IR', 'viet nam': 'VN', 'türkiye': 'TR', turkey: 'TR', 'hong kong sar china': 'HK', 'the netherlands': 'NL', moldova: 'MD', 'republic of moldova': 'MD', kosovo: 'XK' })) nameToCode.set(n, c);
  }
  return nameToCode.get(String(name).toLowerCase()) || null;
}

function flags(o) {
  const f = {};
  for (const [k, v] of Object.entries(o)) if (v) f[k] = true;
  return f;
}

/**
 * @typedef {Object} Provider
 * @property {string} id
 * @property {string} name
 * @property {string} home
 * @property {(ip?: string|null, key?: string|null) => string} url
 * @property {boolean} [key]       key required
 * @property {boolean} [keyOptional]
 * @property {boolean|'maybe'|'same-origin'} cors
 * @property {boolean} https       free tier works over HTTPS
 * @property {boolean} [needsIp]   can only look up a given IP (run after another provider found it)
 * @property {'json'|'text'} [format]
 * @property {string[]} caps       what it returns: geo tz asn hosting vpn proxy tor relay mobile
 * @property {string} limit        free-tier limit, human readable
 * @property {number} weight       how much its country vote counts
 * @property {(data: any) => object|null} parse
 * @property {(key: string) => Record<string,string>} [headers]
 */

/** @type {Provider[]} */
export const PROVIDERS = [
  // ── Keyless, browser-ready geolocation mirrors ──────────────────────────────
  {
    id: 'geojs', name: 'GeoJS', home: 'https://www.geojs.io',
    url: (ip) => (ip ? `https://get.geojs.io/v1/ip/geo/${ip}.json` : 'https://get.geojs.io/v1/ip/geo.json'),
    cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'no published limit', weight: 0.85,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.organization_name) || stripAs(d.organization) }),
  },
  {
    id: 'ipwhois', name: 'ipwho.is', home: 'https://ipwhois.io',
    url: (ip) => (ip ? `https://ipwho.is/${ip}` : 'https://ipwho.is/'),
    cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000/day — browser calls are pooled PER SITE', weight: 0.85,
    parse: (d) => (d.success === false ? null : { ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone?.id), asn: asnOf(d.connection?.asn), org: str(d.connection?.org), isp: str(d.connection?.isp) }),
  },
  {
    id: 'ipinfo', name: 'IPinfo (legacy free)', home: 'https://ipinfo.io',
    url: (ip, key) => `https://ipinfo.io/${ip ? `${ip}/` : ''}json${key ? `?token=${key}` : ''}`,
    keyOptional: true, cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000/day keyless · 50,000/month with token', weight: 0.9,
    parse: (d) => (d.bogon ? null : { ip: str(d.ip), country: cc(d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.org), org: stripAs(d.org) }),
  },
  {
    id: 'freeipapi', name: 'FreeIPAPI', home: 'https://freeipapi.com',
    url: (ip) => `https://free.freeipapi.com/api/v1/json/${ip || ''}`,
    cors: true, https: true, caps: ['geo', 'asn', 'proxy'], limit: '60/minute', weight: 0.75,
    parse: (d) => ({
      ip: str(d.ipAddress), country: cc(d.countryCode), region: str(d.regionName), city: str(d.cityName),
      // timeZones is the COUNTRY's list (30 entries for the US) — only trust it when there is one.
      timezone: Array.isArray(d.timeZones) && d.timeZones.length === 1 ? ianaOnly(d.timeZones[0]) : null,
      asn: asnOf(d.asn), org: str(d.asnOrganization), flags: flags({ proxy: bool(d.isProxy) }), checked: d.isProxy !== undefined,
    }),
  },
  {
    id: 'ipsb', name: 'IP.SB', home: 'https://ip.sb',
    url: (ip) => `https://api.ip.sb/geoip${ip ? `/${ip}` : ''}`,
    cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'fair use', weight: 0.75,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.asn_organization) || str(d.organization), isp: str(d.isp) }),
  },
  {
    id: 'dbip', name: 'DB-IP', home: 'https://db-ip.com',
    url: (ip) => `https://api.db-ip.com/v2/free/${ip || 'self'}`,
    cors: true, https: true, caps: ['geo'], limit: '500/day', weight: 0.7,
    parse: (d) => (d.error ? null : { ip: str(d.ipAddress), country: cc(d.countryCode), region: str(d.stateProv), city: str(d.city) }),
  },
  {
    id: 'ipapico', name: 'ipapi.co', home: 'https://ipapi.co',
    url: (ip) => `https://ipapi.co/${ip ? `${ip}/` : ''}json/`,
    cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: 'trial: ~1,000/24h · not for production', weight: 0.8,
    parse: (d) => (d.error ? null : { ip: str(d.ip), country: cc(d.country_code || d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.org) }),
  },
  {
    id: 'ipdatafree', name: 'ipdata.free', home: 'https://ipdata.free',
    url: (ip) => `https://ipdata.free/${ip || ''}`,
    cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000 city-level/day, then country only', weight: 0.75,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.time_zone?.name || d.timezone), asn: asnOf(d.asn?.asn ?? d.asn), org: str(d.asn?.name) || str(d.org) }),
  },
  {
    id: 'countryis', name: 'country.is', home: 'https://country.is',
    url: (ip) => `https://api.country.is/${ip || ''}`,
    cors: true, https: true, caps: ['geo'], limit: 'open source, fair use', weight: 0.7,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.country) }),
  },
  // ── Keyless detectors (anonymity flags) ──────────────────────────────────────
  {
    id: 'ipquery', name: 'IPQuery', home: 'https://ipquery.io',
    url: (ip) => `https://api.ipquery.io/${ip || ''}?format=json`,
    cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'mobile'], limit: 'keyless, fair use', weight: 0.8,
    parse: (d) => ({
      ip: str(d.ip), country: cc(d.location?.country_code), region: str(d.location?.state), city: str(d.location?.city), timezone: ianaOnly(d.location?.timezone),
      asn: asnOf(d.isp?.asn), org: str(d.isp?.org), isp: str(d.isp?.isp),
      flags: flags({ hosting: bool(d.risk?.is_datacenter), vpn: bool(d.risk?.is_vpn), proxy: bool(d.risk?.is_proxy), tor: bool(d.risk?.is_tor), mobile: bool(d.risk?.is_mobile) }),
      checked: Boolean(d.risk),
    }),
  },
  {
    id: 'cloudflare', name: 'Cloudflare trace', home: 'https://www.cloudflare.com/cdn-cgi/trace',
    url: () => 'https://www.cloudflare.com/cdn-cgi/trace',
    cors: 'maybe', https: true, format: 'text', caps: ['geo', 'relay'], limit: 'diagnostic endpoint, not an API', weight: 0.9,
    parse: (d) => ({ ip: str(d.ip), country: d.loc && d.loc !== 'XX' ? cc(d.loc) : null, flags: flags({ relay: d.warp === 'on' || d.warp === 'plus', tor: d.loc === 'T1' }), warp: d.warp || null }),
  },
  {
    id: 'cloudflare-self', name: 'Cloudflare trace (your own domain)', home: '/cdn-cgi/trace',
    url: () => '/cdn-cgi/trace',
    cors: 'same-origin', https: true, format: 'text', caps: ['geo', 'relay'], limit: 'free on any Cloudflare-proxied site — zero third parties', weight: 0.95,
    parse: (d) => ({ ip: str(d.ip), country: d.loc && d.loc !== 'XX' ? cc(d.loc) : null, flags: flags({ relay: d.warp === 'on' || d.warp === 'plus', tor: d.loc === 'T1' }), warp: d.warp || null }),
  },
  {
    id: 'wtfismyip', name: 'WTF is my IP', home: 'https://wtfismyip.com',
    url: () => 'https://wtfismyip.com/json',
    cors: 'maybe', https: true, caps: ['geo', 'tor'], limit: 'fair use', weight: 0.6,
    parse: (d) => ({ ip: str(d.YourFuckingIPAddress), country: cc(d.YourFuckingCountryCode), isp: str(d.YourFuckingISP), flags: flags({ tor: bool(d.YourFuckingTorExit) }), checked: d.YourFuckingTorExit !== undefined }),
  },
  {
    id: 'ipify', name: 'ipify (IP only)', home: 'https://www.ipify.org',
    url: () => 'https://api64.ipify.org?format=json',
    cors: true, https: true, caps: ['ip'], limit: 'unlimited', weight: 0,
    parse: (d) => ({ ip: str(d.ip) }),
  },
  // ── Keyed (free accounts) — the serious detectors ────────────────────────────
  {
    id: 'ipinfolite', name: 'IPinfo Lite', home: 'https://ipinfo.io/lite',
    url: (ip, key) => `https://api.ipinfo.io/lite/${ip || 'me'}?token=${key}`,
    key: true, cors: true, https: true, caps: ['geo', 'asn'], limit: 'unlimited with a free token (attribution)', weight: 0.9,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.country_code), asn: asnOf(d.asn), org: str(d.as_name) }),
  },
  {
    id: 'ipapiis', name: 'ipapi.is', home: 'https://ipapi.is',
    url: (ip, key) => `https://api.ipapi.is/?${[ip ? `q=${ip}` : '', key ? `key=${key}` : ''].filter(Boolean).join('&')}`,
    keyOptional: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'mobile'], limit: 'keyless: 30/day, no flags · free key: 1,000/day with flags', weight: 0.8,
    parse: (d) => {
      const keyed = d.is_datacenter !== undefined;
      return {
        ip: str(d.ip),
        country: cc(d.location?.country_code) || countryFromName(typeof d.country === 'string' ? d.country : d.location?.country),
        city: str(d.location?.city || d.city), region: str(d.location?.state || d.region), timezone: ianaOnly(d.location?.timezone || d.timezone),
        asn: asnOf(d.asn?.asn ?? d.asn), org: str(d.company?.name) || (typeof d.company === 'string' ? d.company : null) || stripAs(typeof d.asn === 'string' ? d.asn : d.asn?.org),
        flags: flags({ hosting: bool(d.is_datacenter) || d.company?.type === 'hosting', vpn: bool(d.is_vpn), proxy: bool(d.is_proxy), tor: bool(d.is_tor), mobile: bool(d.is_mobile), satellite: bool(d.is_satellite) }),
        checked: keyed,
      };
    },
  },
  {
    id: 'iplocate', name: 'IPLocate', home: 'https://iplocate.io',
    url: (ip, key) => `https://iplocate.io/api/lookup/${ip || ''}?apikey=${key}`,
    key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'relay'], limit: '1,000/day free', weight: 0.85,
    parse: (d) => ({
      ip: str(d.ip), country: cc(d.country_code), city: str(d.city), region: str(d.subdivision), timezone: ianaOnly(d.time_zone),
      asn: asnOf(d.asn?.asn), org: str(d.asn?.name) || str(d.company?.name),
      flags: flags({ hosting: bool(d.privacy?.is_hosting) || d.asn?.type === 'hosting', vpn: bool(d.privacy?.is_vpn), proxy: bool(d.privacy?.is_proxy), tor: bool(d.privacy?.is_tor), relay: bool(d.privacy?.is_icloud_relay), satellite: bool(d.is_satellite) }),
      checked: Boolean(d.privacy),
    }),
  },
  {
    id: 'ipregistry', name: 'Ipregistry', home: 'https://ipregistry.co',
    url: (ip, key) => `https://api.ipregistry.co/${ip || ''}?key=${key}`,
    key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor', 'relay'], limit: 'free credits', weight: 0.85,
    parse: (d) => ({
      ip: str(d.ip), country: cc(d.location?.country?.code), city: str(d.location?.city), region: str(d.location?.region?.name), timezone: ianaOnly(d.time_zone?.id),
      asn: asnOf(d.connection?.asn), org: str(d.connection?.organization),
      flags: flags({ hosting: bool(d.security?.is_cloud_provider) || d.connection?.type === 'hosting', vpn: bool(d.security?.is_vpn), proxy: bool(d.security?.is_proxy), tor: bool(d.security?.is_tor || d.security?.is_tor_exit), relay: bool(d.security?.is_relay) }),
      checked: Boolean(d.security),
    }),
  },
  {
    id: 'ipdata', name: 'ipdata', home: 'https://ipdata.co',
    url: (ip, key) => `https://api.ipdata.co/${ip || ''}?api-key=${key}`,
    key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'proxy', 'tor', 'relay', 'mobile'], limit: '1,500/day free', weight: 0.85,
    parse: (d) => ({
      ip: str(d.ip), country: cc(d.country_code), city: str(d.city), region: str(d.region), timezone: ianaOnly(d.time_zone?.name),
      asn: asnOf(d.asn?.asn), org: str(d.asn?.name),
      flags: flags({ hosting: bool(d.threat?.is_datacenter) || d.asn?.type === 'hosting', proxy: bool(d.threat?.is_proxy), tor: bool(d.threat?.is_tor), relay: bool(d.threat?.is_icloud_relay), mobile: Boolean(d.carrier?.name) }),
      checked: Boolean(d.threat),
    }),
  },
  {
    id: 'ip2location', name: 'IP2Location.io', home: 'https://www.ip2location.io',
    url: (ip, key) => `https://api.ip2location.io/?key=${key}${ip ? `&ip=${ip}` : ''}`,
    key: true, cors: true, https: true, caps: ['geo', 'asn', 'proxy'], limit: 'free plan with key', weight: 0.8,
    parse: (d) => ({ ip: str(d.ip), country: d.country_code === '-' ? null : cc(d.country_code), region: str(d.region_name), city: str(d.city_name), asn: asnOf(d.asn), org: str(d.as), flags: flags({ proxy: bool(d.is_proxy) }), checked: d.is_proxy !== undefined }),
  },
  {
    id: 'ipgeolocation', name: 'ipgeolocation.io', home: 'https://ipgeolocation.io',
    url: (ip, key) => `https://api.ipgeolocation.io/v2/ipgeo?apiKey=${key}${ip ? `&ip=${ip}` : ''}`,
    key: true, cors: true, https: true, caps: ['geo', 'tz', 'asn'], limit: '1,000 credits/day free', weight: 0.8,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.location?.country_code2 || d.country_code2), region: str(d.location?.state_prov || d.state_prov), city: str(d.location?.city || d.city), timezone: ianaOnly(d.time_zone?.name), asn: asnOf(d.asn?.as_number ?? d.asn), org: str(d.asn?.organization) || str(d.organization) || str(d.isp) }),
  },
  {
    id: 'ipapicom', name: 'ip-api.com', home: 'https://ip-api.com',
    url: (ip, key) => (key ? `https://pro.ip-api.com/json/${ip || ''}?key=${key}&` : `http://ip-api.com/json/${ip || ''}?`) + 'fields=status,message,countryCode,regionName,city,timezone,isp,org,as,asname,mobile,proxy,hosting,query',
    keyOptional: true, cors: true, https: false, caps: ['geo', 'tz', 'asn', 'hosting', 'proxy', 'mobile'], limit: '45/min, HTTP only (server-side) · HTTPS with a pro key', weight: 0.85,
    parse: (d) => (d.status === 'fail' ? null : { ip: str(d.query), country: cc(d.countryCode), region: str(d.regionName), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.as), org: str(d.org) || str(d.asname), isp: str(d.isp), flags: flags({ hosting: bool(d.hosting), proxy: bool(d.proxy), mobile: bool(d.mobile) }), checked: d.hosting !== undefined }),
  },
  {
    id: 'proxycheck', name: 'proxycheck.io', home: 'https://proxycheck.io',
    url: (ip, key) => `https://proxycheck.io/v3/${ip}?key=${key}`,
    key: true, needsIp: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'hosting', 'vpn', 'proxy', 'tor'], limit: 'free daily queries; CORS needs a public key', weight: 0.8,
    parse: (d) => {
      const rec = Object.entries(d).find(([k, v]) => v && typeof v === 'object' && (/[.:]/.test(k)))?.[1];
      if (!rec) return null;
      const det = rec.detections || {};
      const v2proxy = rec.proxy === 'yes';
      const type = String(rec.type || rec.network?.type || '').toLowerCase();
      return {
        country: cc(rec.location?.country_code || rec.isocode), timezone: ianaOnly(rec.location?.timezone || rec.timezone),
        asn: asnOf(rec.network?.asn || rec.asn), org: str(rec.network?.organisation || rec.network?.provider || rec.organisation || rec.provider),
        flags: flags({ vpn: bool(det.vpn) || type === 'vpn', proxy: bool(det.proxy) || v2proxy, tor: bool(det.tor) || type === 'tor', hosting: bool(det.hosting) || type === 'hosting' }),
        checked: true,
      };
    },
  },
  {
    id: 'vpnapi', name: 'vpnapi.io', home: 'https://vpnapi.io',
    url: (ip, key) => `https://vpnapi.io/api/${ip}?key=${key}`,
    key: true, needsIp: true, cors: true, https: true, caps: ['geo', 'tz', 'asn', 'vpn', 'proxy', 'tor', 'relay'], limit: '1,000/day free', weight: 0.75,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.location?.country_code), timezone: ianaOnly(d.location?.time_zone), asn: asnOf(d.network?.autonomous_system_number), org: str(d.network?.autonomous_system_organization), flags: flags({ vpn: bool(d.security?.vpn), proxy: bool(d.security?.proxy), tor: bool(d.security?.tor), relay: bool(d.security?.relay) }), checked: Boolean(d.security) }),
  },
  {
    id: 'iphub', name: 'IPHub', home: 'https://iphub.info',
    url: (ip) => `https://v2.api.iphub.info/ip/${ip}`,
    headers: (key) => ({ 'X-Key': key }),
    key: true, needsIp: true, cors: 'maybe', https: true, caps: ['geo', 'asn', 'hosting'], limit: '1,000/day free', weight: 0.7,
    parse: (d) => ({ ip: str(d.ip), country: cc(d.countryCode), asn: asnOf(d.asn), org: str(d.isp), flags: flags({ hosting: d.block === 1 }), checked: d.block !== undefined }),
  },
];

export const PROVIDER_MAP = Object.fromEntries(PROVIDERS.map((p) => [p.id, p]));

/** Keyless mirrors that are safe to call straight from the browser. */
export const DEFAULT_GEO = ['geojs', 'ipwhois', 'ipinfo', 'freeipapi', 'ipsb', 'dbip', 'ipdatafree', 'ipapico', 'countryis'];
export const DEFAULT_DETECTORS = ['ipquery'];
export const KEYED_DETECTORS = ['iplocate', 'ipapiis', 'ipregistry', 'ipdata', 'proxycheck', 'vpnapi', 'ip2location', 'iphub', 'ipapicom'];

/** Parse "k=v" lines (Cloudflare trace). */
export function parseTrace(text) {
  const out = {};
  for (const line of String(text).split('\n')) {
    const i = line.indexOf('=');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

/** Your own endpoint: return JSON in the normalised shape (or the provider-agnostic subset). */
export function customProvider({ id = 'custom', url, parse, weight = 1, caps = ['geo', 'tz', 'asn'] }) {
  return {
    id, name: id, home: url, url: typeof url === 'function' ? url : () => url, cors: 'same-origin', https: true, caps, limit: 'yours', weight,
    parse: parse || ((d) => ({ ip: str(d.ip), country: cc(d.country), region: str(d.region), city: str(d.city), timezone: ianaOnly(d.timezone), asn: asnOf(d.asn), org: str(d.org), isp: str(d.isp), flags: d.flags || {}, checked: Boolean(d.checked) })),
  };
}
