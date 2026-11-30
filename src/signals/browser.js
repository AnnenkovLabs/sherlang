// Everything a page can learn without asking: languages, Intl, timezone, UA quirks, referrer,
// an explicit URL language and a remembered choice.
import { parseTag } from '../core/bcp47.js';

const CHOICE_KEY = 'sherlang:choice';
const CHOICE_COOKIE = 'sherlang_lang';

function safeLocal() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

function readCookie(name) {
  try {
    const m = new RegExp(`(?:^|; )${name}=([^;]*)`).exec(globalThis.document?.cookie || '');
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

/** The language a person picked before (localStorage first, then the SSR-friendly cookie). */
export function readStoredChoice() {
  const ls = safeLocal();
  try {
    const raw = ls && ls.getItem(CHOICE_KEY);
    if (raw) {
      const v = JSON.parse(raw);
      if (v && v.lang) return { lang: v.lang, source: 'stored', at: v.at };
    }
  } catch {
    /* ignore */
  }
  const c = readCookie(CHOICE_COOKIE);
  return c ? { lang: c, source: 'stored' } : null;
}

/** Persist an explicit choice. It beats every inference from now on. */
export function rememberChoice(lang, { cookie = true, days = 365 } = {}) {
  const ls = safeLocal();
  try {
    ls && ls.setItem(CHOICE_KEY, JSON.stringify({ lang, at: Date.now() }));
  } catch {
    /* ignore */
  }
  if (cookie && globalThis.document) {
    try {
      globalThis.document.cookie = `${CHOICE_COOKIE}=${encodeURIComponent(lang)}; Path=/; Max-Age=${days * 86400}; SameSite=Lax`;
    } catch {
      /* ignore */
    }
  }
}

export function forgetChoice() {
  const ls = safeLocal();
  try {
    ls && ls.removeItem(CHOICE_KEY);
  } catch {
    /* ignore */
  }
  try {
    if (globalThis.document) globalThis.document.cookie = `${CHOICE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
    /* ignore */
  }
}

/** ?lang=uk or /uk/… — an explicit link beats every guess. */
export function readUrlLanguage({ urlParam = 'lang', pathPrefix = true, supported } = {}) {
  const loc = globalThis.location;
  if (!loc) return null;
  try {
    const q = new URLSearchParams(loc.search).get(urlParam);
    if (q && parseTag(q)) return { lang: q, source: 'url' };
  } catch {
    /* ignore */
  }
  if (pathPrefix && supported && supported.length) {
    const seg = (loc.pathname || '').split('/').filter(Boolean)[0];
    if (seg) {
      const hit = supported.find((s) => s.toLowerCase() === seg.toLowerCase());
      if (hit) return { lang: hit, source: 'url' };
    }
  }
  return null;
}

/** Snapshot of passive browser signals. Synchronous, no network, no permissions. */
export function collectBrowserSignals(options = {}) {
  const nav = globalThis.navigator || {};
  const languages = nav.languages && nav.languages.length ? [...nav.languages] : nav.language ? [nav.language] : [];
  let intlLocale = null;
  let timezone = null;
  try {
    const ro = Intl.DateTimeFormat().resolvedOptions();
    intlLocale = ro.locale || null;
    timezone = ro.timeZone || null;
  } catch {
    /* ancient engine */
  }
  const ua = nav.userAgent || '';
  const iOS = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const safari = iOS || (/Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|YaBrowser|SamsungBrowser/.test(ua));
  const brave = Boolean(nav.brave);
  const win = globalThis.window;
  const letterboxed = Boolean(win && win.innerWidth && win.innerWidth % 100 === 0 && win.innerHeight % 100 === 0);
  let referrer = null;
  try {
    const doc = globalThis.document;
    if (doc && doc.referrer) {
      const r = new URL(doc.referrer);
      if (!globalThis.location || r.hostname !== globalThis.location.hostname) referrer = doc.referrer;
    }
  } catch {
    /* ignore */
  }
  let explicit = null;
  if (options.respectUrl !== false) explicit = readUrlLanguage({ urlParam: options.urlParam, pathPrefix: options.pathPrefix !== false, supported: options.supported });
  if (!explicit && options.respectStored !== false) explicit = readStoredChoice();
  const tzOffset = new Date().getTimezoneOffset();
  return {
    languages,
    intlLocale,
    timezone,
    tzOffset,
    userAgent: ua,
    referrer,
    explicit,
    browser: {
      safari,
      brave,
      webdriver: Boolean(nav.webdriver),
      rfp: timezone === 'UTC' && letterboxed && languages.join(',') === 'en-US,en',
    },
  };
}
