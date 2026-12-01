---
name: sherlang-integrate
description: >-
  Integrates the sherlang language-detection library end-to-end into any
  website or web app (Vanilla HTML/JS, React, Vite, Next.js, Vue, Svelte,
  Astro, Express, Cloudflare Workers), wiring signal detection, keyboard
  observation, i18n switching, persistence, SSR/CDN headers, SEO bot safety,
  telemetry (PostHog, GA4, Plausible, Umami, Mixpanel, Sentry, OpenTelemetry),
  and a language-chooser popup whose visual style is faithfully adapted to the
  host site's design system. Use whenever asked to add, install, configure, or
  integrate sherlang, wire automatic language detection, connect sherlang
  telemetry/analytics, add a language popup, or "интегрировать sherlang",
  "подключить sherlang", "настроить попап выбора языка". Do not use for
  translating site copy (use sherlang-translate for that).
license: MIT
metadata:
  author: AnnenkovLabs
  version: "1.0.0"
---

# Complete Sherlang Integration (With Site-Adapted Popup)

Integrate `sherlang` cleanly from first signal to styled popup so visitors get the language they actually read — without flashing wrong locales, breaking crawlers, or dropping a generic foreign-looking modal onto a bespoke website.

## Phase 1: Project Recon (Before Installing Anything)

Inspect the target repository first and record five facts:

1. **Stack & runtime:** Plain HTML/CDN, Vite/SPA (React, Vue, Svelte), SSR/edge (Next.js App Router/Pages, Astro, Express, Cloudflare Workers).
2. **Supported locales & default:** Exact BCP 47 tags the site actually ships (e.g., `['en', 'uk', 'pl', 'pt-BR']`) and fallback `default`.
3. **Existing i18n mechanism:** `i18next` / `react-i18next`, `next-intl`, `vue-i18n`, URL prefixes (`/uk/...`), query params (`?lang=uk`), or custom state/context.
4. **Hosting / CDN & privacy posture:** Behind Cloudflare, Vercel, CloudFront, Netlify, Fastly, or static hosting? If EU/GDPR-strict, prefer CDN headers via `sherlang/server`, `ip: { cloudflareSelf: true }`, or a same-origin `ip: { endpoint: '/api/geo' }` over third-party keyless mirrors.
5. **Host site design system (for the popup):** Inspect CSS variables (`:root`, `globals.css`, `theme.css`), `tailwind.config.*`, dark-mode mechanism (`.dark`, `[data-theme]`, `prefers-color-scheme`), font stack, border radii, button styling, shadows, and UI library (`shadcn/ui`, Radix, MUI, Mantine, custom CSS).

## Phase 2: Install & Pick the Right Architecture

Install via package manager or CDN (zero dependencies):

```bash
npm i github:AnnenkovLabs/sherlang
```

No bundler (exposes `window.Sherlang`):

```html
<script src="https://cdn.jsdelivr.net/gh/AnnenkovLabs/sherlang@main/dist/sherlang.iife.js"></script>
```

Choose the architecture matching the project (detailed blueprints in [references/frameworks.md](./references/frameworks.md)):

| Stack | Entry points | Pattern |
| :--- | :--- | :--- |
| **React / Vite SPA** | `sherlang/react` | `<SherlangProvider supported={[...]} default="en" ip prompt={false}>` + site-styled popup via `useLanguage()` / `<LanguagePrompt render={...} />` |
| **Next.js / SSR / Edge** | `sherlang/server` + client | `analyzeRequest(req, ...)` in middleware/server (never redirect bots!), inject `TIMEZONE_COOKIE_SNIPPET`, hydrate client for keyboard + popup when `r.ask` |
| **Vue / Svelte / Astro** | `sherlang` | `createSherlang({ supported, default, ip })` + `detect()` + `observe()` + native framework popup component from `result.prompt` |
| **Vanilla HTML / Static** | `sherlang` or IIFE | `createSherlang(...)` + `showPrompt(r, themeOptions)` with live CSS token extraction |
| **Express / CF Workers** | `sherlang/server` | `analyzeRequest(req, ...)` (reads `request.cf` or 7 CDN header formats + `sherlang_lang` / `sherlang_tz` cookies) |

## Phase 3: Wire All Required Behaviors (Zero Half-Integrations)

Every production integration must cover **all seven** behaviors:

1. **Apply detected language everywhere:**
   - Update your i18n store/router AND sync `<html lang={tag}>` and `dir={isRtl(langKey(tag)) ? 'rtl' : 'ltr'}`.
2. **Persist explicit choices correctly (critical gotcha):**
   - `showPrompt()` does **NOT** save the choice automatically. Inside `onChoose: (tag, { remember }) => ...`, you MUST call `if (remember) rememberChoice(tag)` — or call `sherlang.choose(tag, { remember })` (which persists to both `localStorage` and the SSR-readable `sherlang_lang` cookie).
   - In React, `useSherlang().choose(tag, { remember })` persists automatically via `instance.choose`.
3. **Wire manual language switcher:**
   - Any header/footer language menu must also call `choose(tag, { remember: true })` (or `rememberChoice(tag)`) so manual picks override future detection, and render **endonyms** (`endonym(tag)` → `Українська`, `Deutsch`, `日本語`) — never country flags.
