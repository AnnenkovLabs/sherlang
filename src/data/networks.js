// Offline network intelligence: which ASNs are clouds, VPN farms, privacy relays or satellites —
// so datacenter detection works even when every third-party detector is rate-limited.
// ASNs are the well-known ones; names are matched as a second line of defence.

// Hosting / cloud / colocation — the IP country here says where the SERVER is, not the human.
export const HOSTING_ASNS = new Set([
  16509, 14618, 8987, // Amazon / AWS
  15169, 396982, 19527, 36040, // Google, Google Cloud
  8075, 8068, 8069, // Microsoft / Azure
  14061, // DigitalOcean
  16276, 35540, // OVHcloud
  24940, 213230, // Hetzner
  63949, // Linode / Akamai Cloud
  20473, // Vultr (Choopa)
  51167, 40021, // Contabo
  60781, 16265, 28753, 30633, 59253, 7203, 38731, // Leaseweb
  9009, // M247 (huge VPN host)
  60068, 212238, // Datacamp / CDN77 (VPN-heavy)
  8560, // IONOS
  12876, // Scaleway
  31898, // Oracle Cloud
  45102, 37963, // Alibaba Cloud
  132203, 45090, // Tencent Cloud
  136907, 55990, // Huawei Cloud
  199524, 202422, // G-Core
  47583, // Hostinger
  53667, // FranTech / BuyVM
  40676, // Psychz
  8100, // QuadraNet
  36352, // ColoCrossing
  54290, // Hostwinds
  21859, // Zenlayer
  62240, // Clouvider
  3258, // xTom
  46606, // Unified Layer
  26496, // GoDaddy
  19318, // Interserver
  22612, // Namecheap
  7979, // Servers.com
  23470, // ReliableSite
  29802, // Hivelocity
  32244, // Liquid Web
  49981, // WorldStream
  43350, // NForce
  51852, // Private Layer
  202425, // IP Volume
  6939, // Hurricane Electric (tunnels)
  20940, 16625, 21342, // Akamai
  9370, // Sakura Internet
  9123, // Timeweb (RU-owned)
  49505, 50340, // Selectel (RU-owned)
  210644, // Aeza Group (RU-owned, EU servers)
  44477, // Stark Industries / PQ Hosting
  48282, // VDSina
  198610, // Beget
  197695, // REG.RU
  57043, // HOSTKEY
  13238, // Yandex (incl. Yandex Cloud)
]);

// Commercial VPN operators' own networks.
export const VPN_ASNS = new Set([
  39351, // 31173 Services AB — Mullvad
  136787, // TEFINCOM — NordVPN
  147049, // PacketHub — NordVPN
]);

// Relays keep you near home: iCloud Private Relay, Cloudflare WARP, corporate secure gateways.
export const RELAY_ASNS = new Set([
  36183, // Akamai — iCloud Private Relay egress
  13335, // Cloudflare — WARP / Private Relay partner
  54113, // Fastly — iCloud Private Relay partner
  22616, 62044, 53813, // Zscaler
]);

export const SATELLITE_ASNS = new Set([
  14593, // SpaceX Starlink
  27277, // Viasat
  6621, // HughesNet
]);

// Search engines, link-preview bots and monitors.
export const CRAWLER_ASNS = new Set([
  62041, 59930, 211157, // Telegram link previews
  32934, // Meta crawlers
]);

export const NAME_PATTERNS = {
  vpn: /\b(nord ?vpn|tefincom|packethub|express ?vpn|surfshark|proton ?(ag|vpn)|mullvad|31173 services|private internet access|cyberghost|ipvanish|hide\.?me|windscribe|torguard|purevpn|hotspot shield|pango|kape|vyprvpn|golden frog|zenmate|tunnelbear|astrill|ivpn|airvpn|perfect privacy|hidemyass|veepn|urban vpn|betternet|psiphon|lantern|amnezia|vpn)\b/i,
  relay: /\b(icloud private relay|private relay|cloudflare warp|zscaler|netskope|cisco umbrella|opendns|forcepoint|prisma access|iboss|menlo security|cato networks)\b/i,
  satellite: /\b(starlink|space exploration technologies|spacex|viasat|hughes ?net|oneweb|eutelsat)\b/i,
  hosting: /\b(amazon|aws|google cloud|google llc|microsoft|azure|digitalocean|digital ocean|ovh|hetzner|linode|akamai|vultr|choopa|contabo|leaseweb|m247|datacamp|cdn77|ionos|1&1|scaleway|online s\.?a\.?s|oracle|alibaba|aliyun|tencent|huawei cloud|g-?core|hostinger|frantech|buyvm|psychz|quadranet|colocrossing|hostwinds|zenlayer|clouvider|xtom|unified layer|godaddy|interserver|namecheap|servers\.com|reliablesite|hivelocity|liquid ?web|worldstream|nforce|private layer|ip volume|hurricane electric|sakura internet|timeweb|selectel|aeza|stark industries|pq hosting|vdsina|beget|reg\.ru|hostkey|firstvds|firstbyte|ruvds|justhost|fornex|smartape|veesp|serverius|hosting|hoster|datacenter|data center|dedicated|colocation|vps|vds|cloud|server)\b/i,
  mobile: /\b(mobile|cellular|wireless|lte|5g|kyivstar|lifecell|vodafone ukraine|megafon|beeline|mts|tele2|t2 mobile|t-mobile|verizon wireless|at&t mobility|jio|airtel|telkomsel|indosat|turkcell|vodafone|orange|play|plus gsm)\b/i,
};

