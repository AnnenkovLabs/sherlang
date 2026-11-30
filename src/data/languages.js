// Language atlas: endonyms, scripts and how people actually fall back between languages.
//
// Row format: code | English name | endonym | script | outsider | fallbacks
//   outsider  — share of NON-community users who still list this language in their browser.
//               This is the "rarity" signal: almost nobody adds Ukrainian or Hungarian unless it is
//               theirs, while Spanish, French and German get added by learners everywhere.
//   fallbacks — languages this community reads comfortably, with a 0..1 comfort score
//               (Slovaks read Czech nearly perfectly, Norwegians read Danish, Basques all read Spanish).
// English is handled per country (see countries.js) because its role differs everywhere.

const RAW = `
en|English|English|Latn|0|
uk|Ukrainian|Українська|Cyrl|.0008|ru:.55,pl:.25,be:.25
ru|Russian|Русский|Cyrl|.006|be:.25,bg:.2,uk:.12
be|Belarusian|Беларуская|Cyrl|.0003|ru:.92,uk:.45,pl:.3
pl|Polish|Polski|Latn|.0015|cs:.3,sk:.35,uk:.2
cs|Czech|Čeština|Latn|.0012|sk:.85,pl:.3
sk|Slovak|Slovenčina|Latn|.0008|cs:.92,pl:.35
sl|Slovenian|Slovenščina|Latn|.0004|hr:.6,bs:.55,sr:.5
hr|Croatian|Hrvatski|Latn|.0006|bs:.95,sr:.85,cnr:.9,sl:.5
bs|Bosnian|Bosanski|Latn|.0003|hr:.95,sr:.92,cnr:.95
sr|Serbian|Српски|Cyrl|.0006|bs:.92,cnr:.95,hr:.85,mk:.45
cnr|Montenegrin|Crnogorski|Latn|.0001|sr:.95,bs:.95,hr:.9
mk|Macedonian|Македонски|Cyrl|.0002|bg:.7,sr:.55
bg|Bulgarian|Български|Cyrl|.0005|mk:.7,ru:.45
ro|Romanian|Română|Latn|.002|it:.3,es:.25,fr:.25
hu|Hungarian|Magyar|Latn|.0006|
sq|Albanian|Shqip|Latn|.0003|it:.25
el|Greek|Ελληνικά|Grek|.001|
tr|Turkish|Türkçe|Latn|.002|az:.65
az|Azerbaijani|Azərbaycan|Latn|.0003|tr:.75,ru:.45
lt|Lithuanian|Lietuvių|Latn|.0003|
lv|Latvian|Latviešu|Latn|.0003|
et|Estonian|Eesti|Latn|.0003|fi:.35
fi|Finnish|Suomi|Latn|.0008|sv:.4,et:.3
sv|Swedish|Svenska|Latn|.0015|nb:.75,da:.6,nn:.65
nb|Norwegian Bokmål|Norsk bokmål|Latn|.0008|nn:.95,da:.8,sv:.75
nn|Norwegian Nynorsk|Norsk nynorsk|Latn|.0001|nb:.95,da:.7,sv:.7
da|Danish|Dansk|Latn|.0008|nb:.8,nn:.7,sv:.6
is|Icelandic|Íslenska|Latn|.0002|da:.5,nb:.45
fo|Faroese|Føroyskt|Latn|.00005|da:.85,is:.5
de|German|Deutsch|Latn|.015|nl:.3
nl|Dutch|Nederlands|Latn|.002|de:.35,af:.55
af|Afrikaans|Afrikaans|Latn|.0002|nl:.6
lb|Luxembourgish|Lëtzebuergesch|Latn|.00005|de:.92,fr:.6
fr|French|Français|Latn|.02|
it|Italian|Italiano|Latn|.006|es:.4,fr:.3
es|Spanish|Español|Latn|.025|pt:.45,it:.4,ca:.5,gl:.6
ca|Catalan|Català|Latn|.0006|es:.95,fr:.4
eu|Basque|Euskara|Latn|.0002|es:.95,fr:.5
gl|Galician|Galego|Latn|.0002|es:.95,pt:.75
pt|Portuguese|Português|Latn|.006|es:.55,gl:.6
mt|Maltese|Malti|Latn|.00005|it:.6
ga|Irish|Gaeilge|Latn|.0003|
cy|Welsh|Cymraeg|Latn|.0002|
gd|Scottish Gaelic|Gàidhlig|Latn|.00005|
rm|Romansh|Rumantsch|Latn|.00001|de:.92,it:.7
eo|Esperanto|Esperanto|Latn|.0005|
la|Latin|Latina|Latn|.0003|it:.4
he|Hebrew|עברית|Hebr|.0005|
yi|Yiddish|ייִדיש|Hebr|.0001|he:.5,de:.4
ar|Arabic|العربية|Arab|.003|
fa|Persian|فارسی|Arab|.0008|tg:.4
ps|Pashto|پښتو|Arab|.0001|fa:.7,ur:.5
ur|Urdu|اردو|Arab|.0006|hi:.6
ku|Kurdish|Kurdî|Latn|.0002|tr:.6,ckb:.5
ckb|Central Kurdish|کوردی|Arab|.0001|ar:.5,fa:.45,ku:.5
sd|Sindhi|سنڌي|Arab|.00002|ur:.8
ug|Uyghur|ئۇيغۇرچە|Arab|.00002|zh-Hans:.5,tr:.3
hi|Hindi|हिन्दी|Deva|.0015|ur:.5,mr:.45,ne:.45
bn|Bengali|বাংলা|Beng|.0005|hi:.35
pa|Punjabi|ਪੰਜਾਬੀ|Guru|.0002|hi:.65,ur:.5
gu|Gujarati|ગુજરાતી|Gujr|.0002|hi:.7
mr|Marathi|मराठी|Deva|.0002|hi:.8
ta|Tamil|தமிழ்|Taml|.0003|
te|Telugu|తెలుగు|Telu|.0002|hi:.4
kn|Kannada|ಕನ್ನಡ|Knda|.0001|hi:.4
ml|Malayalam|മലയാളം|Mlym|.0002|
or|Odia|ଓଡ଼ିଆ|Orya|.00005|hi:.6
as|Assamese|অসমীয়া|Beng|.00005|bn:.7,hi:.5
ne|Nepali|नेपाली|Deva|.0002|hi:.75
si|Sinhala|සිංහල|Sinh|.0001|
dv|Dhivehi|ދިވެހި|Thaa|.00001|
dz|Dzongkha|རྫོང་ཁ|Tibt|.00001|
bo|Tibetan|བོད་སྐད་|Tibt|.00002|zh-Hans:.5
my|Burmese|မြန်မာ|Mymr|.0001|
th|Thai|ไทย|Thai|.0008|lo:.5
lo|Lao|ລາວ|Laoo|.00005|th:.75
km|Khmer|ខ្មែរ|Khmr|.0001|
vi|Vietnamese|Tiếng Việt|Latn|.0006|
id|Indonesian|Bahasa Indonesia|Latn|.001|ms:.85
ms|Malay|Bahasa Melayu|Latn|.0004|id:.85
fil|Filipino|Filipino|Latn|.0003|
ceb|Cebuano|Cebuano|Latn|.00005|fil:.8
jv|Javanese|Basa Jawa|Latn|.00005|id:.95
su|Sundanese|Basa Sunda|Latn|.00002|id:.95
tet|Tetum|Tetun|Latn|.00001|pt:.6,id:.6
zh-Hans|Chinese (Simplified)|简体中文|Hans|.004|zh-Hant:.6
zh-Hant|Chinese (Traditional)|繁體中文|Hant|.001|zh-Hans:.55
yue|Cantonese|粵語|Hant|.0001|zh-Hant:.9,zh-Hans:.5
ja|Japanese|日本語|Jpan|.006|
ko|Korean|한국어|Kore|.004|
mn|Mongolian|Монгол|Cyrl|.0001|ru:.45
kk|Kazakh|Қазақша|Cyrl|.0002|ru:.85,ky:.5,tr:.2
ky|Kyrgyz|Кыргызча|Cyrl|.0001|ru:.85,kk:.6
uz|Uzbek|Oʻzbekcha|Latn|.0002|ru:.65,tr:.3,kk:.3
tg|Tajik|Тоҷикӣ|Cyrl|.00005|ru:.75,fa:.5
tk|Turkmen|Türkmençe|Latn|.00005|ru:.65,tr:.5
tt|Tatar|Татарча|Cyrl|.0001|ru:.97
ba|Bashkir|Башҡортса|Cyrl|.00005|ru:.97,tt:.7
ce|Chechen|Нохчийн|Cyrl|.00003|ru:.95
cv|Chuvash|Чӑвашла|Cyrl|.00002|ru:.97
sah|Yakut|Саха тыла|Cyrl|.00001|ru:.97
os|Ossetian|Ирон|Cyrl|.00001|ru:.97
crh|Crimean Tatar|Qırımtatarca|Latn|.00002|uk:.75,tr:.5,ru:.6
gag|Gagauz|Gagauz dili|Latn|.00001|tr:.7,ru:.75,ro:.5
ka|Georgian|ქართული|Geor|.0002|
hy|Armenian|Հայերեն|Armn|.0002|ru:.5
sw|Swahili|Kiswahili|Latn|.0003|
am|Amharic|አማርኛ|Ethi|.0001|
ti|Tigrinya|ትግርኛ|Ethi|.00003|am:.5
om|Oromo|Oromoo|Latn|.00003|am:.5
so|Somali|Soomaali|Latn|.00005|ar:.4
ha|Hausa|Hausa|Latn|.00005|
yo|Yoruba|Yorùbá|Latn|.00005|
ig|Igbo|Igbo|Latn|.00003|
zu|Zulu|isiZulu|Latn|.00005|xh:.7
xh|Xhosa|isiXhosa|Latn|.00003|zu:.7
st|Sesotho|Sesotho|Latn|.00002|tn:.6
tn|Setswana|Setswana|Latn|.00002|st:.6
ss|Swati|SiSwati|Latn|.00001|zu:.8
sn|Shona|chiShona|Latn|.00002|
ny|Chichewa|Chichewa|Latn|.00002|
rw|Kinyarwanda|Ikinyarwanda|Latn|.00003|rn:.9,fr:.5
rn|Kirundi|Ikirundi|Latn|.00001|rw:.9,fr:.7
lg|Luganda|Luganda|Latn|.00002|
ln|Lingala|Lingála|Latn|.00002|fr:.9
wo|Wolof|Wolof|Latn|.00002|fr:.9
ff|Fula|Pulaar|Latn|.00002|fr:.8
bm|Bambara|Bamanankan|Latn|.00001|fr:.9
mg|Malagasy|Malagasy|Latn|.00003|fr:.8
ak|Akan|Akan|Latn|.00002|
sg|Sango|Sängö|Latn|.00001|fr:.9
kab|Kabyle|Taqbaylit|Latn|.00002|fr:.9,ar:.6
zgh|Tamazight|ⵜⴰⵎⴰⵣⵉⵖⵜ|Tfng|.00001|ar:.8,fr:.8
ht|Haitian Creole|Kreyòl ayisyen|Latn|.00005|fr:.75
qu|Quechua|Runasimi|Latn|.00003|es:.95
gn|Guarani|Avañeʼẽ|Latn|.00002|es:.95
ay|Aymara|Aymar aru|Latn|.00001|es:.95
mi|Māori|Te Reo Māori|Latn|.00005|
sm|Samoan|Gagana Samoa|Latn|.00002|
to|Tongan|Lea faka-Tonga|Latn|.00001|
fj|Fijian|Na Vosa Vakaviti|Latn|.00001|
tpi|Tok Pisin|Tok Pisin|Latn|.00001|
bi|Bislama|Bislama|Latn|.00001|fr:.4
kl|Greenlandic|Kalaallisut|Latn|.00001|da:.9
ch|Chamorro|Chamoru|Latn|.00001|
mh|Marshallese|Kajin M̧ajeļ|Latn|.00001|
pap|Papiamento|Papiamentu|Latn|.00002|nl:.7,es:.7
`;

