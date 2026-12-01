# Framework Integration Blueprints

Use the blueprint matching the target codebase. Adapt imports and locale lists to the project's actual files.

## 1. Next.js (App Router Middleware + Client Handoff)

Zero third-party IP calls on Vercel/Cloudflare — `analyzeRequest` reads CDN geo headers + `sherlang_lang` / `sherlang_tz` cookies directly.

### `middleware.ts`
```ts
import { NextResponse, type NextRequest } from 'next/server';
import { analyzeRequest } from 'sherlang/server';

const SUPPORTED = ['en', 'uk', 'pl', 'de'];
const DEFAULT_LOCALE = 'en';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (SUPPORTED.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    return NextResponse.next();
  }

  const r = await analyzeRequest(req, { supported: SUPPORTED, default: DEFAULT_LOCALE });

  // Never redirect search crawlers — hreflang handles indexing.
  if (r.bot) return NextResponse.next();

  // Confident verdict -> route immediately.
  if (!r.ask) {
    return NextResponse.redirect(new URL(`/${r.language}${pathname}${req.nextUrl.search}`, req.url));
  }

  // Unsure -> render default/likely locale and let client refine with keyboard + show styled popup.
  const res = NextResponse.next();
  res.headers.set('x-sherlang-ask', r.options.map((o) => o.tag).join(','));
  return res;
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
```

### Root `layout.tsx` (Timezone Cookie Snippet)
Inject `TIMEZONE_COOKIE_SNIPPET` so subsequent SSR requests know the device timezone (essential for VPN vs roaming accuracy on the server):

