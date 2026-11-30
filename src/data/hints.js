// Soft cultural fingerprints: regional browsers, in-app webviews, referrers, bots, and the
// language pairs that are politically loaded for a community.

// P(user agent matches | community). Anything not listed falls back to `base`.
export const APP_HINTS = [
  { id: 'yandex', label: 'Yandex Browser / Yandex app', re: /\b(YaBrowser|YaApp_|YaSearchBrowser|YandexSearch)\b/,
    weights: { RU: 0.12, BY: 0.1, KZ: 0.1, UZ: 0.05, KG: 0.06, TJ: 0.04, TM: 0.04, AM: 0.03, AZ: 0.03, MD: 0.02, GE: 0.01, UA: 0.006 }, base: 0.0004 },
  { id: 'coccoc', label: 'Cốc Cốc browser', re: /coc_coc_browser/i, weights: { VN: 0.25 }, base: 0.0001 },
  { id: 'whale', label: 'Naver Whale', re: /\bWhale\/\d/, weights: { KR: 0.08 }, base: 0.0001 },
  { id: 'naver', label: 'Naver app', re: /NAVER\(inapp/, weights: { KR: 0.05 }, base: 0.0001 },
  { id: 'kakao', label: 'KakaoTalk in-app', re: /KAKAOTALK/, weights: { KR: 0.1 }, base: 0.0001 },
  { id: 'wechat', label: 'WeChat in-app', re: /MicroMessenger/, weights: { CN: 0.15, HK: 0.03, MO: 0.05, TW: 0.01, MY: 0.02, SG: 0.02 }, base: 0.0005 },
  { id: 'cnbrowser', label: 'Chinese browser (QQ / UC / Quark / 360 / Baidu)', re: /\b(QQBrowser|MQQBrowser|Quark|360SE|360EE|baiduboxapp|BIDUBrowser|SogouMobileBrowser|MetaSr)\b/,
    weights: { CN: 0.12, HK: 0.02, TW: 0.01 }, base: 0.0005 },
  { id: 'ucbrowser', label: 'UC Browser', re: /\bUCBrowser\b/, weights: { IN: 0.03, ID: 0.05, PK: 0.02, BD: 0.03, CN: 0.02, VN: 0.01 }, base: 0.001 },
  { id: 'line', label: 'LINE in-app', re: /\bLine\/\d/, weights: { JP: 0.05, TH: 0.1, TW: 0.08, ID: 0.01 }, base: 0.0005 },
  { id: 'zalo', label: 'Zalo in-app', re: /\bZalo\b/i, weights: { VN: 0.08 }, base: 0.0001 },
  { id: 'vk', label: 'VK / OK / Mail.ru apps', re: /\b(VKAndroidApp|VKClient|com\.vkontakte|OKApp|MailRuSputnik)\b/i,
    weights: { RU: 0.04, BY: 0.04, KZ: 0.03, KG: 0.02, UZ: 0.02, UA: 0.002 }, base: 0.0002 },
  { id: 'telegram', label: 'Telegram in-app browser', re: /Telegram-Android|TelegramBot|\bTelegram\b/,
    weights: { UA: 0.05, RU: 0.05, BY: 0.05, KZ: 0.04, UZ: 0.08, KG: 0.04, TJ: 0.04, IR: 0.03, ID: 0.01, IN: 0.01, ET: 0.02 }, base: 0.004 },
];

// Referrer hosts that only one sphere really uses.
export const REFERRER_HINTS = [
  { id: 'ru-sphere', re: /(^|\.)(yandex\.[a-z.]+|ya\.ru|vk\.com|vk\.ru|ok\.ru|mail\.ru|dzen\.ru|rutube\.ru|avito\.ru|ozon\.ru|wildberries\.ru)$/,
    weights: { RU: 0.15, BY: 0.12, KZ: 0.1, KG: 0.08, UZ: 0.06, TJ: 0.06, AM: 0.04, AZ: 0.03, MD: 0.03, UA: 0.01 }, base: 0.0006 },
  { id: 'cn-sphere', re: /(^|\.)(baidu\.com|weibo\.com|zhihu\.com|bilibili\.com|qq\.com|douyin\.com|xiaohongshu\.com|sogou\.com)$/,
    weights: { CN: 0.2, HK: 0.03, TW: 0.02, MO: 0.05 }, base: 0.0005 },
  { id: 'kr-sphere', re: /(^|\.)(naver\.com|daum\.net|kakao\.com)$/, weights: { KR: 0.2 }, base: 0.0002 },
  { id: 'jp-sphere', re: /(^|\.)(yahoo\.co\.jp|5ch\.net|nicovideo\.jp)$/, weights: { JP: 0.15 }, base: 0.0002 },
  { id: 'cz-sphere', re: /(^|\.)(seznam\.cz)$/, weights: { CZ: 0.15, SK: 0.03 }, base: 0.0002 },
];

// Country-code TLDs that differ from the ISO code.
export const TLD_FIXUPS = { uk: 'GB', su: 'RU', eu: null, io: null, co: null, ai: null, me: null, tv: null, fm: null, gg: null, ac: null };

export const CRAWLER_RE = /bot\b|crawl|spider|slurp|facebookexternalhit|facebookcatalog|embedly|quora link preview|outbrain|pinterest|vkshare|w3c_validator|whatsapp|telegrambot|discordbot|slackbot|twitterbot|linkedinbot|applebot|bingbot|googlebot|google-inspectiontool|adsbot|mediapartners|yandex(bot|images|metrika)|baiduspider|duckduckbot|petalbot|gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic|perplexitybot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|headlesschrome|lighthouse|pagespeed|prerender|phantomjs|puppeteer|playwright/i;

// Language pairs that carry weight. A community member *can* read the language, but auto-showing
// it reads as an assumption about who they are. Multipliers for a language the user did NOT put
// first in the browser (`other`) and one they did (`first`).
export const SENSITIVE = {
  UA: { ru: { other: 0.22, first: 0.5 } },
  GE: { ru: { other: 0.35, first: 0.85 } },
  LV: { ru: { other: 0.4, first: 1 } },
  LT: { ru: { other: 0.35, first: 1 }, pl: { other: 0.8, first: 1 } },
  EE: { ru: { other: 0.4, first: 1 } },
  MD: { ru: { other: 0.75, first: 1 } },
  PL: { ru: { other: 0.6, first: 1 }, de: { other: 0.9, first: 1 } },
  FI: { ru: { other: 0.6, first: 1 } },
  TW: { 'zh-Hans': { other: 0.3, first: 1 } },
  HK: { 'zh-Hans': { other: 0.45, first: 1 } },
  MO: { 'zh-Hans': { other: 0.6, first: 1 } },
  XK: { sr: { other: 0.2, first: 1 } },
  HR: { sr: { other: 0.5, first: 1 } },
  CY: { tr: { other: 0.3, first: 1 } },
  AM: { az: { other: 0.1, first: 1 }, tr: { other: 0.3, first: 1 } },
  AZ: { hy: { other: 0.1, first: 1 } },
  PK: { hi: { other: 0.4, first: 1 } },
  KR: { ja: { other: 0.7, first: 1 } },
  IE: { },
};
