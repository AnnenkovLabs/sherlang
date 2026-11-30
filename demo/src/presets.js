// Case files. Each one is a real kind of person the internet is full of.
// group: where it sits in the picker · focus: the evidence worth opening first · tip: one lever to pull.
const base = { languages: [], layouts: [], timezone: '', ip: { country: '', type: 'auto', org: 'none' }, browser: 'chrome', apps: [], referrer: '', bot: false };

export const GROUPS = [
  ['abroad', 'Living abroad'],
  ['vpn', 'Behind a VPN'],
  ['bilingual', 'Two languages at home'],
  ['odd', 'Odd networks and bots'],
];

export const PRESETS = [
  // Living abroad
  { id: 'ua-warsaw', group: 'abroad', title: 'Ukrainian in Warsaw', note: 'Polish IP, Polish-first browser, Ukrainian keyboard', tip: 'drop Polish from the browser languages', focus: ['lang', 'kbd'],
    state: { languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'], layouts: ['pl', 'uk'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential', org: 'orange-pl' } } },
  { id: 'ua-chicago', group: 'abroad', title: 'Ukrainian at home in Chicago', note: 'Residential US IP, English browser, RU + UK + EN layouts', tip: 'add Українська to the browser languages', focus: ['kbd', 'ip'],
    state: { languages: ['en-US', 'en'], layouts: ['ru', 'uk'], timezone: 'America/Chicago', ip: { country: 'US', type: 'residential', org: 'comcast' } } },
  { id: 'vilnius', group: 'abroad', title: 'Belarusian in Vilnius', note: 'Russian everything, Lithuanian IP', tip: 'add the Belarusian layout, the Ў key', focus: ['lang', 'ip'],
    state: { languages: ['ru', 'en'], layouts: ['ru'], timezone: 'Europe/Vilnius', ip: { country: 'LT', type: 'residential' } } },
  { id: 'lisbon', group: 'abroad', title: 'Brazilian in Lisbon', note: 'pt-BR in a Portuguese flat', tip: 'swap pt-BR for pt-PT in the browser list', focus: ['lang', 'ip'],
    state: { languages: ['pt-BR', 'pt', 'en'], layouts: ['pt'], timezone: 'Europe/Lisbon', ip: { country: 'PT', type: 'residential' } } },
  { id: 'berlin', group: 'abroad', title: 'Turkish-German in Berlin', note: 'German first, Turkish second', tip: 'move Türkçe to the top of the browser list', focus: ['lang', 'kbd'],
    state: { languages: ['de-DE', 'de', 'tr', 'en'], layouts: ['de', 'tr'], timezone: 'Europe/Berlin', ip: { country: 'DE', type: 'residential', org: 'telekom' } } },
  { id: 'dubai', group: 'abroad', title: 'Indian in Dubai', note: 'English-first, Hindi further down', tip: 'add the Hindi layout, the अ key', focus: ['lang', 'ip'],
    state: { languages: ['en-IN', 'en', 'hi'], layouts: [], timezone: 'Asia/Dubai', ip: { country: 'AE', type: 'residential' } } },

  // Behind a VPN
  { id: 'ru-us-vpn', group: 'vpn', title: 'Russian on a US VPN', note: 'Datacenter IP, clock set to New York, RU + EN layouts', tip: 'press Ї to add a Ukrainian layout', focus: ['kbd', 'ip'],
    state: { languages: [], layouts: ['ru'], timezone: 'America/New_York', ip: { country: 'US', type: 'datacenter', org: 'm247' } } },
  { id: 'ua-us-vpn', group: 'vpn', title: 'Ukrainian on a US VPN', note: 'Same VPN, same clock, plus a Ukrainian layout', tip: 'set the connection to Home: the verdict holds', focus: ['kbd', 'ip'],
    state: { languages: [], layouts: ['ru', 'uk'], timezone: 'America/New_York', ip: { country: 'US', type: 'datacenter', org: 'm247' } } },
  { id: 'aeza', group: 'vpn', title: 'Moscow behind Aeza', note: 'Dutch datacenter owned by a Russian host, Moscow clock', tip: 'set the clock to Amsterdam: the Russian-owned host still gives it away', focus: ['ip', 'clock'],
    state: { languages: ['ru-RU', 'ru', 'en-US', 'en'], layouts: ['ru'], timezone: 'Europe/Moscow', ip: { country: 'NL', type: 'auto', org: 'aeza' } } },
  { id: 'shanghai', group: 'vpn', title: 'Shanghai behind a VPN', note: 'US datacenter, Chinese clock', tip: 'swap zh-CN for zh-TW in the browser list', focus: ['ip', 'clock'],
    state: { languages: ['zh-CN'], layouts: ['zh-Hans'], timezone: 'Asia/Shanghai', ip: { country: 'US', type: 'datacenter', org: 'aws' } } },
  { id: 'tehran', group: 'vpn', title: 'Tehran behind a VPN', note: 'Dutch datacenter, Persian browser', tip: 'clear the browser languages: the Persian keyboard alone still says fa', focus: ['ip', 'lang'],
    state: { languages: ['fa-IR', 'fa', 'en-US', 'en'], layouts: ['fa'], timezone: 'Asia/Tehran', ip: { country: 'NL', type: 'datacenter', org: 'hetzner' } } },
  { id: 'relay', group: 'vpn', title: 'iCloud Private Relay', note: 'Relay keeps the region, it is not a VPN', tip: 'switch the network to Mullvad and watch the VPN odds', focus: ['ip', 'browser'],
    state: { languages: ['de-DE'], layouts: ['de'], timezone: 'Europe/Berlin', ip: { country: 'DE', type: 'auto', org: 'relay' }, browser: 'safari' } },
  { id: 'tor', group: 'vpn', title: 'Tor Browser', note: 'Everything is spoofed on purpose', tip: 'open What they see: privacy mode offers the full list', focus: ['browser', 'ip'],
    state: { languages: ['en-US', 'en'], layouts: [], timezone: 'UTC', ip: { country: 'DE', type: 'tor' }, browser: 'tor' } },

  // Two languages at home
  { id: 'ru-kyiv', group: 'bilingual', title: 'Russian-speaking Kyivan', note: 'Russian browser, Ukrainian keyboard, Kyivstar', tip: 'remove the Ukrainian layout', focus: ['lang', 'kbd'],
    state: { languages: ['ru-RU', 'ru', 'en-US', 'en'], layouts: ['ru', 'uk'], timezone: 'Europe/Kyiv', ip: { country: 'UA', type: 'mobile', org: 'kyivstar' } } },
  { id: 'almaty', group: 'bilingual', title: 'Almaty', note: 'Russian browser, Kazakh further down the list', tip: 'untick Қазақша under Your site', focus: ['lang', 'kbd'],
    state: { languages: ['ru-RU', 'ru', 'kk', 'en'], layouts: ['ru', 'kk'], timezone: 'Asia/Almaty', ip: { country: 'KZ', type: 'residential', org: 'kaztel' } } },
  { id: 'riga', group: 'bilingual', title: 'Russian-speaking Rigan', note: 'Russian first, Latvian second', tip: 'move Latviešu to the top of the browser list', focus: ['lang', 'kbd'],
    state: { languages: ['ru', 'lv', 'en'], layouts: ['ru'], timezone: 'Europe/Riga', ip: { country: 'LV', type: 'residential' } } },
  { id: 'taipei', group: 'bilingual', title: 'Taipei', note: 'Traditional script, Zhuyin keyboard', tip: 'swap zh-TW for zh-CN in the browser list', focus: ['lang', 'kbd'],
    state: { languages: ['zh-TW', 'en-US', 'en'], layouts: ['zh-Hant'], timezone: 'Asia/Taipei', ip: { country: 'TW', type: 'residential' } } },

  // Odd networks and bots
  { id: 'roaming', group: 'odd', title: 'Roaming SIM', note: 'Ukrainian SIM in Poland: IP says Ukraine, the clock says Warsaw', tip: 'set the clock to Kyiv and watch Now in move home', focus: ['clock', 'ip'],
    state: { languages: ['uk-UA', 'uk', 'en'], layouts: ['uk', 'ru'], timezone: 'Europe/Warsaw', ip: { country: 'UA', type: 'mobile', org: 'kyivstar' } } },
  { id: 'starlink', group: 'odd', title: 'Starlink near the front', note: 'Satellite gateway in Poland, clock in Kyiv', tip: 'set the clock to Warsaw', focus: ['ip', 'clock'],
    state: { languages: ['uk-UA', 'uk', 'en'], layouts: ['uk'], timezone: 'Europe/Kyiv', ip: { country: 'PL', type: 'auto', org: 'starlink' } } },
  { id: 'bot', group: 'odd', title: 'Googlebot', note: 'Crawlers get the default, never a popup', tip: 'switch Crawler off under Browser and apps', focus: ['browser'],
    state: { languages: ['en-US'], layouts: [], timezone: 'America/Los_Angeles', ip: { country: 'US', type: 'datacenter', org: 'aws' }, bot: true } },
];

// Two starting points that are not people from the street.
export const BLANK_CASE = { id: 'blank', title: 'Blank traveller', note: 'No clues at all, so the verdict is pure prior', focus: ['lang', 'kbd', 'clock', 'ip'], tip: 'add clues one at a time and watch the prior give way' };
export const DEVICE_CASE = { id: 'device', title: 'Your own device', note: 'Copied from this browser, every clue is editable', focus: ['lang', 'kbd', 'ip'], tip: 'switch the IP to a datacenter and see what a VPN does to you' };

export function presetState(p) {
  const s = p.state || {};
  return { ...base, ...s, ip: { ...base.ip, ...(s.ip || {}) }, apps: s.apps || [], browser: s.browser || 'chrome', bot: Boolean(s.bot) };
}

export const EMPTY = base;