```tsx
import { TIMEZONE_COOKIE_SNIPPET } from 'sherlang/server';
import { isRtl, langKey } from 'sherlang';

export default function RootLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  const locale = params.locale || 'en';
  return (
    <html lang={locale} dir={isRtl(langKey(locale)) ? 'rtl' : 'ltr'}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TIMEZONE_COOKIE_SNIPPET }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### Client Handoff (`SherlangClient.tsx`)
On the client, run `useSherlang` (passing `respectUrl: false` ONLY on the root unprefixed page if you want the popup to appear, or leave default `respectUrl: true` on localized routes so `r.suggest` nudges gently without overriding an explicit link). When the user picks a language in your styled popup, `choose(tag, { remember })` sets `sherlang_lang` cookie and then `router.replace(\`/\${tag}\${pathWithoutLocale}\`)`.

---

## 2. React / Vite SPA (with `i18next` or Custom Dictionary)

```tsx
import { useEffect } from 'react';
import { SherlangProvider, useLanguage } from 'sherlang/react';
import { isRtl, langKey } from 'sherlang';
import i18n from './i18n';
import { SiteLanguagePopup } from './SiteLanguagePopup';

const SUPPORTED = ['en', 'uk', 'ru', 'pl'];

function LanguageSync() {
  const { language } = useLanguage();
  useEffect(() => {
    if (!language) return;
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl(langKey(language)) ? 'rtl' : 'ltr';
    if (i18n.language !== language) i18n.changeLanguage(language);
  }, [language]);
  return null;
}

export function App({ children }: { children: React.ReactNode }) {
  return (
    // prompt={false} disables default unstyled modal so our site-adapted popup renders instead.
    <SherlangProvider supported={SUPPORTED} default="en" ip prompt={false}>
      <LanguageSync />
      <SiteLanguagePopup />
      {children}
    </SherlangProvider>
  );
}
```

For a header/footer manual language switcher:
```tsx
import { endonym } from 'sherlang';
import { useLanguage } from 'sherlang/react';

export function LanguageSwitcher({ supported }: { supported: string[] }) {
  const { language, choose } = useLanguage();
  return (
    <select
      aria-label="Language"
      value={language || supported[0]}
      onChange={(e) => choose(e.target.value, { remember: true })}
    >
      {supported.map((tag) => (
        <option key={tag} value={tag} lang={tag}>
          {endonym(tag)}
        </option>
      ))}
    </select>
  );
}
```

---

## 3. Vue / Svelte / Astro / Vanilla ESM (`createSherlang`)

Use `createSherlang()` for full lifecycle control, keyboard observation, and reactive updates:

```js
import { createSherlang, showPrompt, isRtl, langKey } from 'sherlang';

const sherlang = createSherlang({
  supported: ['en', 'uk', 'pl', 'de'],
  default: 'en',
  ip: true, // or { cloudflareSelf: true } or { endpoint: '/api/geo' }
});

let popupHandle = null;
let dismissed = false;

function syncPage(r) {
  document.documentElement.lang = r.language;
  document.documentElement.dir = isRtl(langKey(r.language)) ? 'rtl' : 'ltr';
  setSiteLocale(r.language); // your app's locale setter

  if (r.ask && !dismissed && !popupHandle) {
    popupHandle = showPrompt(r, {
      ...readSiteTheme(), // see references/popup-styling.md
      position: 'bottom',
      onChoose: (tag, { remember }) => {
        popupHandle = null;
        sherlang.choose(tag, { remember });
      },
      onDismiss: () => {
        popupHandle = null;
        dismissed = true;
      },
    });
  }
}

const offChange = sherlang.on('change', (next) => {
  // Don't rip focus away if visitor is actively typing in an input
  const typing = document.activeElement?.matches?.('input, textarea, [contenteditable]');
  if (typing && next.ask && !popupHandle) {
    document.activeElement.addEventListener('blur', () => syncPage(sherlang.result), { once: true });
    return;
  }
  syncPage(next);
});

await sherlang.detect();
const stopKeyboard = sherlang.observe(); // cleans up on unmount: stopKeyboard(); offChange(); sherlang.destroy();
```

---

## 4. Express / Node & Cloudflare Workers

### Express / Node
```js
import express from 'express';
import { analyzeRequest, TIMEZONE_COOKIE_SNIPPET } from 'sherlang/server';

const app = express();
app.get('*', async (req, res) => {
  const r = await analyzeRequest(req, {
    supported: ['en', 'uk', 'pl'],
    default: 'en',
    // Optional if not behind a CDN that sends geo headers:
    // lookup: { providers: ['ipapicom', 'geojs'] },
  });
  res.locals.sherlang = r;
  res.locals.tzSnippet = TIMEZONE_COOKIE_SNIPPET;
  // Render page with r.language; pass r.prompt to client if r.ask && !r.bot
});
```

### Cloudflare Workers
`analyzeRequest(request, ...)` automatically detects `request.cf` (country, ASN, AS organization, timezone) with zero extra calls:

```js
import { analyzeRequest } from 'sherlang/server';

export default {
  async fetch(request) {
    const r = await analyzeRequest(request, { supported: ['en', 'uk', 'pl', 'de'], default: 'en' });
    // Route or render using r.language / r.ask / r.bot
  },
};
```

---

## 5. Production Tuning: Privacy, Audience Priors & Policy

- **GDPR / Zero third-party IP calls:** Prefer CDN headers via `sherlang/server`, `ip: { cloudflareSelf: true }` (hits your own `/cdn-cgi/trace`), or your own same-origin endpoint `ip: { endpoint: '/api/geo' }` returning `{ country, timezone, asn, org }`.
- **Audience priors (huge accuracy win for regional products):** If your traffic is mostly from specific countries, pass `audience`:
  ```js
  { supported: ['en', 'uk', 'pl', 'de'], audience: { UA: 5, PL: 3, DE: 2, '*': 1 } }
  ```
- **Policy thresholds (defaults rarely need changing):**
  - `autoThreshold: 0.8` — switch silently above 80% confidence.
  - `minAlternative: 0.08` — hide unlikely buttons below 8%.
  - `maxOptions: 2` — keep chooser focused (2 buttons + "Other languages").
  - `suggestThreshold: 0.85` — URL-override suggestion threshold.
  - `identityOption: true` — preserve the visitor's home community language in the chooser when plausible.
- **Ignore sensitive inputs:** Password fields, `autocomplete="cc-*"`, and `autocomplete="one-time-code"` are ignored automatically; add `data-sherlang-ignore` to any custom sensitive input.
