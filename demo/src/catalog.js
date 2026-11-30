import { endonym, englishName, parseTag, COUNTRY_CODES, countryName, allZones } from './engine.js';

export const LANGUAGE_TAGS = [
  'en-US', 'en-GB', 'en', 'uk-UA', 'uk', 'ru-RU', 'ru', 'ru-UA', 'ru-KZ', 'be-BY', 'pl-PL', 'pl', 'cs', 'sk', 'de-DE', 'de-AT', 'de-CH',
  'fr-FR', 'fr-CA', 'fr-BE', 'es-ES', 'es-419', 'es-MX', 'pt-BR', 'pt-PT', 'it', 'nl', 'sv', 'nb', 'da', 'fi', 'et', 'lv', 'lt', 'hu',
  'ro', 'ro-MD', 'bg', 'sr', 'sr-Latn', 'hr', 'bs', 'sl', 'mk', 'sq', 'el', 'tr', 'az', 'ka', 'hy', 'kk', 'uz', 'ky', 'tg', 'tk', 'tt', 'he',
  'ar', 'fa', 'ur', 'hi', 'bn', 'ta', 'th', 'vi', 'id', 'ms', 'fil', 'zh-CN', 'zh-TW', 'zh-HK', 'ja', 'ko', 'mn', 'sw', 'am', 'af', 'ca', 'eu',
];

export function tagLabel(tag) {
  const p = parseTag(tag);
  return p ? endonym(p.tag, p.key) : tag;
}
export function tagKey(tag) {
  const p = parseTag(tag);
  return p ? p.key : tag;
}
export function tagEnglish(tag) {
  const p = parseTag(tag);
  return p ? englishName(p.tag, p.key) : tag;
}

export const SITE_LANGS = ['en', 'uk', 'ru', 'pl', 'de', 'fr', 'es', 'it', 'pt-BR', 'pt-PT', 'tr', 'kk', 'be', 'lv', 'lt', 'ka', 'he', 'ar', 'fa', 'hi', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'vi', 'id'];
export const DEFAULT_SITE = ['en', 'uk', 'ru', 'pl', 'de', 'fr', 'es', 'pt-BR', 'pt-PT', 'tr', 'kk', 'be', 'lv', 'fa', 'zh-Hans', 'zh-Hant', 'ja', 'ar', 'hi'];

// One distinctive letter per layout: the key only that keyboard has.
export const KEYCAPS = [
  ['uk', 'Ї'], ['ru', 'Ы'], ['be', 'Ў'], ['kk', 'Ә'], ['pl', 'Ą'], ['cs', 'Ř'], ['sk', 'Ľ'], ['de', 'ß'], ['fr', 'Œ'], ['es', 'Ñ'],
  ['pt', 'Ç'], ['it', 'È'], ['tr', 'Ş'], ['az', 'Ə'], ['hu', 'Ő'], ['ro', 'Ș'], ['lt', 'Ė'], ['lv', 'Ā'], ['et', 'Õ'], ['sv', 'Å'],
  ['nb', 'Ø'], ['da', 'Æ'], ['el', 'Λ'], ['he', 'א'], ['ar', 'ع'], ['fa', 'پ'], ['ka', 'ქ'], ['hy', 'Ա'], ['hi', 'अ'], ['th', 'ท'],
  ['ko', '한'], ['ja', 'あ'], ['zh-Hans', '汉'], ['zh-Hant', 'ㄅ'], ['vi', 'Ư'],
].map(([key, cap]) => ({ key, cap, name: endonym(key, key), english: englishName(key, key) }));

