# Telemetry & Analytics Playbook (PostHog, GA4, Plausible, Umami, Mixpanel, Sentry, OTel)

Connect `sherlang` to product analytics and observability to measure popup accuracy, discover unmet language demand (e.g., which locale to translate next), and segment conversions by diaspora and VPN traffic — without leaking personal data.

## 1. Privacy Red Lines (Never Send to Analytics)

- **Skip bots:** Return early when `r.bot === true` so crawlers never pollute funnels.
- **Respect consent:** Gate analytics calls behind your site's existing consent check (e.g. `posthog.has_opted_in_capturing()` or your CMP).
- **Never send raw signals or PII:**
  - Do **not** send raw IP addresses, `r.signals`, `r.signals.layouts` (contains sampled typed-character labels), `r.network.org` / `r.network.asn`, or `r.reasons` text.
  - Send only aggregated, low-cardinality verdict fields (codes, booleans, rounded confidence).

## 2. Shared Privacy-Safe Payload Helper

Build one pure mapper and reuse it across every analytics/telemetry provider:

```js
export function sherlangProps(r) {
  const origin = r.origin?.[0]?.country || null;
  const location = r.location?.[0]?.country || null;
  const wanted = r.preferences?.[0]?.key || null;
  const isDiaspora = Boolean(origin && location && location !== '*' && origin !== location);

  return {
    sherlang_language: r.language,
    sherlang_confidence: Math.round((r.confidence || 0) * 100) / 100,
    sherlang_source: r.source, // 'detected' | 'stored' | 'url' | 'bot'
    sherlang_ask: Boolean(r.ask),
    sherlang_satisfaction: Math.round((r.satisfaction || 0) * 100) / 100,
    sherlang_wanted_language: wanted, // top language globally (spots missing locales!)
    sherlang_origin_country: origin,
    sherlang_location_country: location,
    sherlang_is_diaspora: isDiaspora,
    sherlang_network_type: r.network?.type || 'unknown', // residential | mobile | vpn | datacenter | tor | relay | satellite
    sherlang_is_vpn: (r.network?.anonymized ?? 0) >= 0.5,
    sherlang_privacy_mode: r.privacy?.mode || null, // 'rfp' | 'brave' | 'safari' | null
  };
}
```

## 3. Event Schema (4 Core Events)

Keep event names uniform across providers and **dedupe per session** (React StrictMode and live keyboard `change` events can fire multiple times):

| Event | When to fire | Key properties |
| :--- | :--- | :--- |
| `sherlang_detected` | Once after initial `detect()` (skip `r.bot`) | `...sherlangProps(r)`, `detect_ms: r.ms` |
| `sherlang_prompt_shown` | When chooser popup or `r.suggest` pill opens | `prompt_lang`, `options` (tags), `show_all`, `trigger` (`'initial' \| 'keyboard' \| 'suggest'`) |
| `sherlang_language_chosen` | When visitor picks a language (popup, suggest pill, or switcher) | `chosen_lang`, `previous_lang`, `was_lead` (`chosen === r.options[0]?.tag`), `from_other_list`, `remember`, `ui_surface` (`'popup' \| 'suggest' \| 'switcher'`) |
| `sherlang_prompt_dismissed` | When visitor closes popup/pill without choosing | `prompt_lang`, `options`, `ui_surface` |

---

## 4. PostHog Integration (Browser + Server)

### Browser (`posthog-js`)

Register super properties so **every** subsequent event (signups, checkouts, retention) can be broken down by language, diaspora status, and VPN type:

```js
import posthog from 'posthog-js';
import { sherlangProps } from './sherlang-telemetry';

let sentDetected = false;

export function trackSherlangDetected(r) {
  if (!r || r.bot || sentDetected) return;
  sentDetected = true;

  const props = sherlangProps(r);
  // Attach to all downstream events in this session
  posthog.register({
    sherlang_language: props.sherlang_language,
    sherlang_origin_country: props.sherlang_origin_country,
    sherlang_is_diaspora: props.sherlang_is_diaspora,
    sherlang_network_type: props.sherlang_network_type,
  });

  posthog.capture('sherlang_detected', { ...props, detect_ms: r.ms });
}

export function trackSherlangPromptShown(r, trigger = 'initial') {
  if (!r?.prompt || r.bot) return;
  posthog.capture('sherlang_prompt_shown', {
    prompt_lang: r.prompt.lang,
    options: r.prompt.options.map((o) => o.tag),
    show_all: Boolean(r.prompt.showAll),
    trigger,
  });
}

export function trackSherlangChoice(r, chosenLang, { remember = true, uiSurface = 'popup' } = {}) {
  const shownTags = new Set((r?.prompt?.options || []).map((o) => o.tag));
  posthog.register({ sherlang_language: chosenLang });
  posthog.setPersonProperties({ preferred_language: chosenLang });
  posthog.capture('sherlang_language_chosen', {
    chosen_lang: chosenLang,
    previous_lang: r?.language || null,
    was_lead: r?.options?.[0]?.tag === chosenLang,
    from_other_list: uiSurface === 'popup' && !shownTags.has(chosenLang),
    remember,
    ui_surface: uiSurface,
  });
}

export function trackSherlangDismissed(r, uiSurface = 'popup') {
  posthog.capture('sherlang_prompt_dismissed', {
    prompt_lang: r?.prompt?.lang || r?.suggest?.tag || null,
    options: (r?.prompt?.options || []).map((o) => o.tag),
    ui_surface: uiSurface,
  });
}
```