// Region-specific labels people expect to see on a language button.
const VARIANT_NAMES = {
  'en-GB': ['English (UK)', 'English (UK)'],
  'en-US': ['English (US)', 'English (US)'],
  'pt-BR': ['Portuguese (Brazil)', 'Português (Brasil)'],
  'pt-PT': ['Portuguese (Portugal)', 'Português (Portugal)'],
  'es-ES': ['Spanish (Spain)', 'Español (España)'],
  'es-419': ['Spanish (Latin America)', 'Español (Latinoamérica)'],
  'es-MX': ['Spanish (Mexico)', 'Español (México)'],
  'es-US': ['Spanish (US)', 'Español (EE. UU.)'],
  'fr-CA': ['French (Canada)', 'Français (Canada)'],
  'zh-HK': ['Chinese (Hong Kong)', '繁體中文（香港）'],
  'zh-TW': ['Chinese (Taiwan)', '繁體中文（台灣）'],
  'sr-Latn': ['Serbian (Latin)', 'Srpski'],
  'sr-Cyrl': ['Serbian (Cyrillic)', 'Српски'],
  'uz-Cyrl': ['Uzbek (Cyrillic)', 'Ўзбекча'],
  'pa-Arab': ['Punjabi (Shahmukhi)', 'پنجابی'],
  'de-CH': ['German (Switzerland)', 'Deutsch (Schweiz)'],
  'de-AT': ['German (Austria)', 'Deutsch (Österreich)'],
  'fa-AF': ['Dari', 'دری'],
};