export const ORGS = [
  { id: 'none', label: 'No network name' },
  { id: 'kyivstar', label: 'Kyivstar · Ukrainian mobile', org: 'Kyivstar PJSC', asn: 15895 },
  { id: 'orange-pl', label: 'Orange Polska · home broadband', org: 'Orange Polska S.A.', asn: 5617 },
  { id: 'telekom', label: 'Deutsche Telekom · home broadband', org: 'Deutsche Telekom AG', asn: 3320 },
  { id: 'comcast', label: 'Comcast · US home broadband', org: 'Comcast Cable Communications', asn: 7922 },
  { id: 'rostelecom', label: 'Rostelecom · Russian ISP', org: 'Rostelecom', asn: 12389 },
  { id: 'kaztel', label: 'Kazakhtelecom · ISP', org: 'JSC Kazakhtelecom', asn: 9198 },
  { id: 'm247', label: 'M247 · where VPNs live', org: 'M247 Europe SRL', asn: 9009 },
  { id: 'aeza', label: 'Aeza Group · Russian-owned host', org: 'Aeza Group LLC', asn: 210644 },
  { id: 'hetzner', label: 'Hetzner · cloud', org: 'Hetzner Online GmbH', asn: 24940 },
  { id: 'aws', label: 'Amazon AWS · cloud', org: 'Amazon.com, Inc.', asn: 16509 },
  { id: 'mullvad', label: 'Mullvad · VPN operator', org: '31173 Services AB', asn: 39351 },
  { id: 'relay', label: 'iCloud Private Relay', org: 'Akamai Technologies (iCloud Private Relay)', asn: 36183 },
  { id: 'warp', label: 'Cloudflare WARP', org: 'Cloudflare, Inc.', asn: 13335 },
  { id: 'starlink', label: 'Starlink · satellite', org: 'SpaceX Starlink', asn: 14593 },
  { id: 'alibaba', label: 'Alibaba Cloud', org: 'Alibaba Cloud LLC', asn: 45102 },
];

export const NET_TYPES = [
  ['auto', 'Auto'], ['residential', 'Home'], ['mobile', 'Mobile'], ['datacenter', 'Datacenter'], ['vpn', 'VPN'], ['tor', 'Tor'], ['relay', 'Relay'], ['satellite', 'Satellite'],
];

export const BROWSERS = [
  ['chrome', 'Chrome / Edge'], ['firefox', 'Firefox'], ['safari', 'Safari · iOS'], ['brave', 'Brave'], ['tor', 'Tor Browser'],
];

export const APPS = [
  ['yandex', 'Yandex Browser', ' YaBrowser/25.2.0.0'],
  ['telegram', 'Telegram in-app', ' Telegram-Android/11.4.2'],
  ['wechat', 'WeChat in-app', ' MicroMessenger/8.0.50'],
  ['coccoc', 'Cốc Cốc', ' coc_coc_browser/120.0'],
];

export const REFERRERS = ['', 'www.google.com.ua', 'www.google.pl', 'yandex.ru', 'www.google.de', 'search.naver.com', 'www.baidu.com', 'www.google.com.br', 't.me'];

export const AUDIENCES = [
  ['global', 'Global internet', 'global'],
  ['ua', 'Ukrainian product', { UA: 6, PL: 2, '*': 1 }],
  ['pl', 'Polish shop', { PL: 8, UA: 3, '*': 1 }],
  ['rus', 'Russian-speaking media', { RU: 4, KZ: 3, BY: 3, UA: 2, '*': 1 }],
  ['us', 'US SaaS', { US: 4, '*': 1 }],
];

export const COUNTRIES_SORTED = COUNTRY_CODES.map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
export const ZONES = ['UTC', ...allZones().sort()];

export function flag(cc) {
  if (!cc || cc === '*' || cc.length !== 2) return '🧳';
  return String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

// One-click picks for the levers people reach for most in this lab.
export const QUICK_LANGS = ['en', 'uk', 'ru', 'pl', 'de', 'kk', 'be', 'tr', 'zh-CN', 'es'];
export const CLOCK_PICKS = [
  ['Europe/Kyiv', 'Kyiv'],
  ['Europe/Moscow', 'Moscow'],
  ['Europe/Warsaw', 'Warsaw'],
  ['America/New_York', 'New York'],
  ['UTC', 'UTC'],
];
export const IP_PICKS = ['UA', 'RU', 'PL', 'US', 'DE', 'NL'];
export const SITE_SETS = [
  ['default', 'Lab default', DEFAULT_SITE],
  ['all', 'All 26', SITE_LANGS],
  ['enuk', 'EN + UK', ['en', 'uk']],
  ['en', 'English only', ['en']],
];
