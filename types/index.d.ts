// Type definitions for sherlang 1.0

export type NetworkType = 'residential' | 'mobile' | 'datacenter' | 'vpn' | 'tor' | 'relay' | 'satellite' | 'unknown';

export interface LayoutObservation {
  /** Language keys this layout can type ("uk", "ru", "de", "zh-Hant"). Several = ambiguous. */
  keys?: string[];
  lang?: string | string[];
  /** Regional variant, e.g. "CH" for Swiss German, "419" for Latin-American Spanish, "JP" for JIS. */
  region?: string | null;
  /** installed = the full list is known (native app, demo); typed = seen while typing; layoutMap = Chromium API. */
  source?: 'installed' | 'typed' | 'layoutMap';
  strength?: number;
  label?: string;
  us?: boolean;
  trait?: 'dvorak' | 'colemak' | null;
}

export interface IpInfo {
  country: string | null;
  region?: string | null;
  city?: string | null;
  /** Timezone of the IP (not the device!) */
  timezone?: string | null;
  asn?: number | string | null;
  org?: string | null;
  isp?: string | null;
  /** Force a connection type when you already know it. */
  type?: NetworkType | 'business' | 'hosting' | 'proxy';
  flags?: Partial<Record<'hosting' | 'vpn' | 'proxy' | 'tor' | 'relay' | 'mobile' | 'satellite', boolean>> & Record<string, unknown>;
  /** A detector ran — "no flags" means clean. */
  checked?: boolean;
  providers?: ProviderLog[];
}

export interface Signals {
  /** navigator.languages or parsed Accept-Language, most preferred first. */
  languages?: string[];
  /** Intl.DateTimeFormat().resolvedOptions().locale (browser UI language). */
  intlLocale?: string | null;
  /** Device IANA timezone. */
  timezone?: string | null;
  /** Strings are treated as the complete installed set: ["uk", "ru", "en"]. */
  layouts?: Array<string | LayoutObservation>;
  layoutsComplete?: boolean;
  ip?: IpInfo | null;
  userAgent?: string;
  referrer?: string | null;
  browser?: { safari?: boolean; brave?: boolean; webdriver?: boolean; rfp?: boolean; singleLanguage?: boolean };
  explicit?: { lang: string; source?: 'stored' | 'url' | string } | null;
}

export interface Policy {
  /** Switch silently above this probability. Default 0.8. */
  autoThreshold?: number;
  /** A language below this is not worth a button. Default 0.08. */
  minAlternative?: number;
  /** Buttons in the chooser. Default 2. */
  maxOptions?: number;
  /** When the URL forces a language, suggest switching only above this. Default 0.85. */
  suggestThreshold?: number;
  /** Make room for the community's own language when it is plausible. Default true. */
  identityOption?: boolean;
}

export interface AnalyzeOptions {
  /** Languages your site ships, e.g. ["en", "uk", "pl", "pt-BR"]. Omit to get raw preferences. */
  supported?: string[];
  /** Fallback when nothing fits (and for bots). */
  default?: string;
  /** Re-weight communities by your real audience: { UA: 5, PL: 2, '*': 1 }. */
  audience?: 'global' | Record<string, number>;
  policy?: Policy;
  weights?: Partial<Record<'lang' | 'region' | 'kbd' | 'layoutMap' | 'tz' | 'ip' | 'app' | 'ref' | 'intl', number>>;
  debug?: boolean;
}

export interface Candidate {
  tag: string;
  key: string;
  p: number;
  /** How well this build matches the person's language (1 = exact). */
  quality: number;
  label: string;
  english: string;
}

export interface PromptOption {
  tag: string;
  key: string;
  label: string;
  english: string;
  p: number;
  dir: 'ltr' | 'rtl';
}

export interface Prompt {
  lang: string;
  dir: 'ltr' | 'rtl';
  title: string;
  subtitle: string;
  remember: string;
  other: string;
  continue: string;
  options: PromptOption[];
  showAll?: boolean;
}

export interface Reason {
  kind: string;
  text: string;
  favors?: string;
  against?: string;
  factor?: number;
  p?: number;
  agrees?: boolean;
  where?: boolean;
  geoip?: boolean;
}

export interface ProviderLog {
  id: string;
  ok: boolean;
  ms: number;
  country: string | null;
  error?: string;
}

export interface Result {
  /** Best tag from `supported`. */
  language: string;
  confidence: number;
  source: 'detected' | 'stored' | 'url' | 'bot' | string;
  /** Show the chooser? */
  ask: boolean;
  /** When the URL forced a language but we are sure about another one. */
  suggest: { tag: string; label: string; p: number } | null;
  options: Candidate[];
  identityAdded: string | null;
  prompt: Prompt | null;
  candidates: Candidate[];
  satisfaction: number;
  /** What they would pick among ALL languages. */
  preferences: Array<{ key: string; p: number }>;
  /** Home community. */
  origin: Array<{ country: string; p: number; name: string }>;
  /** Where they are right now ('*' = travelling). */
  location: Array<{ country: string; p: number; name: string }>;
  network: {
    country: string | null;
    type: NetworkType;
    anonymized: number | null;
    detected: number | null;
    asn: number | null;
    org: string | null;
    reasons: string[];
    providers: ProviderLog[];
    mismatch?: boolean;
  } | null;
  privacy: { mode: 'rfp' | 'brave' | 'safari' | null; spoofed: boolean };
  bot: boolean;
  reasons: Reason[];
  signals: Record<string, unknown>;
  ms: number;
}