// When a VPN runs on hosts whose clientele is overwhelmingly one community, that is a (weak) clue.
export const HOST_COMMUNITIES = [
  {
    id: 'ru-hosting',
    label: 'Russian-owned hosting popular with RU-speaking VPN sellers',
    asns: [9123, 49505, 50340, 210644, 44477, 48282, 198610, 197695, 57043, 13238],
    pattern: /\b(aeza|timeweb|selectel|vdsina|beget|reg\.ru|hostkey|firstvds|firstbyte|ruvds|justhost|stark industries|pq hosting|fornex|smartape|veesp|yandex|vk cloud|mail\.ru|sbercloud|cloud\.ru)\b/i,
    // P(hint | community). Ukrainians avoid these hosts, Russians, Belarusians & Central Asians don't.
    weights: { RU: 0.3, BY: 0.25, KZ: 0.2, KG: 0.2, UZ: 0.15, TJ: 0.15, TM: 0.15, AM: 0.12, AZ: 0.1, MD: 0.08, UA: 0.03, GE: 0.04 },
    base: 0.012,
  },
  {
    id: 'cn-cloud',
    label: 'Chinese cloud (Alibaba / Tencent / Huawei)',
    asns: [45102, 37963, 132203, 45090, 136907, 55990],
    pattern: /\b(alibaba|aliyun|tencent|huawei cloud)\b/i,
    weights: { CN: 0.3, HK: 0.12, MO: 0.12, TW: 0.05, SG: 0.06, MY: 0.04 },
    base: 0.01,
  },
];

// Where commercial VPN exits are (share of VPN sessions). Roughly uninformative on purpose.
export const VPN_EXITS = {
  US: 0.26, NL: 0.11, DE: 0.11, GB: 0.07, FI: 0.04, SE: 0.04, FR: 0.04, CH: 0.03, SG: 0.03, JP: 0.03,
  CA: 0.03, HK: 0.03, PL: 0.02, LV: 0.015, EE: 0.015, TR: 0.015, ES: 0.015, LT: 0.01, KZ: 0.01, AE: 0.01,
  IT: 0.01, AT: 0.01, CZ: 0.01, RO: 0.01, BG: 0.01, MD: 0.01, RU: 0.01, AU: 0.01, BR: 0.01, IN: 0.01,
  KR: 0.01, TW: 0.01, UA: 0.005, IL: 0.005, ZA: 0.005, MX: 0.005, AR: 0.005, NO: 0.005, DK: 0.005,
  BE: 0.005, IE: 0.005, PT: 0.005, RS: 0.005, HU: 0.005, GR: 0.004, IS: 0.004, LU: 0.004, IR: 0.002,
};
export const VPN_EXIT_FLOOR = 0.0015;

// Censorship-driven VPN users almost never exit inside their own country.
export const SAME_COUNTRY_EXIT = { default: 0.15, RU: 0.03, BY: 0.04, CN: 0.02, IR: 0.02, TM: 0.02, MM: 0.03, AE: 0.05, TR: 0.06, SA: 0.06, QA: 0.06, PK: 0.08, CU: 0.03, VE: 0.06 };

// Starlink points of presence: IP country is often the gateway, not the dish.
export const STARLINK_POPS = ['US', 'PL', 'DE', 'GB', 'FR', 'NL', 'IT', 'ES', 'UA', 'JP', 'AU', 'BR', 'CL', 'MX', 'CA', 'NG', 'KE', 'PH'];
