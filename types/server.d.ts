import type { Signals, Result, AnalyzeOptions, LookupOptions, IpInfo } from './index';

type HeaderBag = Headers | Record<string, string | string[] | undefined>;

export const TIMEZONE_COOKIE_SNIPPET: string;
export function parseAcceptLanguage(header: string | null | undefined): string[];
export function geoFromHeaders(headers: HeaderBag): (IpInfo & { source: string }) | null;
export function signalsFromHeaders(headers: HeaderBag, opts?: { languagesHeader?: string }): Signals;
export function signalsFromCloudflare(request: { headers: Headers; cf?: Record<string, any> }): Signals;
export function analyzeRequest(
  req: { headers: HeaderBag; cf?: Record<string, any> } | HeaderBag,
  options?: AnalyzeOptions & { lookup?: boolean | LookupOptions; clientIp?: string; signals?: Signals },
): Promise<Result>;