export interface LookupOptions {
  providers?: string[];
  detectors?: string[];
  keys?: Record<string, string>;
  ip?: string;
  timeout?: number;
  quorum?: number;
  parallel?: number;
  endpoint?: string | Provider;
  cloudflareSelf?: boolean;
  cache?: 'session' | 'local' | false;
  cacheTtl?: number;
  fetch?: typeof fetch;
  signal?: AbortSignal;
}

export interface DetectOptions extends AnalyzeOptions {
  /** Look the IP up across mirrors. true = keyless defaults. */
  ip?: boolean | LookupOptions;
  /** Read navigator.keyboard.getLayoutMap(). Default true. */
  keyboard?: boolean;
  layouts?: LayoutObservation[];
  /** Override or add any signal (great for tests and simulators). */
  signals?: Signals;
  urlParam?: string;
  pathPrefix?: boolean;
  respectUrl?: boolean;
  respectStored?: boolean;
}

export interface Provider {
  id: string;
  name: string;
  home: string;
  url: (ip?: string | null, key?: string | null) => string;
  key?: boolean;
  keyOptional?: boolean;
  cors: boolean | 'maybe' | 'same-origin';
  https: boolean;
  needsIp?: boolean;
  format?: 'json' | 'text';
  caps: string[];
  limit: string;
  weight: number;
  parse: (data: any) => Partial<IpInfo> | null;
  headers?: (key: string) => Record<string, string>;
}

export interface Sherlang {
  readonly result: Result | null;
  detect(): Promise<Result>;
  observe(target?: EventTarget): () => void;
  feedTyped(obs: LayoutObservation[]): Result;
  choose(lang: string, opts?: { remember?: boolean }): Result;
  reset(): Result;
  on(type: 'change', fn: (r: Result) => void): () => void;
  on(type: 'choose', fn: (lang: string) => void): () => void;
  destroy(): void;
}

export const VERSION: string;
export function analyze(signals?: Signals, options?: AnalyzeOptions): Result;
export function detect(options?: DetectOptions): Promise<Result>;
export function createSherlang(options?: DetectOptions & { observeKeyboard?: boolean }): Sherlang;
export function lookupIP(options?: LookupOptions): Promise<IpInfo & { votes: Record<string, number>; agreement: number; cached?: boolean }>;
export function classifyNetwork(net: Partial<IpInfo>): { type: NetworkType; anonymized: number | null; reasons: string[]; hint: unknown; crawler: boolean; satellite: boolean };
export function showPrompt(result: Result | Prompt, options?: {
  onChoose?: (tag: string, meta: { remember: boolean }) => void;
  onDismiss?: () => void;
  mount?: HTMLElement;
  accent?: string;
  onAccent?: string;
  paper?: string;
  ink?: string;
  font?: string;
  position?: 'center' | 'bottom';
  all?: Candidate[];
  remember?: boolean;
}): { close(): void };
export function buildPrompt(options: Candidate[]): Prompt | null;
export function parseTag(tag: string): { lang: string; script: string | null; region: string | null; key: string; tag: string } | null;
export function langKey(tag: string): string | null;
export function parseAcceptLanguage(header: string | null | undefined): string[];
export function collectBrowserSignals(options?: DetectOptions): Signals;
export function readLayoutMap(): Promise<LayoutObservation | null>;
export function classifyLayoutMap(map: Map<string, string> | Record<string, string>): LayoutObservation | null;
export function createKeyboardObserver(options?: { target?: EventTarget; onChange?: (obs: LayoutObservation[]) => void; debounce?: number; ignore?: (el: Element) => boolean }): { observations(): LayoutObservation[]; feed(text: string): void; reset(): void; stop(): void };
export function typedEvidence(text: string): LayoutObservation[];
export function rememberChoice(lang: string, opts?: { cookie?: boolean; days?: number }): void;
export function readStoredChoice(): { lang: string; source: 'stored'; at?: number } | null;
export function forgetChoice(): void;
export function endonym(tag: string, key?: string): string;
export function englishName(tag: string, key?: string): string;
export function countryName(cc: string): string;
export function customProvider(def: { id?: string; url: string | ((ip?: string | null) => string); parse?: Provider['parse']; weight?: number; caps?: string[] }): Provider;
export const PROVIDERS: Provider[];
export const PROVIDER_MAP: Record<string, Provider>;
export const DEFAULT_GEO: string[];
export const DEFAULT_DETECTORS: string[];
export const KEYED_DETECTORS: string[];
