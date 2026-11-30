// Real-world case files. Each one is a person we have actually met on the internet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/index.js';

const SITE = ['en', 'uk', 'pl', 'ru', 'de', 'kk', 'be', 'lv', 'zh-Hans', 'zh-Hant', 'pt-BR', 'pt-PT', 'es', 'fr', 'tr', 'fa'];
const run = (signals, supported = SITE, extra = {}) => analyze(signals, { supported, ...extra });
const p = (r, tag) => (r.candidates.find((c) => c.tag === tag) || { p: 0 }).p;
const origin = (r, cc) => (r.origin.find((o) => o.country === cc) || { p: 0 }).p;

test('Polish + Ukrainian + English keyboards in Warsaw → Ukrainian first, Polish offered', () => {
  const r = run({ languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'], layouts: ['pl', 'uk', 'en'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential' } });
  assert.equal(r.language, 'uk');
  assert.equal(r.ask, true);
  assert.deepEqual(r.options.map((o) => o.tag), ['uk', 'pl']);
  assert.ok(origin(r, 'UA') > 0.75);
  assert.equal(r.prompt.title, 'Оберіть мову');
});

test('Ukrainian-first browser in Warsaw → just switch, no popup', () => {
  const r = run({ languages: ['uk-UA', 'uk', 'pl', 'en'], layouts: ['pl', 'uk', 'en'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential' } });
  assert.equal(r.language, 'uk');
  assert.equal(r.ask, false);
  assert.ok(r.confidence >= 0.8);
});

test('US datacenter + US clock + RU/EN keyboards → Russian', () => {
  const r = run({ layouts: ['ru', 'en'], timezone: 'America/New_York', ip: { country: 'US', type: 'datacenter' } });
  assert.equal(r.language, 'ru');
  assert.equal(r.origin[0].country, 'RU');
  assert.equal(r.network.type, 'datacenter');
});

test('US datacenter + US clock + RU/UK/EN keyboards → Ukrainian, not Russian', () => {
  const r = run({ layouts: ['ru', 'uk', 'en'], timezone: 'America/New_York', ip: { country: 'US', type: 'datacenter' } });
  assert.equal(r.language, 'uk');
  assert.ok(origin(r, 'UA') > 0.85);
  assert.ok(p(r, 'ru') < 0.2);
});

test('US residential + RU/UK/EN keyboards + English browser → Ukrainian community, asks English vs Українська', () => {
  const r = run({ languages: ['en-US', 'en'], layouts: ['ru', 'uk', 'en'], timezone: 'America/New_York', ip: { country: 'US', type: 'residential' } });
  assert.equal(r.origin[0].country, 'UA');
  assert.equal(r.ask, true);
  assert.deepEqual(r.options.map((o) => o.tag).sort(), ['en', 'uk']);
  assert.ok(p(r, 'ru') < 0.1, 'Russian is never pushed on a Ukrainian who did not ask for it');
});

test('US residential + RU/UK/EN keyboards, browser unknown → Ukrainian', () => {
  const r = run({ layouts: ['ru', 'uk', 'en'], timezone: 'America/New_York', ip: { country: 'US', type: 'residential' } });
  assert.equal(r.language, 'uk');
});

test('Russian-speaking Kyiv resident with a Russian browser → Ukrainian leads, Russian offered', () => {
  const r = run({ languages: ['ru-RU', 'ru', 'en-US', 'en'], layouts: ['ru', 'uk', 'en'], timezone: 'Europe/Kyiv', ip: { country: 'UA', type: 'residential', org: 'Kyivstar' } });
  assert.equal(r.language, 'uk');
  assert.equal(r.ask, true);
  assert.ok(r.options.some((o) => o.tag === 'ru'));
});

test('Kazakhstan: Russian browser + Kazakh in the list → Russian, Қазақша offered', () => {
  const r = run({ languages: ['ru-RU', 'ru', 'kk', 'en'], timezone: 'Asia/Almaty', ip: { country: 'KZ', type: 'residential' } });
  assert.equal(r.language, 'ru');
  assert.ok(r.options.some((o) => o.tag === 'kk'));
});

test('Russian-speaking Latvian keeps Russian (sensitivity only protects people who did not choose it)', () => {
  const r = run({ languages: ['ru', 'lv', 'en'], timezone: 'Europe/Riga', ip: { country: 'LV', type: 'residential' } });
  assert.equal(r.language, 'ru');
  assert.equal(r.origin[0].country, 'LV');
});

test('Taiwan: Traditional Chinese when available…', () => {
  const r = run({ languages: ['zh-TW', 'zh', 'en-US', 'en'], timezone: 'Asia/Taipei', ip: { country: 'TW', type: 'residential' } });
  assert.equal(r.language, 'zh-Hant');
});

test('…and English rather than Simplified when it is not', () => {
  const r = run({ languages: ['zh-TW', 'zh', 'en-US', 'en'], timezone: 'Asia/Taipei', ip: { country: 'TW', type: 'residential' } }, ['en', 'zh-Hans']);
  assert.equal(r.language, 'en');
});

test('A Ukrainian on a site without Ukrainian gets English, not Russian', () => {
  const r = run({ languages: ['uk-UA', 'uk', 'en'], timezone: 'Europe/Kyiv', ip: { country: 'UA', type: 'residential' } }, ['en', 'ru']);
  assert.equal(r.language, 'en');
});

test('An English-only browser at home in Ukraine is the factory default: ask, Ukrainian first', () => {
  const r = run({ languages: ['en-US', 'en'], timezone: 'Europe/Kyiv', ip: { country: 'UA' } });
  assert.equal(r.ask, true);
  assert.equal(r.options[0].tag, 'uk');
  assert.ok(r.options.some((o) => o.tag === 'en'));
});

test('…while the same list in New York is simply English', () => {
  const r = run({ languages: ['en-US', 'en'], timezone: 'America/New_York', ip: { country: 'US' } });
  assert.equal(r.language, 'en');
  assert.equal(r.ask, false);
});

test('A Ukrainian in Warsaw on a site without Ukrainian gets Polish, never Belarusian', () => {
  const r = run({ languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'], layouts: ['pl', 'uk'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential' } }, ['en', 'pl', 'ru', 'be']);
  assert.equal(r.candidates[0].tag, 'pl');
  assert.ok(!r.options.some((o) => o.tag === 'be' || o.tag === 'ru'));
});

test('A Russian on a site without Russian gets English, not Ukrainian or Belarusian', () => {
  const r = run({ layouts: ['ru'], timezone: 'America/New_York', ip: { country: 'US', type: 'datacenter' } }, ['en', 'uk', 'be']);
  assert.equal(r.language, 'en');
});

test('A Belarusian on the same site gets Russian (it is their everyday language)', () => {
  const r = run({ languages: ['be', 'ru', 'en'], timezone: 'Europe/Minsk', ip: { country: 'BY', type: 'residential' } }, ['en', 'ru']);
  assert.equal(r.language, 'ru');
});

test('Chinese behind a US VPN: the clock gives them away', () => {
  const r = run({ languages: ['zh-CN', 'zh'], timezone: 'Asia/Shanghai', ip: { country: 'US', type: 'datacenter' } });
  assert.equal(r.language, 'zh-Hans');
  assert.equal(r.location[0].country, 'CN');
  assert.ok(r.network.anonymized > 0.9);
});

test('Russian-owned hosting in the Netherlands + Moscow clock → Russian on a VPN', () => {
  const r = run({ languages: ['ru-RU', 'ru', 'en-US', 'en'], timezone: 'Europe/Moscow', ip: { country: 'NL', asn: 210644, org: 'Aeza Group LLC' } });
  assert.equal(r.language, 'ru');
  assert.equal(r.network.type, 'datacenter');
  assert.equal(r.location[0].country, 'RU');
  assert.ok(r.network.mismatch);
  assert.ok(r.reasons.some((x) => /Russian-owned hosting/.test(x.text)));
});

test('Roaming: Ukrainian SIM (IP says Ukraine) but the phone clock is in Warsaw → physically in Poland', () => {
  const r = run({ languages: ['uk-UA', 'uk', 'en'], timezone: 'Europe/Warsaw', ip: { country: 'UA', type: 'mobile', org: 'Kyivstar' } });
  assert.equal(r.language, 'uk');
  assert.equal(r.location[0].country, 'PL');
});

test('iCloud Private Relay keeps the region honest (not treated as VPN)', () => {
  const r = run({ languages: ['de-DE', 'de', 'en'], timezone: 'Europe/Berlin', ip: { country: 'DE', asn: 36183, org: 'Akamai Technologies (iCloud Private Relay)' } });
  assert.equal(r.network.type, 'relay');
  assert.equal(r.language, 'de');
});

test('Tor Browser / resistFingerprinting → do not guess, ask', () => {
  const r = run({ languages: ['en-US', 'en'], timezone: 'UTC', ip: { country: 'DE', type: 'tor' } });
  assert.equal(r.privacy.spoofed, true);
  assert.equal(r.ask, true);
  assert.equal(r.prompt.showAll, true);
});

test('Crawlers get the default language and never a popup', () => {
  const r = run({ languages: ['en-US'], userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }, SITE, { default: 'en' });
  assert.equal(r.bot, true);
  assert.equal(r.ask, false);
  assert.equal(r.language, 'en');
});

test('An explicit choice beats every clue', () => {
  const r = run({ languages: ['uk-UA', 'uk'], timezone: 'Europe/Kyiv', explicit: { lang: 'de', source: 'stored' } });
  assert.equal(r.language, 'de');
  assert.equal(r.ask, false);
  assert.equal(r.source, 'stored');
});

test('Brazilian in Lisbon keeps Brazilian Portuguese', () => {
  const r = run({ languages: ['pt-BR', 'pt', 'en'], timezone: 'Europe/Lisbon', ip: { country: 'PT', type: 'residential' } });
  assert.equal(r.language, 'pt-BR');
});

test('Mexican Spanish lands on the Spanish build even if it is es-ES', () => {
  const r = run({ languages: ['es-MX', 'es', 'en'], timezone: 'America/Mexico_City', ip: { country: 'MX' } }, ['en', 'es-ES']);
  assert.equal(r.language, 'es-ES');
});

test('Iranian behind a Dutch VPN', () => {
  const r = run({ languages: ['fa-IR', 'fa', 'en-US', 'en'], timezone: 'Asia/Tehran', ip: { country: 'NL', type: 'datacenter' } });
  assert.equal(r.language, 'fa');
  assert.equal(r.prompt, null);
});

test('Typed Ukrainian letters alone flip an English page', () => {
  const r = run({ languages: ['en-US', 'en'], layouts: [{ keys: ['uk'], source: 'typed', strength: 1 }], timezone: 'Europe/Kyiv' });
  assert.equal(r.origin[0].country, 'UA');
  assert.ok(p(r, 'uk') > 0.3);
});

test('Plain American stays American', () => {
  const r = run({ languages: ['en-US'], timezone: 'America/Chicago', ip: { country: 'US', type: 'residential' }, browser: { safari: true } });
  assert.equal(r.language, 'en');
  assert.equal(r.ask, false);
});

test('Every verdict explains itself', () => {
  const r = run({ languages: ['pl-PL', 'pl', 'uk', 'en'], layouts: ['pl', 'uk', 'en'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential' } });
  assert.ok(r.reasons.length >= 3);
  assert.ok(r.reasons.some((x) => x.kind === 'kbd' && x.favors === 'UA'));
});

test('Fast enough to run on every page view', () => {
  run({ languages: ['en'] });
  const t = Date.now();
  for (let i = 0; i < 20; i++) run({ languages: ['uk', 'ru', 'en'], timezone: 'Europe/Kyiv', ip: { country: 'UA' } });
  assert.ok((Date.now() - t) / 20 < 60);
});
