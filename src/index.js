// sherlang — deduces which interface language your user actually wants.
import { analyze } from './core/engine.js';
import { lookupIP } from './providers/lookup.js';
import { collectBrowserSignals, rememberChoice, forgetChoice } from './signals/browser.js';
import { readLayoutMap, createKeyboardObserver } from './signals/keyboard.js';

export { analyze, normalizeSignals, WEIGHTS } from './core/engine.js';
export { parseTag, langKey, parseAcceptLanguage, collapseLanguages } from './core/bcp47.js';
export { buildPrompt, DEFAULT_POLICY } from './core/policy.js';
export { countryName } from './core/explain.js';
export { lookupIP, mergeAnswers } from './providers/lookup.js';
export { PROVIDERS, PROVIDER_MAP, DEFAULT_GEO, DEFAULT_DETECTORS, KEYED_DETECTORS, customProvider, parseTrace, countryFromName } from './providers/registry.js';
export { classifyNetwork } from './providers/classify.js';
export { collectBrowserSignals, readStoredChoice, rememberChoice, forgetChoice, readUrlLanguage } from './signals/browser.js';
export { readLayoutMap, classifyLayoutMap, createKeyboardObserver, typedEvidence, charEvidence } from './signals/keyboard.js';
export { LANGUAGES, endonym, englishName, isRtl } from './data/languages.js';
export { COUNTRIES, COUNTRY_CODES } from './data/countries.js';
export { allZones, zoneCountries } from './core/model.js';
export { PROMPT_STRINGS, promptStrings } from './data/prompt-i18n.js';
export { showPrompt } from './ui/prompt.js';

export const VERSION = '1.0.0';

/**
 * Collect everything the browser offers (+ optional IP mirrors) and analyse it.
 * @param {import('../types/index').DetectOptions} [options]
 */
export async function detect(options = {}) {
  const browser = typeof window !== 'undefined' ? collectBrowserSignals(options) : {};
  const layouts = [];
  if (options.keyboard !== false) {
    const map = await readLayoutMap();
    if (map) layouts.push(map);
  }
  if (options.layouts) layouts.push(...options.layouts);
  let ip = null;
  if (options.ip) {
    try {
      ip = await lookupIP(options.ip === true ? {} : options.ip);
    } catch {
      ip = null;
    }
  }
  const signals = { ...browser, layouts, ip, ...(options.signals || {}) };
  if (options.signals && options.signals.layouts) signals.layouts = [...layouts, ...options.signals.layouts];
  return analyze(signals, options);
}

/**
 * A long-lived detector: detects once, keeps listening to the keyboard, re-decides when a new
 * layout shows up ("you just typed Ukrainian on our English page — switch?").
 */
export function createSherlang(options = {}) {
  const listeners = { change: new Set(), choose: new Set() };
  let signals = null;
  let result = null;
  let typed = [];
  let observer = null;
  const emit = (type, payload) => listeners[type].forEach((fn) => fn(payload));

  const rerun = () => {
    if (!signals) return result;
    const next = analyze({ ...signals, layouts: [...(signals.layouts || []), ...typed] }, options);
    const changed = !result || next.language !== result.language || next.ask !== result.ask;
    result = next;
    if (changed) emit('change', result);
    return result;
  };

  return {
    get result() {
      return result;
    },
    async detect() {
      const browser = typeof window !== 'undefined' ? collectBrowserSignals(options) : {};
      const layouts = [];
      if (options.keyboard !== false) {
        const map = await readLayoutMap();
        if (map) layouts.push(map);
      }
      let ip = null;
      if (options.ip) {
        try {
          ip = await lookupIP(options.ip === true ? {} : options.ip);
        } catch {
          ip = null;
        }
      }
      signals = { ...browser, layouts: [...layouts, ...(options.layouts || [])], ip, ...(options.signals || {}) };
      result = null;
      return rerun();
    },
    /** Start learning layouts from typing. Returns a stop function. */
    observe(target) {
      if (observer) return () => observer.stop();
      observer = createKeyboardObserver({
        target,
        onChange: (obs) => {
          typed = obs;
          rerun();
        },
      });
      return () => {
        observer.stop();
        observer = null;
      };
    },
    /** Feed typed text manually (tests, native apps, chat inputs you already listen to). */
    feedTyped(obs) {
      typed = obs;
      return rerun();
    },
    choose(lang, { remember = true } = {}) {
      if (remember) rememberChoice(lang);
      if (signals) signals = { ...signals, explicit: { lang, source: 'stored' } };
      emit('choose', lang);
      return rerun();
    },
    reset() {
      forgetChoice();
      if (signals) signals = { ...signals, explicit: null };
      return rerun();
    },
    on(type, fn) {
      listeners[type].add(fn);
      return () => listeners[type].delete(fn);
    },
    destroy() {
      if (observer) observer.stop();
      listeners.change.clear();
      listeners.choose.clear();
    },
  };
}
