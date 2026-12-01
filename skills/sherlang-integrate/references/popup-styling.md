# Adapting the Sherlang Language Popup to Match Any Site

A language chooser that looks bolted-on breaks trust immediately. Extract the host site's real design tokens first, then apply the matching integration tier.

## Step 1: Audit the Host Site's Design Tokens

Before writing popup styles, inspect the host project's stylesheets (`globals.css`, `theme.css`, `tokens.css`, `tailwind.config.*`) and record these 7 properties:

1. **Surface (`paper`) & backdrop:** Page/card background (`--background`, `--card`, `--surface`) and whether modals use dim blur, subtle scrim, or no backdrop (`position: 'bottom'`).
2. **Text (`ink`) & muted text:** Primary foreground (`--foreground`, `--text`) and secondary/muted foreground (`--muted-foreground`).
3. **Brand accent (`accent` & `onAccent`):** Primary button background and its accessible text color (check contrast >= 4.5:1 — light brand accents like yellow/lime/cyan need dark `onAccent`, NOT `#ffffff`).
4. **Typography (`font`):** Primary UI font stack (`--font-sans` or `body` computed `font-family`) and heading weight/tracking.
5. **Shape & surface language:** Border radius (`0px` brutalist, `6–8px` crisp SaaS/Linear, `16–24px` friendly consumer), hairline border (`1px solid var(--border)`), shadow depth, or frosted glass.
6. **Theme switching mechanism:** System-only `prefers-color-scheme`, class toggle (`.dark`), attribute (`[data-theme="dark"]`), or fixed dark/light site.
7. **Placement fit:**
   - `bottom` (floating card at bottom-center or bottom-right, no blocking backdrop) — best for editorial sites, docs, SaaS dashboards, and keyboard-triggered late prompts.
   - `center` (modal dialog with dimmed backdrop) — best for multi-region storefronts or landing pages where reading the wrong language immediately hurts conversion.

---

## Tier 1: Zero-Dependency Styled `showPrompt` (Shadow DOM)

`showPrompt()` isolates its CSS inside a Shadow DOM and reads five internal CSS custom properties (`--sl-accent`, `--sl-on-accent`, `--sl-paper`, `--sl-ink`, `--sl-font`) exclusively from the JS options you pass.

**Key gotcha:** Because Shadow DOM does not automatically adopt arbitrary host token names, read the host site's live computed tokens right before calling `showPrompt()` so manual dark/light toggles are always respected:

```js
import { createSherlang, showPrompt, isRtl, langKey } from 'sherlang';

function readSiteTheme() {
  const cs = getComputedStyle(document.documentElement);
  const bodyCs = getComputedStyle(document.body);
  const pick = (...vars) => vars.map((v) => cs.getPropertyValue(v).trim()).find(Boolean);

  return {
    paper: pick('--card', '--surface', '--bg-elevated', '--bg') || bodyCs.backgroundColor,
    ink: pick('--card-foreground', '--foreground', '--text-primary', '--text') || bodyCs.color,
    accent: pick('--primary', '--accent', '--brand') || '#18181b',
    onAccent: pick('--primary-foreground', '--on-accent', '--brand-fg') || '#ffffff',
    font: bodyCs.fontFamily,
  };
}

const sherlang = createSherlang({ supported: ['en', 'uk', 'pl', 'de'], default: 'en', ip: true });

function applyLanguage(tag) {
  document.documentElement.lang = tag;
  document.documentElement.dir = isRtl(langKey(tag)) ? 'rtl' : 'ltr';
  // Wire your i18n loader / dictionary swap here
}

const r = await sherlang.detect();
applyLanguage(r.language);

if (r.ask) {
  showPrompt(r, {
    ...readSiteTheme(),
    position: 'bottom', // or 'center'
    onChoose: (tag, { remember }) => {
      sherlang.choose(tag, { remember }); // persists to localStorage + sherlang_lang cookie
      applyLanguage(tag);
    },
  });
}
```

**Note:** If the site uses Tailwind v4 / CSS custom properties with raw RGB/HSL triplets (e.g. `--primary: 222.2 47.4% 11.2%`), wrap them (`hsl(var(--primary))`) or resolve them via a temporary computed element rather than passing raw triplets to `showPrompt`.

---

## Tier 2: CSS-Token Themed React `<LanguagePrompt>`

`<LanguagePrompt>` renders in Light DOM and reads `--sherlang-*` variables. Map them directly to your existing design tokens in your global stylesheet so dark mode updates automatically:

```css
:root {
  --sherlang-paper: var(--card, #ffffff);
  --sherlang-ink: var(--foreground, #111827);
  --sherlang-accent: var(--primary, #111827);
  --sherlang-on-accent: var(--primary-foreground, #ffffff);
  --sherlang-font: var(--font-sans, system-ui, sans-serif);
}
```

