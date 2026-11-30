import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTag, parseAcceptLanguage, collapseLanguages, PROVIDER_MAP, PROVIDERS, parseTrace, lookupIP, classifyNetwork,
  typedEvidence, classifyLayoutMap, countryFromName,
} from '../src/index.js';
import { signalsFromHeaders, geoFromHeaders, analyzeRequest } from '../src/server/index.js';

test('BCP 47: deprecated codes, Chinese scripts, Serbo-Croatian, POSIX locales', () => {
  assert.equal(parseTag('iw').key, 'he');
  assert.equal(parseTag('zh-TW').key, 'zh-Hant');
  assert.equal(parseTag('zh-HK').tag, 'zh-Hant-HK');
  assert.equal(parseTag('zh').key, 'zh-Hans');
  assert.equal(parseTag('sh').tag, 'sr-Latn');
  assert.equal(parseTag('no').key, 'nb');
  assert.equal(parseTag('en_US.UTF-8').tag, 'en-US');
  assert.equal(parseTag('es-419').region, '419');
  assert.equal(parseTag('*'), null);
});

test('Accept-Language respects q-values and dedupes', () => {
  assert.deepEqual(parseAcceptLanguage('ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7,uk;q=0.95'), ['ru-RU', 'uk', 'ru', 'en-US', 'en']);
  assert.deepEqual(parseAcceptLanguage('*'), []);
  const c = collapseLanguages(['uk-UA', 'uk', 'en-US', 'en']);
  assert.deepEqual(c.map((x) => x.key), ['uk', 'en']);
  assert.deepEqual(c[0].regions, ['UA']);
});

test('every provider parses its documented response', () => {
  const fx = {
    geojs: { ip: '1.2.3.4', country_code: 'UA', timezone: 'Europe/Kyiv', asn: 15895, organization_name: 'Kyivstar' },
    ipwhois: { success: true, ip: '1.2.3.4', country_code: 'PL', timezone: { id: 'Europe/Warsaw' }, connection: { asn: 5617, org: 'Orange Polska' } },
    ipinfo: { ip: '1.2.3.4', country: 'US', timezone: 'America/New_York', org: 'AS701 Verizon Business' },
    freeipapi: { ipAddress: '1.2.3.4', countryCode: 'DE', timeZones: ['Europe/Berlin', 'Europe/Busingen'], asn: '3209', asnOrganization: 'Vodafone GmbH', isProxy: false },
    ipquery: { ip: '1.1.1.1', isp: { asn: 'AS13335', org: 'Cloudflare, Inc.' }, location: { country_code: 'AU', timezone: 'Australia/Brisbane' }, risk: { is_datacenter: true, is_vpn: false } },
    ipapiis: { ip: '82.66.115.249', company: 'Proxad / Free SAS', asn: 'AS12322 Free SAS', country: 'France', timezone: 'Europe/Paris' },
    iplocate: { ip: '8.8.8.8', country_code: 'US', time_zone: 'America/Los_Angeles', asn: { asn: 'AS15169', name: 'Google LLC', type: 'hosting' }, privacy: { is_vpn: true, is_hosting: true, is_icloud_relay: false } },
    ipapicom: { status: 'success', query: '1.2.3.4', countryCode: 'NL', timezone: 'Europe/Amsterdam', as: 'AS210644 Aeza Group LLC', hosting: true, proxy: false, mobile: false },
    proxycheck: { status: 'ok', '1.2.3.4': { network: { asn: 'AS9009', organisation: 'M247' }, location: { country_code: 'GB' }, detections: { vpn: true, proxy: false, hosting: true } } },
  };
  assert.equal(PROVIDER_MAP.geojs.parse(fx.geojs).country, 'UA');
  assert.equal(PROVIDER_MAP.ipwhois.parse(fx.ipwhois).timezone, 'Europe/Warsaw');
  assert.equal(PROVIDER_MAP.ipinfo.parse(fx.ipinfo).asn, 701);
  assert.equal(PROVIDER_MAP.freeipapi.parse(fx.freeipapi).timezone, null, 'country-wide timezone lists are ignored');
  assert.equal(PROVIDER_MAP.ipquery.parse(fx.ipquery).flags.hosting, true);
  assert.equal(PROVIDER_MAP.ipapiis.parse(fx.ipapiis).country, 'FR');
  assert.equal(countryFromName('Russian Federation'), 'RU');
  assert.equal(PROVIDER_MAP.iplocate.parse(fx.iplocate).flags.vpn, true);
  assert.equal(PROVIDER_MAP.ipapicom.parse(fx.ipapicom).flags.hosting, true);
  assert.equal(PROVIDER_MAP.proxycheck.parse(fx.proxycheck).flags.vpn, true);
  const t = PROVIDER_MAP.cloudflare.parse(parseTrace('fl=1\nip=1.2.3.4\nloc=UA\nwarp=on\n'));
  assert.equal(t.country, 'UA');
  assert.equal(t.flags.relay, true);
  assert.ok(PROVIDERS.length >= 24);
});