// How close two regional variants of one language feel to a reader (1 = identical).
export const VARIANT_SIMILARITY = {
  pt: 0.84, // Brazilians notice pt-PT immediately, the reverse is a bit softer
  es: 0.93,
  en: 0.97,
  fr: 0.93,
  de: 0.96,
  ar: 0.97,
  nl: 0.95,
  zh: 0.95, // zh-TW vs zh-HK (same script)
  sr: 0.9, // Latin vs Cyrillic Serbian: everyone reads both
};

// Language whose regional tag ("ru-RU", "en-US") is the default a browser fills in by itself.
// Multi-country languages without a single auto-filled region (pt, ar, zh, ms, bn, sw…) are left out on purpose.
export const DEFAULT_REGION = {
  en: 'US', ru: 'RU', uk: 'UA', be: 'BY', pl: 'PL', de: 'DE', fr: 'FR', es: 'ES', it: 'IT',
  nl: 'NL', sv: 'SE', nb: 'NO', nn: 'NO', da: 'DK', fi: 'FI', cs: 'CZ', sk: 'SK', hu: 'HU', ro: 'RO',
  bg: 'BG', el: 'GR', tr: 'TR', he: 'IL', fa: 'IR', hi: 'IN', id: 'ID', th: 'TH',
  vi: 'VN', kk: 'KZ', uz: 'UZ', az: 'AZ', ka: 'GE', hy: 'AM', lt: 'LT', lv: 'LV', et: 'EE', sl: 'SI',
  hr: 'HR', sr: 'RS', mk: 'MK', sq: 'AL', bs: 'BA', ca: 'ES', eu: 'ES', gl: 'ES', af: 'ZA', sw: 'KE',
  am: 'ET', te: 'IN', mr: 'IN', gu: 'IN', kn: 'IN', ml: 'IN', ne: 'NP',
  si: 'LK', km: 'KH', lo: 'LA', my: 'MM', mn: 'MN', ky: 'KG', tg: 'TJ', tk: 'TM', fil: 'PH', is: 'IS',
  ga: 'IE', cy: 'GB', mt: 'MT', lb: 'LU', ja: 'JP', ko: 'KR',
};
// How strongly a browser auto-fills that region (Chrome writes ru-RU for every Russian UI; es-ES is less universal).
export const DEFAULT_REGION_STRENGTH = { es: 0.4, fr: 0.5, de: 0.5, nl: 0.5, sv: 0.5 };