> **Dark mode warning:** The default `<LanguagePrompt>` inline styles use `rgba(0,0,0,.14)` borders for secondary buttons, which disappear on dark surfaces. For dark sites or custom radii/borders/Tailwind projects, always prefer **Tier 3 (`render` prop)**.

---

## Tier 3: Bespoke Native Component (Recommended for Tailwind / shadcn / Custom Design Systems)

Pass `prompt={false}` to `<SherlangProvider>` and draw the popup with the site's exact components and Tailwind/CSS tokens using `useLanguage()` (or `<LanguagePrompt render={...} />`).

Notice `LanguagePrompt`'s `render` callback receives `{ prompt, pick, remember, setRemember, all }` — pull `dismiss` directly from `useLanguage()`:

```jsx
import { useEffect, useRef, useState } from 'react';
import { SherlangProvider, LanguagePrompt, useLanguage } from 'sherlang/react';

export function SiteLanguagePopup() {
  const { prompt, candidates, choose, dismiss } = useLanguage();
  const [expanded, setExpanded] = useState(Boolean(prompt?.showAll));
  const leadRef = useRef(null);

  useEffect(() => {
    if (!prompt) return;
    setExpanded(Boolean(prompt.showAll));
    const prev = document.activeElement;
    leadRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && dismiss();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [prompt, dismiss]);

  if (!prompt) return null;

  return (
    <LanguagePrompt
      prompt={prompt}
      all={candidates}
      onChoose={choose}
      onDismiss={dismiss}
      render={({ prompt: p, pick, remember, setRemember, all }) => {
        const shown = new Set(p.options.map((o) => o.tag));
        const rest = all.filter((c) => !shown.has(c.tag));

        // Replace classes below with the host site's exact design-system tokens!
        return (
          <div
            className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm pointer-events-auto"
            role="dialog"
            aria-modal="false"
            aria-labelledby="site-lang-title"
            lang={p.lang}
            dir={p.dir}
          >
            <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="site-lang-title" className="text-base font-semibold leading-tight">
                    {p.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{p.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Close"
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 grid gap-2">
                {p.options.map((o, i) => (
                  <button
                    key={o.tag}
                    ref={i === 0 ? leadRef : undefined}
                    type="button"
                    lang={o.tag}
                    dir={o.dir}
                    onClick={() => pick(o.tag)}
                    className={
                      i === 0
                        ? 'flex w-full items-center justify-between rounded-lg bg-primary px-4 py-2.5 text-left text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                        : 'flex w-full items-center justify-between rounded-lg border border-border bg-background px-4 py-2.5 text-left text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    }
                  >
                    <span>{o.label}</span>
                    {i === 0 && <span aria-hidden="true" className="text-xs opacity-70">↵</span>}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <label className="flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 accent-primary"
                  />
                  <span>{p.remember}</span>
                </label>
                {rest.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((v) => !v)}
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    {p.other}
                  </button>
                )}
              </div>

              {expanded && rest.length > 0 && (
                <div className="mt-3 grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto pt-1">
                  {rest.map((c) => (
                    <button
                      key={c.tag}
                      type="button"
                      lang={c.tag}
                      onClick={() => pick(c.tag)}
                      className="rounded-md border border-border px-2.5 py-1.5 text-left text-xs hover:bg-muted"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }}
    />
  );
}
```

## Handling `result.suggest` (Subtle Nudge on URL Overrides)

When a visitor lands on `/en/pricing` or `?lang=en`, Sherlang respects the URL (`ask: false`, `source: 'url'`). If it is >= 85% confident they prefer another language (e.g., `uk`), `result.suggest` is `{ tag: 'uk', label: 'Українська', p: 0.91 }`.

Render a minimal, dismissible inline pill/toast styled with the site's badge or toast tokens — never a blocking modal:

```jsx
function LanguageSuggestion({ result, onSwitch }) {
  const [hidden, setHidden] = useState(false);
  if (!result?.suggest || hidden) return null;
  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm shadow-md">
      <button type="button" lang={result.suggest.tag} onClick={() => onSwitch(result.suggest.tag)} className="font-medium hover:underline">
        {result.suggest.label} →
      </button>
      <button type="button" onClick={() => setHidden(true)} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground">
        ✕
      </button>
    </div>
  );
}
```

## Adapting to Specific Site Aesthetics

Match the popup's micro-details to the host site's visual character:
- **Minimalist / Linear / Vercel-like:** `1px` crisp border (`border-border`), subtle radius (`8–12px`), `bottom` floating card without heavy blur, compact typography, muted secondary outline button.
- **Editorial / Serif / Magazine:** Match display serif on `h2`, generous padding, hairline divider, sharp or softly rounded corners (`4–6px`), warm paper tone.
- **Brutalist / Retro / Terminal:** `0px` radius, `2px` hard border, solid offset shadow, monospace UI font, high-contrast inverted active button.
- **Glassmorphic / Modern consumer:** Translucent `backdrop-blur-md` card matching existing nav/cards, `16–20px` radius, smooth spring entrance (disabled under `prefers-reduced-motion`).
