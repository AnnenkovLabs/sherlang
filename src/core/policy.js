// When to just switch, when to ask, and what to put on the two buttons.
import { parseTag } from './bcp47.js';
import { COUNTRIES } from '../data/countries.js';
import { isRtl } from '../data/languages.js';
import { promptStrings } from '../data/prompt-i18n.js';

export const DEFAULT_POLICY = {
  autoThreshold: 0.8, // above this we switch silently
  minAlternative: 0.08, // an option below this is not worth a button
  maxOptions: 2, // "pick one of two" beats a wall of flags
  suggestThreshold: 0.85, // when the URL forces a language, nudge only if we are this sure
  identityOption: true, // make room for the community's own language when it is plausible
};

function findSupported(cands, lang) {
  if (!lang) return null;
  const want = parseTag(lang);
  if (!want) return null;
  return cands.find((c) => c.tag === lang) || cands.find((c) => parseTag(c.tag)?.tag === want.tag) || cands.find((c) => c.key === want.key) || null;
}

export function buildPrompt(options) {
  if (!options.length) return null;
  const lead = options[0];
  const strings = promptStrings(lead.tag, lead.key);
  return {
    lang: lead.tag,
    dir: isRtl(lead.key) ? 'rtl' : 'ltr',
    title: strings.t,
    subtitle: strings.s,
    remember: strings.r,
    other: strings.o,
    continue: strings.c,
    options: options.map((o) => ({ tag: o.tag, key: o.key, label: o.label, english: o.english, p: o.p, dir: isRtl(o.key) ? 'rtl' : 'ltr' })),
  };
}

export function decide(resolved, ctx, origins, options = {}) {
  const opts = { ...DEFAULT_POLICY, ...(options.policy || {}) };
  const cands = resolved.candidates;
  const first = cands[0] || null;
  let language = first ? first.tag : options.default || 'en';
  let confidence = first ? first.p : 0;
  let source = 'detected';
  let ask = false;
  let suggest = null;

  const explicit = ctx.explicit ? findSupported(cands, ctx.explicit.lang) : null;
  if (explicit) {
    language = explicit.tag;
    source = ctx.explicit.source || 'explicit';
    confidence = 1;
    if (first && first.tag !== explicit.tag && first.p >= opts.suggestThreshold && source === 'url') suggest = { tag: first.tag, label: first.label, p: first.p };
  } else if (ctx.bot) {
    language = options.default || language;
    source = 'bot';
  } else if (ctx.privacy.spoofed) {
    ask = cands.length > 1; // Tor / resistFingerprinting: the evidence is fake on purpose, so ask
  } else {
    const second = cands[1];
    ask = Boolean(second) && second.p >= opts.minAlternative && confidence < opts.autoThreshold;
  }

  let choices = ctx.privacy.spoofed && !explicit
    ? cands.slice(0, opts.maxOptions)
    : cands.filter((c) => c.p >= opts.minAlternative || c === first).slice(0, opts.maxOptions);
  let identityAdded = null;
  if (ask && opts.identityOption && origins[0] && origins[0].p >= 0.6) {
    const id = COUNTRIES[origins[0].country]?.identity;
    const idCand = id && cands.find((c) => c.key === id);
    if (idCand && !choices.includes(idCand) && idCand.p >= 0.02) {
      choices = [...choices.slice(0, Math.max(1, opts.maxOptions - 1)), idCand];
      identityAdded = idCand.tag;
    }
  }
  if (choices.length < 2) ask = false;
  return {
    language,
    confidence,
    source,
    ask,
    suggest,
    options: choices,
    identityAdded,
    prompt: ask ? { ...buildPrompt(choices), showAll: Boolean(ctx.privacy.spoofed) } : null,
  };
}
