// Ask several mirrors at once, agree on a country, merge anonymity flags, survive outages.
import { PROVIDER_MAP, DEFAULT_GEO, DEFAULT_DETECTORS, KEYED_DETECTORS, parseTrace } from './registry.js';

const CB_KEY = 'sherlang:cb';
const CACHE_KEY = 'sherlang:ip:v1';
const memory = new Map();

function storage(kind) {
  try {
    const s = kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
    if (!s) return null;
    const probe = '__sherlang__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

function readJSON(store, key) {
  try {
    if (!store) return memory.get(key) ?? null;
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJSON(store, key, value) {
  try {
    if (!store) memory.set(key, value);
    else store.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode */
  }
}

/** Circuit breaker: a provider that just failed (429, 5xx, timeout) sits out for a while. */
function breaker() {
  const store = storage('local');
  const state = readJSON(store, CB_KEY) || {};
  const now = Date.now();
  return {
    open: (id) => (state[id] || 0) > now,
    trip: (id, ms) => {
      state[id] = now + ms;
      writeJSON(store, CB_KEY, state);
    },
  };
}

function shuffle(list, seed) {
  const a = list.slice();
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function callProvider(p, { ip, key, fetchImpl, timeout, signal }) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeout) : null;
  const onAbort = () => ctrl && ctrl.abort();
  if (signal) signal.addEventListener?.('abort', onAbort);
  const t0 = Date.now();
  try {
    const res = await fetchImpl(p.url(ip, key), {
      signal: ctrl?.signal,
      headers: { Accept: p.format === 'text' ? 'text/plain' : 'application/json', ...(p.headers && key ? p.headers(key) : {}) },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) {
      const retry = Number(res.headers?.get?.('retry-after')) || 0;
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      err.retry = retry;
      throw err;
    }
    const body = p.format === 'text' ? parseTrace(await res.text()) : await res.json();
    const parsed = p.parse(body);
    if (!parsed) throw new Error('empty answer');
    return { ok: true, id: p.id, ms: Date.now() - t0, data: { ...parsed, provider: p.id } };
  } catch (error) {
    return { ok: false, id: p.id, ms: Date.now() - t0, error: error.name === 'AbortError' ? 'timeout' : error.message, status: error.status, retry: error.retry };
  } finally {
    if (timer) clearTimeout(timer);
    if (signal) signal.removeEventListener?.('abort', onAbort);
  }
}

/** Merge many partial answers into one: weighted country vote, first non-empty fields, OR-ed flags. */
export function mergeAnswers(answers) {
  const votes = {};
  const out = { ip: null, country: null, region: null, city: null, timezone: null, asn: null, org: null, isp: null, flags: {}, checked: false, votes, providers: [] };
  for (const a of answers) {
    const d = a.data;
    const p = PROVIDER_MAP[d.provider];
    const w = p ? p.weight : 1;
    if (d.country) votes[d.country] = (votes[d.country] || 0) + w;
    for (const k of ['ip', 'region', 'city', 'timezone', 'asn', 'org', 'isp']) if (!out[k] && d[k]) out[k] = d[k];
    for (const [k, v] of Object.entries(d.flags || {})) {
      if (!v) continue;
      out.flags[k] = true;
      out.flags[`${k}Source`] = out.flags[`${k}Source`] ? `${out.flags[`${k}Source`]}, ${p ? p.name : d.provider}` : p ? p.name : d.provider;
    }
    if (d.checked) out.checked = true;
  }
  const ranked = Object.entries(votes).sort((a, b) => b[1] - a[1]);
  out.country = ranked[0] ? ranked[0][0] : null;
  out.agreement = ranked.length ? ranked[0][1] / ranked.reduce((s, [, v]) => s + v, 0) : 0;
  return out;
}

/**
 * Look the visitor's IP up across mirrors.
 * @param {object} [o]
 * @param {string[]} [o.providers]  geolocation mirrors to rotate through (keyless by default)
 * @param {string[]} [o.detectors]  anonymity detectors (ipquery by default + any you have keys for)
 * @param {Record<string,string>} [o.keys]  API keys by provider id
 * @param {string} [o.ip]  look up this IP instead of the caller (server-side)
 * @param {number} [o.timeout=2500]
 * @param {number} [o.quorum=2]  stop once this many mirrors agree on the country
 * @param {number} [o.parallel=3]
 * @param {string|object} [o.endpoint]  your own endpoint (recommended in production)
 * @param {boolean} [o.cloudflareSelf]  your site is behind Cloudflare: use /cdn-cgi/trace first
 * @param {'session'|'local'|false} [o.cache='session']
 */
export async function lookupIP(o = {}) {
  const fetchImpl = o.fetch || globalThis.fetch?.bind(globalThis);
  if (!fetchImpl) throw new Error('sherlang: no fetch available');
  const timeout = o.timeout ?? 2500;
  const keys = o.keys || {};
  const ip = o.ip || null;
  const cacheStore = o.cache === false ? null : storage(o.cache === 'local' ? 'local' : 'session');
  const cacheTtl = o.cacheTtl ?? 6 * 3600e3;
  if (!ip && o.cache !== false) {
    const hit = readJSON(cacheStore, CACHE_KEY);
    if (hit && hit.at && Date.now() - hit.at < cacheTtl) return { ...hit.value, cached: true };
  }
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const pageHttps = isBrowser ? globalThis.location?.protocol === 'https:' : true;
  const cb = breaker();
  const usable = (id) => {
    const p = typeof id === 'object' ? id : PROVIDER_MAP[id];
    if (!p) return null;
    if (p.key && !keys[p.id]) return null;
    if (isBrowser && !p.https && pageHttps && !keys[p.id]) return null; // mixed content
    if (!isBrowser && p.cors === 'same-origin') return null;
    if (cb.open(p.id)) return null;
    return p;
  };
  const geoIds = o.providers || DEFAULT_GEO;
  const detIds = o.detectors || [...DEFAULT_DETECTORS, ...KEYED_DETECTORS.filter((id) => keys[id])];
  if (o.endpoint) {
    const ep = typeof o.endpoint === 'string' ? { id: 'endpoint', url: () => o.endpoint, parse: (d) => d, weight: 1, https: true, cors: 'same-origin' } : o.endpoint;
    const r = await callProvider(ep, { ip, key: null, fetchImpl, timeout, signal: o.signal });
    if (r.ok) {
      const merged = mergeAnswers([{ ...r, data: { ...r.data, provider: ep.id } }]);
      merged.providers = [{ id: ep.id, ok: true, ms: r.ms, country: r.data.country }];
      return merged;
    }
  }
  const seed = Math.floor(Date.now() / 3600e3) ^ (isBrowser ? (globalThis.navigator?.userAgent?.length || 7) : 7);
  let geo = shuffle(geoIds.map(usable).filter(Boolean), seed);
  if (o.cloudflareSelf && isBrowser) geo = [PROVIDER_MAP['cloudflare-self'], ...geo];
  const detectors = detIds.map(usable).filter(Boolean).filter((p) => !p.needsIp || ip);
  const later = detIds.map(usable).filter(Boolean).filter((p) => p.needsIp && !ip);
  const quorum = o.quorum ?? 2;
  const parallel = o.parallel ?? 3;
  const results = [];
  const log = [];
  const record = (r) => {
    log.push({ id: r.id, ok: r.ok, ms: r.ms, country: r.ok ? r.data.country || null : null, error: r.ok ? undefined : r.error });
    if (r.ok) results.push(r);
    else if (r.status === 429 || r.status === 403 || r.error === 'timeout' || (r.status >= 500 && r.status < 600)) cb.trip(r.id, Math.min(24 * 3600e3, Math.max(10 * 60e3, (r.retry || 0) * 1000)));
  };
  const agreed = () => {
    const v = {};
    for (const r of results) if (r.data.country) v[r.data.country] = (v[r.data.country] || 0) + 1;
    return Object.values(v).some((n) => n >= quorum);
  };
  const detectorRun = Promise.all(detectors.map((p) => callProvider(p, { ip, key: keys[p.id], fetchImpl, timeout, signal: o.signal }).then(record)));
  const queue = geo.slice();
  const workers = Array.from({ length: Math.min(parallel, queue.length) }, async () => {
    while (queue.length && !agreed()) {
      const p = queue.shift();
      record(await callProvider(p, { ip, key: keys[p.id], fetchImpl, timeout, signal: o.signal }));
    }
  });
  await Promise.all([...workers, detectorRun]);
  const foundIp = ip || results.find((r) => r.data.ip)?.data.ip;
  if (later.length && foundIp) {
    await Promise.all(later.map((p) => callProvider(p, { ip: foundIp, key: keys[p.id], fetchImpl, timeout, signal: o.signal }).then(record)));
  }
  const merged = mergeAnswers(results);
  merged.providers = log;
  if (!ip && merged.country && o.cache !== false) writeJSON(cacheStore, CACHE_KEY, { at: Date.now(), value: merged });
  return merged;
}
