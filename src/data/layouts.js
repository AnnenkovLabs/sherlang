// Keyboard layouts → languages.
//
// Two very different sources:
//  1. navigator.keyboard.getLayoutMap() (Chromium only). It NEVER reports Cyrillic/Greek/Arabic:
//     Chromium answers with the first ASCII-capable layout you have installed. So it can tell a
//     German QWERTZ from a French AZERTY, but a Russian layout shows up as plain US.
//  2. What people actually type (KeyboardEvent.key / IME composition). This is where ї, ы, ў, ә
//     appear. We keep counts of distinctive characters only — never the text.

// ── 1. Layout-map signatures. Each rule: required key → produced character.
export const LAYOUT_MAP_RULES = [
  { id: 'de-CH', lang: 'de', region: 'CH', keys: { KeyY: 'z', Semicolon: 'ö', Quote: 'ä', BracketLeft: 'ü', Minus: "'" } },
  { id: 'fr-CH', lang: 'fr', region: 'CH', keys: { KeyY: 'z', Semicolon: 'é', Quote: 'à', BracketLeft: 'è' } },
  { id: 'de', lang: 'de', keys: { KeyY: 'z', KeyZ: 'y', Semicolon: 'ö', Quote: 'ä', Minus: 'ß' } },
  { id: 'fr-BE', lang: 'fr', region: 'BE', keys: { KeyQ: 'a', KeyW: 'z', Semicolon: 'm', Backslash: 'µ' } },
  { id: 'fr', lang: 'fr', keys: { KeyQ: 'a', KeyW: 'z', Semicolon: 'm' } },
  { id: 'cs', lang: 'cs', keys: { Digit2: 'ě', Digit3: 'š', Digit5: 'ř' } },
  { id: 'sk', lang: 'sk', keys: { Digit2: 'ľ', Digit3: 'š', Digit5: 'ť' } },
  { id: 'hu', lang: 'hu', keys: { Digit0: 'ö', Semicolon: 'é', Quote: 'á' } },
  { id: 'pl-214', lang: 'pl', keys: { KeyY: 'z', Semicolon: 'ł' } },
  { id: 'tr-Q', lang: 'tr', keys: { KeyI: 'ı', Quote: 'i' } },
  { id: 'tr-F', lang: 'tr', keys: { KeyQ: 'f', KeyW: 'g', KeyE: 'ğ' } },
  { id: 'az', lang: 'az', keys: { Quote: 'ə' } },
  { id: 'es-ES', lang: 'es', region: 'ES', keys: { Semicolon: 'ñ', Backquote: 'º' } },
  { id: 'es-419', lang: 'es', region: '419', keys: { Semicolon: 'ñ', Backquote: '|' } },
  { id: 'pt-PT', lang: 'pt', region: 'PT', keys: { Semicolon: 'ç', Quote: 'º' } },
  { id: 'pt-BR', lang: 'pt', region: 'BR', keys: { Semicolon: 'ç', Quote: '~' } },
  { id: 'it', lang: 'it', keys: { Semicolon: 'ò', Quote: 'à', BracketLeft: 'è' } },
  { id: 'et', lang: 'et', keys: { Semicolon: 'ö', Quote: 'ä', BracketRight: 'õ' } },
  { id: 'sv-fi', lang: ['sv', 'fi'], keys: { Semicolon: 'ö', Quote: 'ä', BracketLeft: 'å' } },
  { id: 'nb', lang: 'nb', keys: { Semicolon: 'ø', Quote: 'æ', BracketLeft: 'å' } },
  { id: 'da', lang: 'da', keys: { Semicolon: 'æ', Quote: 'ø', BracketLeft: 'å' } },
  { id: 'is', lang: 'is', keys: { Semicolon: 'æ', BracketLeft: 'ð' } },
  { id: 'lt', lang: 'lt', keys: { Digit1: 'ą', Digit2: 'č', Digit3: 'ę' } },
  { id: 'ro', lang: 'ro', keys: { BracketLeft: 'ă', Semicolon: 'ș' } },
  { id: 'hr-sl', lang: ['hr', 'sl', 'bs', 'sr'], keys: { BracketLeft: 'š', BracketRight: 'đ', Semicolon: 'č', Quote: 'ć' } },
  { id: 'ja-JIS', lang: 'ja', region: 'JP', keys: { BracketLeft: '@', Quote: ':', Equal: '^' } },
  { id: 'en-GB', lang: 'en', region: 'GB', keys: { Backslash: '#', Quote: "'" } },
  { id: 'dvorak', lang: 'en', trait: 'dvorak', keys: { KeyQ: "'", KeyW: ',', KeyE: '.' } },
  { id: 'colemak', lang: 'en', trait: 'colemak', keys: { KeyE: 'f', KeyR: 'p', KeyS: 'r' } },
  { id: 'us', lang: null, keys: { KeyQ: 'q', KeyY: 'y', Semicolon: ';', Quote: "'" } },
];