### Server-Side (`posthog-node` in Next.js / Express / Workers)

Useful when routing via `sherlang/server` middleware before client JS runs:

```js
// Reuse your existing PostHog client (flushAt/flushInterval tuned for serverless/edge!)
if (!r.bot) {
  posthogServer.capture({
    distinctId: visitorId, // existing anonymous/session id — never raw IP
    event: 'sherlang_ssr_routed',
    properties: {
      ...sherlangProps(r),
      redirected: !r.ask,
    },
  });
}
```

### 3 High-Value PostHog Insights to Create
1. **Popup Precision (`was_lead` rate):** Percentage of `sherlang_language_chosen` (`ui_surface = 'popup'`) where `was_lead = true`. If it drops below ~70% for a country, tune `audience` priors in `createSherlang({ audience: { ... } })`.
2. **Next Locale to Translate (Unmet Demand):** Count `sherlang_detected` where `sherlang_wanted_language != sherlang_language` (or `sherlang_satisfaction < 0.7`), broken down by `sherlang_wanted_language`. Shows the exact share of visitors whose top language you do not ship yet.
3. **Diaspora & VPN Conversion Split:** Compare signup/checkout conversion rate grouped by `sherlang_is_diaspora` and `sherlang_network_type` to quantify revenue lift from serving native languages abroad or behind VPNs.

---

## 5. Other Analytics & Observability Providers

All examples reuse `sherlangProps(r)` from Section 2.

### Google Analytics 4 (`gtag` / GTM `dataLayer`)
```js
function trackGA4Detected(r) {
  if (!r || r.bot || typeof window.gtag !== 'function') return;
  const p = sherlangProps(r);
  window.gtag('set', 'user_properties', {
    sherlang_language: p.sherlang_language,
    sherlang_is_diaspora: String(p.sherlang_is_diaspora),
    sherlang_network_type: p.sherlang_network_type,
  });
  window.gtag('event', 'sherlang_detected', p);
}

// On choice:
window.gtag?.('event', 'sherlang_language_chosen', {
  chosen_lang: tag,
  was_lead: r?.options?.[0]?.tag === tag,
  ui_surface: 'popup',
});
```

### Plausible & Umami (Cookieless / Lightweight)
Both work best with flat string/boolean props (keep prop count small):

```js
// Plausible
window.plausible?.('Language Chosen', {
  props: {
    lang: tag,
    was_lead: String(r?.options?.[0]?.tag === tag),
    surface: 'popup',
  },
});

// Umami
window.umami?.track('sherlang_language_chosen', {
  lang: tag,
  was_lead: r?.options?.[0]?.tag === tag,
  surface: 'popup',
});
```

### Mixpanel / Amplitude / Segment
Same pattern — register low-cardinality super properties once, then track the 4 events:

```js
// Mixpanel
mixpanel.register({ sherlang_language: p.sherlang_language, sherlang_is_diaspora: p.sherlang_is_diaspora });
mixpanel.track('sherlang_detected', p);

// Segment (analytics.js)
analytics.track('sherlang_detected', p);
analytics.track('sherlang_language_chosen', { chosen_lang: tag, was_lead, ui_surface: 'popup' });

// Amplitude
amplitude.track('sherlang_detected', p);
```

### Sentry (Error Context — Keep Tags Low-Cardinality!)
Attach discrete strings as tags (searchable) and numeric/object details as structured context (never put floats like `confidence` in tags):

```js
import * as Sentry from '@sentry/browser';

export function attachSherlangToSentry(r) {
  if (!r) return;
  Sentry.setTag('sherlang.lang', r.language);
  Sentry.setTag('sherlang.source', r.source);
  Sentry.setTag('sherlang.network', r.network?.type || 'unknown');
  Sentry.setContext('sherlang', sherlangProps(r));
}
```

### OpenTelemetry (Server / Edge Spans)
Enrich active HTTP/SSR spans in Node, Next.js, or Cloudflare Workers:

```js
import { trace } from '@opentelemetry/api';

export function annotateSpanWithSherlang(r) {
  const span = trace.getActiveSpan();
  if (!span || !r) return;
  span.setAttributes({
    'sherlang.language': r.language,
    'sherlang.source': r.source,
    'sherlang.ask': Boolean(r.ask),
    'sherlang.bot': Boolean(r.bot),
    'sherlang.confidence': Math.round((r.confidence || 0) * 100) / 100,
    'sherlang.network.type': r.network?.type || 'unknown',
    'sherlang.detect_ms': r.ms || 0,
  });
}
```

## 6. Common Telemetry Pitfalls to Avoid

- **Firing `sherlang_detected` twice in React dev/StrictMode or on every keyboard event:** Guard with a session ref/flag; log keyboard-driven re-evaluations separately as `sherlang_prompt_shown` with `trigger: 'keyboard'`.
- **Breaking SSR builds:** Always guard browser SDK calls (`typeof window !== 'undefined'`) when sharing telemetry helpers across SSR and client bundles.
- **High-cardinality Sentry/OTel tags:** Never put raw `confidence` floats, `ms` durations, or user-agent strings into indexed tags/labels — keep them in event properties or Sentry context.