// Regions people pick on purpose even when they live elsewhere ("English (UK)" across Europe & Asia).
export const POPULAR_ALT_REGIONS = { en: ['GB'], es: ['419', 'MX', 'US'], pt: ['BR'] };

const RTL_SCRIPTS = new Set(['Arab', 'Hebr', 'Thaa', 'Syrc', 'Nkoo']);

export const LANGUAGES = {};
for (const line of RAW.trim().split('\n')) {
  const [code, name, endonym, script, outsider, fallbacks] = line.split('|');
  const fb = {};
  if (fallbacks) {
    for (const pair of fallbacks.split(',')) {
      const [k, v] = pair.split(':');
      fb[k] = Number(v);
    }
  }
  LANGUAGES[code] = {
    code,
    name,
    endonym,
    script,
    rtl: RTL_SCRIPTS.has(script),
    outsider: Number(outsider) || 0,
    fallbacks: fb,
  };
}

export function languageInfo(key) {
  return LANGUAGES[key] || null;
}

/** Native name for a tag, e.g. "pt-BR" → "Português (Brasil)", "uk" → "Українська". */
export function endonym(tag, key) {
  if (tag && VARIANT_NAMES[tag]) return VARIANT_NAMES[tag][1];
  const info = LANGUAGES[key];
  return info ? info.endonym : tag || key;
}

/** English name for a tag, e.g. "pt-BR" → "Portuguese (Brazil)". */
export function englishName(tag, key) {
  if (tag && VARIANT_NAMES[tag]) return VARIANT_NAMES[tag][0];
  const info = LANGUAGES[key];
  return info ? info.name : tag || key;
}

export function isRtl(key) {
  return Boolean(LANGUAGES[key] && LANGUAGES[key].rtl);
}