// ── 2. Characters that betray a layout when typed.
// strong: the character exists in (almost) only these layouts; weak: shared but still telling.
export const CHAR_SIGNATURES = [
  // Cyrillic
  { chars: 'їєґ', langs: ['uk'], strength: 1 },
  { chars: 'ў', langs: ['be'], strength: 1 },
  { chars: 'әғқңөұүһ', langs: ['kk'], strength: 0.9 },
  { chars: 'ңөү', langs: ['ky', 'kk', 'tt', 'mn'], strength: 0.5 },
  { chars: 'ҳҷқӣғӯ', langs: ['tg'], strength: 0.9 },
  { chars: 'ҙҫҡ', langs: ['ba'], strength: 1 },
  { chars: 'җ', langs: ['tt'], strength: 0.9 },
  { chars: 'ђћџљњј', langs: ['sr', 'mk'], strength: 0.8 },
  { chars: 'ѓќѕ', langs: ['mk'], strength: 1 },
  { chars: 'ъ', langs: ['ru', 'bg'], strength: 0.6 },
  { chars: 'ыэё', langs: ['ru', 'be'], strength: 0.7 },
  { chars: 'щи', langs: ['ru', 'uk', 'bg'], strength: 0.4 },
  { chars: 'і', langs: ['uk', 'be', 'kk'], strength: 0.6 },
  // Latin with diacritics
  { chars: 'ąęłśźżćń', langs: ['pl'], strength: 0.9 },
  { chars: 'řěů', langs: ['cs'], strength: 1 },
  { chars: 'ľĺŕôä', langs: ['sk'], strength: 0.7 },
  { chars: 'őű', langs: ['hu'], strength: 1 },
  { chars: 'ğı', langs: ['tr', 'az'], strength: 0.9 },
  { chars: 'ə', langs: ['az'], strength: 1 },
  { chars: 'șțăîâ', langs: ['ro'], strength: 0.8 },
  { chars: 'ñ¿¡', langs: ['es'], strength: 0.8 },
  { chars: 'ãõ', langs: ['pt'], strength: 0.8 },
  { chars: 'ç', langs: ['fr', 'pt', 'ca', 'tr', 'sq'], strength: 0.3 },
  { chars: 'œ', langs: ['fr'], strength: 0.9 },
  { chars: 'èàù', langs: ['fr', 'it', 'ca'], strength: 0.4 },
  { chars: 'ß', langs: ['de'], strength: 1 },
  { chars: 'äöü', langs: ['de', 'fi', 'sv', 'et', 'hu', 'tr'], strength: 0.3 },
  { chars: 'å', langs: ['sv', 'nb', 'da', 'fi'], strength: 0.6 },
  { chars: 'æø', langs: ['nb', 'da'], strength: 0.9 },
  { chars: 'ðþ', langs: ['is'], strength: 1 },
  { chars: 'ėįųū', langs: ['lt'], strength: 0.9 },
  { chars: 'āēīūģķļņ', langs: ['lv'], strength: 0.8 },
  { chars: 'đ', langs: ['hr', 'bs', 'sr', 'vi'], strength: 0.6 },
  { chars: 'čšž', langs: ['hr', 'sl', 'bs', 'cs', 'sk', 'lt', 'lv'], strength: 0.3 },
  { chars: 'ëç', langs: ['sq'], strength: 0.3 },
  { chars: 'ươạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ', langs: ['vi'], strength: 1 },
];

// Whole scripts (any letter from the range counts).
export const SCRIPT_RANGES = [
  { re: /[\u0370-\u03ff]/, langs: ['el'], strength: 1 },
  { re: /[\u0590-\u05ff]/, langs: ['he'], strength: 1 },
  { re: /[پچژگ]/, langs: ['fa', 'ur'], strength: 0.8 },
  { re: /[ٹڈڑںے]/, langs: ['ur'], strength: 1 },
  { re: /[\u0600-\u06ff]/, langs: ['ar'], strength: 0.6 },
  { re: /[\u10a0-\u10ff]/, langs: ['ka'], strength: 1 },
  { re: /[\u0530-\u058f]/, langs: ['hy'], strength: 1 },
  { re: /[\u0900-\u097f]/, langs: ['hi', 'mr', 'ne'], strength: 0.8 },
  { re: /[\u0980-\u09ff]/, langs: ['bn'], strength: 1 },
  { re: /[\u0a00-\u0a7f]/, langs: ['pa'], strength: 1 },
  { re: /[\u0a80-\u0aff]/, langs: ['gu'], strength: 1 },
  { re: /[\u0b80-\u0bff]/, langs: ['ta'], strength: 1 },
  { re: /[\u0c00-\u0c7f]/, langs: ['te'], strength: 1 },
  { re: /[\u0c80-\u0cff]/, langs: ['kn'], strength: 1 },
  { re: /[\u0d00-\u0d7f]/, langs: ['ml'], strength: 1 },
  { re: /[\u0d80-\u0dff]/, langs: ['si'], strength: 1 },
  { re: /[\u0e00-\u0e7f]/, langs: ['th'], strength: 1 },
  { re: /[\u0e80-\u0eff]/, langs: ['lo'], strength: 1 },
  { re: /[\u1780-\u17ff]/, langs: ['km'], strength: 1 },
  { re: /[\u1000-\u109f]/, langs: ['my'], strength: 1 },
  { re: /[\u1200-\u137f]/, langs: ['am', 'ti'], strength: 0.9 },
  { re: /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/, langs: ['ko'], strength: 1 },
  { re: /[\u3040-\u30ff]/, langs: ['ja'], strength: 1 },
  { re: /[\u3100-\u312f\u31a0-\u31bf]/, langs: ['zh-Hant'], strength: 1, region: 'TW' }, // Zhuyin = Taiwan
  { re: /[们这说时来会对发还过么为国学问关开门见长东车马鸟龙]/, langs: ['zh-Hans'], strength: 0.9 },
  { re: /[們這說時來會對發還過麼為國學問關開門見長東車馬鳥龍]/, langs: ['zh-Hant'], strength: 0.9 },
  { re: /[\u4e00-\u9fff]/, langs: ['zh-Hans', 'zh-Hant', 'ja'], strength: 0.3 },
];