test('offline classifier knows clouds, VPN operators, relays and satellites', () => {
  assert.equal(classifyNetwork({ asn: 16509, org: 'Amazon.com' }).type, 'datacenter');
  assert.equal(classifyNetwork({ asn: 39351, org: '31173 Services AB' }).type, 'vpn');
  assert.equal(classifyNetwork({ asn: 36183 }).type, 'relay');
  assert.equal(classifyNetwork({ asn: 14593, org: 'SpaceX Starlink' }).type, 'satellite');
  assert.equal(classifyNetwork({ asn: 15895, org: 'Kyivstar PJSC' }).type, 'mobile');
  assert.equal(classifyNetwork({ asn: 210644, org: 'Aeza Group LLC' }).hint.id, 'ru-hosting');
  assert.equal(classifyNetwork({ org: 'Deutsche Telekom AG' }).type, 'residential');
});

test('mirror orchestrator: quorum, merged flags, circuit breaker, cache off', async () => {
  const calls = [];
  const answers = {
    'get.geojs.io': { status: 200, body: { ip: '5.6.7.8', country_code: 'US', asn: 9009, organization_name: 'M247 Europe SRL' } },
    'ipwho.is': { status: 429, body: {} },
    'ipinfo.io': { status: 200, body: { ip: '5.6.7.8', country: 'US', org: 'AS9009 M247 Europe SRL' } },
    'api.ipquery.io': { status: 200, body: { ip: '5.6.7.8', location: { country_code: 'US' }, risk: { is_vpn: true, is_datacenter: true } } },
  };
  const fakeFetch = async (url) => {
    const host = new URL(url).hostname;
    calls.push(host);
    const a = answers[host] || { status: 503, body: {} };
    return { ok: a.status === 200, status: a.status, headers: { get: () => null }, json: async () => a.body, text: async () => '' };
  };
  const r = await lookupIP({ fetch: fakeFetch, providers: ['ipwhois', 'geojs', 'ipinfo'], cache: false, parallel: 3 });
  assert.equal(r.country, 'US');
  assert.equal(r.flags.vpn, true);
  assert.equal(r.asn, 9009);
  assert.ok(r.providers.some((x) => x.id === 'ipwhois' && !x.ok));
  const net = classifyNetwork(r);
  assert.equal(net.type, 'vpn');
});

test('keyboard: typed letters and layout maps', () => {
  assert.deepEqual(typedEvidence('Привіт, як справи? Їжак ґанок')[0].keys, ['uk']);
  assert.deepEqual(typedEvidence('Съешь же ещё этих мягких булок')[0].keys, ['ru']);
  assert.deepEqual(typedEvidence('Добры вечар, ўсім')[0].keys, ['be']);
  assert.deepEqual(typedEvidence('Zażółć gęślą jaźń')[0].keys, ['pl']);
  assert.deepEqual(typedEvidence('ㄅㄆㄇ')[0].keys, ['zh-Hant']);
  const de = { KeyY: 'z', KeyZ: 'y', Semicolon: 'ö', Quote: 'ä', Minus: 'ß', BracketLeft: 'ü' };
  assert.deepEqual(classifyLayoutMap(de).keys, ['de']);
  assert.deepEqual(classifyLayoutMap({ KeyQ: 'a', KeyW: 'z', Semicolon: 'm', Backslash: '*' }).keys, ['fr']);
  assert.equal(classifyLayoutMap({ KeyQ: 'q', KeyY: 'y', Semicolon: ';', Quote: "'" }).us, true);
});

test('server: CDN headers, cookies and Accept-Language', async () => {
  const headers = {
    'accept-language': 'uk-UA,uk;q=0.9,pl;q=0.8,en;q=0.7',
    'x-vercel-ip-country': 'PL',
    'x-vercel-ip-timezone': 'Europe/Warsaw',
    cookie: 'a=1; sherlang_tz=Europe%2FWarsaw',
    'user-agent': 'Mozilla/5.0',
  };
  const s = signalsFromHeaders(headers);
  assert.deepEqual(s.languages.slice(0, 3), ['uk-UA', 'uk', 'pl']);
  assert.equal(s.ip.country, 'PL');
  assert.equal(s.timezone, 'Europe/Warsaw');
  const nf = geoFromHeaders({ 'x-nf-geo': Buffer.from(JSON.stringify({ country: { code: 'DE' }, city: 'Berlin' })).toString('base64') });
  assert.equal(nf.country, 'DE');
  const r = await analyzeRequest({ headers }, { supported: ['en', 'uk', 'pl'] });
  assert.equal(r.language, 'uk');
});