4. **Handle `r.ask` (unsure / Tor / RFP) AND `r.suggest` (URL override):**
   - When `r.ask === true`: render the site-adapted chooser popup using `r.prompt` (`lang`, `dir`, `title`, `subtitle`, `options`, `remember`, `other`, `showAll`) and `r.candidates`.
   - When `r.suggest` is non-null (visitor opened a link like `?lang=en` or `/en/...`, so Sherlang respected the URL, yet is >= 85% sure they want `r.suggest.tag`): render a subtle, non-blocking toast/pill (`Switch to ${r.suggest.label}?`) instead of hijacking their URL.
5. **Keep keyboard observation alive (catches VPN visitors):**
   - `createSherlang().observe()` (enabled by default in `useSherlang`) watches `beforeinput` / IME composition (automatically ignoring passwords, credit cards, OTPs, and `[data-sherlang-ignore]`).
   - Subscribe to `sherlang.on('change', next => ...)` — if the user hasn't explicitly chosen yet and `next.ask` becomes `true`, surface the popup gently (avoid stealing focus mid-keystroke; prefer a bottom card or wait for input blur).
6. **SSR & Crawler safety:**
   - On server routes/middleware, check `if (r.bot) return next()` — never redirect crawlers and never show popups to bots.
   - Inject `TIMEZONE_COOKIE_SNIPPET` from `sherlang/server` on the client so subsequent SSR requests receive the device timezone cookie (`sherlang_tz`) needed to distinguish VPNs from roaming.
7. **Never leak detection reasoning to users:**
   - `r.reasons` is for logs and debugging only. Never tell visitors *"We noticed your Ukrainian keyboard and VPN"* — always use `r.prompt`'s neutral native strings (built-in for 60+ languages).
8. **Wire telemetry when analytics/observability exists in the project:**
   - If the host project already uses PostHog, GA4, Plausible, Umami, Mixpanel, Amplitude, Segment, Sentry, or OpenTelemetry (or the user asks for analytics), follow [references/telemetry.md](./references/telemetry.md) to emit privacy-safe verdict/popup events (`sherlang_detected`, `sherlang_prompt_shown`, `sherlang_language_chosen`, `sherlang_prompt_dismissed`) without leaking IPs, typed chars, or bot noise.

## Phase 4: Adapt the Popup Style to the Host Site (Mandatory)

Never leave the default purple `#5b2bd6` card sitting on a site with a different palette, font, corner radius, or dark theme. Read [references/popup-styling.md](./references/popup-styling.md) for full patterns and choose the highest tier that fits the project:

- **Tier 1 — Styled Shadow DOM (`showPrompt`, vanilla/static sites):**
  Read the site's live design tokens from `getComputedStyle(document.documentElement)` (so manual dark/light toggles work too!) and pass `{ accent, onAccent, paper, ink, font, position }` to `showPrompt`. Use `position: 'bottom'` for non-intrusive floating cards on content/SaaS sites, or `'center'` for focused first-visit modals.
- **Tier 2 — Themed React `<LanguagePrompt>`:**
  Map `--sherlang-accent`, `--sherlang-on-accent`, `--sherlang-paper`, `--sherlang-ink`, `--sherlang-font` directly to the site's existing CSS variables so light/dark switching stays automatic.
- **Tier 3 — Bespoke Native UI (Recommended for Tailwind / shadcn / Design-System sites):**
  Pass `prompt={false}` to `<SherlangProvider>` and render `<LanguagePrompt render={({ prompt, pick, remember, setRemember, all }) => ...} />` (or build a native Vue/Svelte/vanilla component from `result.prompt`) using the site's own buttons, card surfaces, borders, radii, shadows, typography, and motion tokens.

### Non-Negotiable Popup Accessibility & UX Checklist
- [ ] Dialog semantics: `role="dialog"`, `aria-modal`, `aria-labelledby`, `Escape` dismisses, focus moves to first option on open and restores on close.
- [ ] Mixed-script safety: `lang={prompt.lang}` and `dir={prompt.dir}` on the dialog; `lang={o.tag}` and `dir={o.dir}` on every language option button.
- [ ] Contrast verified: primary (lead) button text (`onAccent` on `accent`) and muted subtitle meet WCAG AA (>= 4.5:1) in **both** light and dark themes.
- [ ] Endonyms only (`o.label`), zero flags; `"Remember my choice"` checkbox wired; `"Other languages"` expands `all` minus shown options (auto-expanded when `prompt.showAll` is true, e.g., Tor/RFP).
- [ ] `prefers-reduced-motion: reduce` disables entrance animations.
- [ ] Dismissing closes for the current session without nagging again on every route change.

## Phase 5: Verify Integration End-to-End

Before finishing, verify all four paths:

1. **Build & type-check:** Run the project's build/typecheck (`npm run build`, `tsc --noEmit`) and confirm zero broken imports or SSR crashes (`window`/`document` guarded).
2. **Unsure visitor test (popup visible & styled):** Temporarily simulate an ambiguous visitor (or clear `sherlang:choice` + `sherlang_lang` and pass test `signals` like `{ languages: ['pl-PL', 'pl', 'uk'], layouts: ['pl', 'uk'], timezone: 'Europe/Warsaw', ip: { country: 'PL', type: 'residential' } }`). Confirm the popup matches the site's light and dark themes, fonts, borders, and contrast.
3. **Persistence & URL override test:** Pick a language in the popup → reload → confirm no popup reappears and `sherlang_lang` cookie + `localStorage['sherlang:choice']` are set. Open `?lang=<other>` → confirm URL wins and `r.suggest` behaves cleanly.
4. **Bot test:** Confirm `analyze({ userAgent: 'Googlebot/2.1' }, { supported, default })` returns `source: 'bot'`, `ask: false`, `language: default`.
