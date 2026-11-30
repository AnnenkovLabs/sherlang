// Server-side: Accept-Language + the geo headers your CDN already gives you for free.
// No third-party calls, works in Node, Workers, Deno, Bun, Next.js middleware.
import { parseAcceptLanguage } from '../core/bcp47.js';
import { analyze } from '../core/engine.js';
import { lookupIP } from '../providers/lookup.js';

export { parseAcceptLanguage };

/** Drop this into your page so the server learns the DEVICE timezone on the next request. */
export const TIMEZONE_COOKIE_SNIPPET =
  "document.cookie='sherlang_tz='+encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)+';path=/;max-age=31536000;samesite=lax'";

function getter(headers) {
  if (!headers) return () => null;
  if (typeof headers.get === 'function') return (n) => headers.get(n);
  const lower = {};
  for (const [k, v] of Object.entries(headers)) lower[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : v;
  return (n) => lower[n] ?? null;
}

function cookie(get, name) {
  const raw = get('cookie');
  if (!raw) return null;
  const m = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(raw);
  return m ? decodeURIComponent(m[1]) : null;
}

function decodeNetlify(value) {
  try {
    const json = typeof atob === 'function' ? atob(value) : globalThis.Buffer.from(value, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Geo from CDN / platform headers: Cloudflare, Vercel, CloudFront, Netlify, App Engine, Akamai, Fastly (custom). */
export function geoFromHeaders(headers) {
  const get = getter(headers);
  const nf = get('x-nf-geo') ? decodeNetlify(get('x-nf-geo')) : null;
  const akamai = get('x-akamai-edgescape');
  const ak = akamai ? Object.fromEntries(akamai.split(',').map((p) => p.trim().split('='))) : {};
  const country =
    get('cf-ipcountry') || get('x-vercel-ip-country') || get('cloudfront-viewer-country') || nf?.country?.code ||
    get('x-appengine-country') || ak.country_code || get('fastly-geo-country') || get('x-country-code') || get('x-geo-country');
  if (!country) return null;
  const city = get('x-vercel-ip-city') || get('cloudfront-viewer-city') || get('cf-ipcity') || nf?.city || get('x-appengine-city') || ak.city;
  return {
    country: String(country).toUpperCase(),
    region: get('x-vercel-ip-country-region') || get('cloudfront-viewer-country-region') || get('cf-region-code') || nf?.subdivision?.code || get('x-appengine-region') || ak.region_code || null,
    city: city ? decodeURIComponent(city) : null,
    // IP-derived timezone (where the IP is), NOT the device clock.
    timezone: get('x-vercel-ip-timezone') || get('cloudfront-viewer-time-zone') || get('cf-timezone') || nf?.timezone || null,
    asn: Number(get('cloudfront-viewer-asn') || get('cf-asn')) || null,
    org: get('cf-asorganization') || null,
    source: 'cdn-headers',
  };
}

/** Turn request headers into Sherlang signals. */
export function signalsFromHeaders(headers, { languagesHeader = 'accept-language' } = {}) {
  const get = getter(headers);
  const tz = cookie(get, 'sherlang_tz');
  const stored = cookie(get, 'sherlang_lang');
  return {
    languages: parseAcceptLanguage(get(languagesHeader)),
    timezone: tz || null,
    ip: geoFromHeaders(headers),
    userAgent: get('user-agent') || '',
    referrer: get('referer') || null,
    explicit: stored ? { lang: stored, source: 'stored' } : null,
    browser: { singleLanguage: false },
  };
}

/** Cloudflare Workers: request.cf already knows the ASN and organisation. */
export function signalsFromCloudflare(request) {
  const s = signalsFromHeaders(request.headers);
  const cf = request.cf || {};
  if (cf.country) {
    s.ip = { country: cf.country === 'T1' ? 'T1' : cf.country, region: cf.regionCode || null, city: cf.city || null, timezone: cf.timezone || null, asn: cf.asn || null, org: cf.asOrganization || null, source: 'cloudflare' };
  }
  return s;
}

/**
 * One call for most servers. Pass `lookup: true` to also hit IP mirrors with the client IP
 * (server-side you may use HTTP-only providers such as ip-api.com).
 */
export async function analyzeRequest(req, options = {}) {
  const headers = req.headers || req;
  const signals = req.cf ? signalsFromCloudflare(req) : signalsFromHeaders(headers);
  if (options.lookup) {
    const get = getter(headers);
    const ip = options.clientIp || (get('cf-connecting-ip') || get('x-real-ip') || (get('x-forwarded-for') || '').split(',')[0].trim() || null);
    if (ip) {
      try {
        const found = await lookupIP({ ...(options.lookup === true ? {} : options.lookup), ip, cache: false });
        signals.ip = { ...(signals.ip || {}), ...found, country: signals.ip?.country || found.country };
      } catch {
        /* keep CDN headers */
      }
    }
  }
  return analyze({ ...signals, ...(options.signals || {}) }, options);
}
