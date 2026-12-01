<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-en-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/hero-en-light.svg">
  <img src="assets/readme/hero-en-dark.svg" alt="Sherlang — Every visitor gets the language they actually read, even abroad, even behind a VPN." width="840">
</picture>

<p><strong>English</strong> · <a href="README.ru.md">Русский</a></p>

<p>
  <a href="https://annenkovlabs.github.io/sherlang/"><img src="https://img.shields.io/badge/live%20lab-open-6239ba?style=flat-square" alt="Live lab: open"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/release-v1.0.0-8b5cf6?style=flat-square" alt="Release: v1.0.0"></a>
  <img src="https://img.shields.io/badge/tests-38%20passing-4fd1a5?style=flat-square" alt="Tests: 38 passing">
  <img src="https://img.shields.io/badge/size-58%20KB%20%C2%B7%200%20deps-24242b?style=flat-square" alt="Size: 58 KB gzip, 0 dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6c7382?style=flat-square" alt="MIT License"></a>
</p>

<p><strong>Plain GeoIP shows a Ukrainian in Warsaw a Polish page, and someone on a US VPN an English one.</strong><br>
Sherlang reads the person instead — browser languages, installed keyboards, typed script letters, the device clock, real diaspora data, and 25 IP mirrors. Sure? It switches silently. Unsure? It asks in their most likely language.</p>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/glance-en-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/glance-en-light.svg">
  <img src="assets/readme/glance-en-dark.svg" alt="Sherlang at a glance: 148 languages, 1,515 diasporas across 250 countries, 25 IP mirrors, 58 KB gzip with 0 dependencies. Covers asymmetric literacy, diasporas not borders, VPNs/relays/Starlink/Tor, keyboards that talk, and asking instead of guessing." width="840">
</picture>

</div>

<details>
<summary>Text overview of the hero banner and key numbers (accessible version)</summary>

- **Headline numbers:** `148` languages with endonyms and smart fallbacks · `1,515` diaspora routes across `250` countries · `25` IP mirrors with parallel quorum and failover · `58 KB` gzipped with all world data and `0` runtime dependencies.
- **Asymmetric literacy:** Ukrainians read Russian, Russians rarely read Ukrainian — so `ru + uk` keyboards mean Ukrainian, while `ru` alone means Russian.
- **Diasporas, not borders:** ~1M Ukrainians in Poland, Turks in Berlin, Brazilians in Lisbon, Belarusians in Vilnius.
- **Sees through VPNs:** Datacenter exits, clocks set to match the VPN, iCloud Private Relay, Starlink gateways, roaming SIMs, and Tor are read honestly.
- **Keyboards that talk:** Installed layouts plus telltale typed letters (`ї`, `ы`, `ą`, `ß`) — never the text itself, never password or card fields.
- **Asks, never guesses:** Under 80% confidence, shows a clean two-option card written in the visitor's most likely language.

</details>

| | | |
| :--- | :--- | :--- |
| **[Before vs After](#before-vs-after)**<br>One Ukrainian in Warsaw, two completely different outcomes — real engine output. | **[Three Visitors, One US Clock](#three-visitors-one-us-clock)**<br>Same VPN datacenter, same timezone — how a single keyboard key flips the verdict. | **[20 Real Cases](#the-cases)**<br>Expats, VPNs, Starlink, roaming SIMs, and bots — tested against plain GeoIP. |
| **[Live Passport Lab](#try-it-live-the-passport-lab)**<br>Open 20 staged travellers or click **Use my device** right in your browser. | **[How It Thinks](#how-it-thinks)**<br>The five human rules that beat every IP-to-language lookup table. | **[Quick Start](#quick-start)**<br>Five lines in JS, one `<script>` tag without a bundler, plus AI agent skills. |

<br>

## Before vs After

Same visitor, same second. Plain GeoIP looks up an Orange Polska IP, stamps **Polski**, and stops thinking. Sherlang spots the Ukrainian layout next to Polish, weighs the ~1M Ukrainian diaspora in Poland, treats Polish as the country's language rather than the person's comfort zone, and asks politely — **in Ukrainian**:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/before-after-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/before-after-en-light.svg">
    <img src="assets/readme/before-after-en-dark.svg" alt="Side-by-side comparison for a Ukrainian in Warsaw. Plain GeoIP forces Polski. Sherlang outputs Українська 62% vs Polski 31%, separates Origin Ukraine 86% from Now in Poland 100%, and asks in Ukrainian: Оберіть мову." width="840">
  </picture>
</p>

<details>
<summary>Exact input signals and raw engine verdict</summary>

```js
analyze({
  languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'],
  layouts: ['pl', 'uk'],
  timezone: 'Europe/Warsaw',
  ip: { country: 'PL', type: 'residential', org: 'Orange Polska S.A.', asn: 5617 },
}, { supported: ['en', 'uk', 'ru', 'pl', 'de'] });

// language:   'uk', confidence: 0.62, ask: true
// options:    Українська 62% · Polski 31%
// origin:     Ukraine 86% · Poland 14%      location: Poland 100%
// reasons:    Keyboard: pl, uk → Ukraine ×13 vs Poland
//             Browser languages pl-PL, pl, uk, en-US, en → Ukraine ×11 vs Poland
//             Polski is the local language of Poland: readable, rarely the comfort zone
```

</details>

### Three Visitors, One US Clock

The hardest traffic on the internet: US IP, US device clock, and nothing useful in the browser language list. Plain GeoIP forces English on all three. A VPN subscription can fake your IP and timezone — it cannot hide the keyboard installed on your laptop. And because language knowledge is asymmetric, adding a single **`Ї`** key flips the entire verdict:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/vpn-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/vpn-en-light.svg">
    <img src="assets/readme/vpn-en-dark.svg" alt="Three US-clock visitors. 01: M247 US VPN with EN+RU keys outputs Русский 86% AUTO. 02: Same M247 US VPN with EN+RU+UK keys flips to Українська 83% AUTO. 03: Home Comcast US IP with English browser and EN+RU+UK keys respects their browser choice and asks EN 49% vs UK 45%." width="840">
  </picture>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-cases-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-cases-en-light.svg">
    <img src="assets/readme/strip-cases-en-dark.svg" alt="THE CASES — Real engine output on 20 travellers plain GeoIP gets wrong" width="840">
  </picture>
</p>

## The Cases

Every bar and number below is live output from `analyze()` on the 20 built-in lab travellers — locked down by `npm test` (`38/38` green):

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/impact-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/impact-en-light.svg">
    <img src="assets/readme/impact-en-dark.svg" alt="Real benchmark across 20 lab cases: Expats & diaspora visitors 6/6 right; VPN & datacenter visitors 5/5 right; Starlink & roaming SIMs 94-99% location accuracy; Runtime speed ~12 ms per visit in 58 KB gzip with 0 dependencies." width="840">
  </picture>
</p>

| Visitor | Plain GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Ukrainian in Warsaw** (`pl-PL` browser, `pl + uk` keys, Orange Polska) | Forces Polish | Asks **Українська 62%** / Polski 31% *(origin UA 86%, in PL 100%)* |
| **Russian on a US VPN** (M247 datacenter, New York clock, `ru` keys) | Forces English | **Русский 86%**, switches automatically |
| **Ukrainian on the same VPN** (same clock, `ru + uk` keys) | Forces English | **Українська 83%**, switches automatically *(origin UA 90%)* |
| **Starlink near the front** (gateway in Poland, Kyiv clock) | Forces Polish | **Українська 89%**, knows they are in Ukraine *(94%)* |
| **Moscow behind Aeza** (Dutch datacenter owned by a Russian host) | Forces Dutch | **Русский 92%**, knows they are in Russia *(100%)* |
| **Tehran behind Hetzner NL** (Dutch datacenter, Persian browser & keys) | Forces Dutch | **فارسی 92%**, switches automatically |
| **Brazilian in Lisbon** (`pt-BR` browser, Portuguese residential IP) | Forces pt-PT | Asks **Português (BR) 73%** / pt-PT 18% |
| **Taipei** (`zh-TW` browser, Zhuyin layout) | Generic "Chinese" | **繁體中文 92%**, never falls back to Simplified |

<details>
<summary><strong>All 20 lab travellers side-by-side with plain GeoIP</strong></summary>

| Visitor | Plain GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Ukrainian in Warsaw** (`pl-PL`, `pl + uk`, Orange Polska) | Polish | Asks **Українська 62%** / Polski 31% *(origin UA 86%)* |
| **Ukrainian at home in Chicago** (Comcast, `en-US`, `ru + uk`) | English | Asks **English 49%** / Українська 45% *(respects chosen EN browser)* |
| **Belarusian in Vilnius** (Russian browser & keys, Lithuanian IP) | Lithuanian | **Русский 89%** *(origin Belarus 61%, in Lithuania 99%)* |
| **Brazilian in Lisbon** (`pt-BR`, Portuguese residential IP) | pt-PT | Asks **pt-BR 73%** / pt-PT 18% |
| **Turkish-German in Berlin** (`de-DE, tr`, `de + tr`, Telekom) | German | Asks **Deutsch 49%** / Türkçe 47% |
| **Indian in Dubai** (`en-IN, hi`, UAE residential IP) | Arabic | **English 100%** *(origin India 98%, in UAE 100%)* |
| **Russian on a US VPN** (M247 datacenter, NY clock, `ru`) | English | **Русский 86%**, auto |
| **Ukrainian on the same VPN** (M247 datacenter, NY clock, `ru + uk`) | English | **Українська 83%**, auto *(origin UA 90%)* |
| **Moscow behind Aeza** (Dutch datacenter of a Russian host) | Dutch | **Русский 92%**, physically in Russia 100% |
| **Shanghai behind AWS US** (US datacenter, Shanghai clock) | English | **简体中文 98%**, auto |
| **Tehran behind Hetzner NL** (Dutch datacenter, Persian clues) | Dutch | **فارسی 92%**, auto |
| **iCloud Private Relay** (Safari, Germany) | Sometimes wrong city | **Deutsch 99%** — a relay keeps the region honest, not a VPN |
| **Tor Browser** (all signals spoofed to `en-US` / `UTC`) | Exit-node language | Never guesses — opens the chooser with the full language list |
| **Russian-speaking Kyivan** (`ru-RU`, `ru + uk`, Kyivstar) | Ukrainian | Asks **Українська 43%** / Русский 41% |
| **Almaty** (`ru-RU, kk`, `ru + kk`, Kazakhtelecom) | Kazakh | Asks **Русский 73%** / Қазақша 24% |
| **Russian-speaking Rigan** (`ru, lv`, `ru`, Latvian IP) | Latvian | **Русский 88%**, auto *(respects explicit Russian choice)* |
| **Taipei** (`zh-TW`, Zhuyin layout) | "Chinese" | **繁體中文 92%**, never Simplified |
| **Roaming SIM** (Kyivstar UA IP, Warsaw clock) | Ukrainian by luck | **Українська 88%**, knows they are physically in Poland 99% |
| **Starlink near the front** (Poland gateway, Kyiv clock) | Polish | **Українська 89%**, physically in Ukraine 94% |
| **Googlebot** (US AWS datacenter, crawler UA) | Whatever | Default language quietly — zero popup, zero redirect |

</details>

<br>

## Try It Live: The Passport Lab

Open the interactive [Passport Lab](https://annenkovlabs.github.io/sherlang/) to stage any of the 20 travellers, toggle keyboards and VPNs in real time, or hit **Use my device** to see what Sherlang deduces from your own browser (or run it locally with `npm run demo`):

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/lab-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/readme/lab-light.svg">
      <img src="assets/readme/lab-dark.svg" alt="Sherlang interactive Passport Lab showing traveller clues on the left page and live verdict stamp on the right page" width="840">
    </picture>
  </a>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-think-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-think-en-light.svg">
    <img src="assets/readme/strip-think-en-dark.svg" alt="HOW IT THINKS — Five human rules that beat IP-to-language lookup tables" width="840">
  </picture>
</p>

## How It Thinks

Every visitor is scored across pairs of **(where they are from × where they are right now)** using real diaspora counts, network classification, and five human rules that no IP table understands:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/rules-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/rules-en-light.svg">
    <img src="assets/readme/rules-en-dark.svg" alt="Five rules mapping what breaks plain GeoIP to how Sherlang reads the person: 01 Asymmetric literacy, 02 Diasporas not borders, 03 Factory-default English, 04 VPNs/relays/Starlink, 05 Missing and sensitive locales." width="840">
  </picture>
</p>

IP and clock are always judged together. A datacenter IP whose clock matches the exit city is still a datacenter VPN; a roaming SIM points home while its clock gives away the current country; iCloud Private Relay preserves the real region; and a Dutch server owned by a Russian host (like Aeza) is recognized for what it is.

<br>

## The Smart Chooser

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/popup-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/popup-light.svg">
  <img align="right" width="320" src="assets/readme/popup-dark.svg" alt="Sherlang Shadow-DOM language chooser card in Ukrainian: Оберіть мову, Українська, Polski, remember my choice, other languages.">
</picture>

When confidence is **80% or higher**, Sherlang switches immediately and gets out of the way.

Below **80%**, it refuses to gamble. It opens a compact two-option card written **in the visitor's most likely language**, adds their native language if it slipped outside the top two, and saves their click to both `localStorage` and a cookie.

An explicit click — or `?lang=` in the URL — always overrides every signal.

The built-in card renders inside **Shadow DOM** across **67 languages** (matching light or dark mode automatically), so your site CSS can never break it and it can never break yours. Want your own design instead? Every `analyze()` result already includes translated `title`, `subtitle`, and `options` in `result.prompt`.

<br clear="right">

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-ship-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-ship-en-light.svg">
    <img src="assets/readme/strip-ship-en-dark.svg" alt="BUILT TO SHIP — Browser, React, Next.js, Cloudflare Workers, Express and one script tag" width="840">
  </picture>
</p>

## Everything Else You Expect (Yes, It's Built In)

No plugin zoo, no paid GeoIP subscription required — one zero-dependency package from browser to edge:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/builtin-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/builtin-en-light.svg">
    <img src="assets/readme/builtin-en-dark.svg" alt="Built-in architecture hub connecting the central analyze() core (0 deps, 58 KB) to Frameworks & Edge (React, Next.js, Cloudflare, Express, One script, SSR-safe), Signals & Network (25 IP mirrors, 7 CDN headers, Keyboards, Typed letters, Quorum, Circuit breaker), Smart Chooser UI (Shadow DOM, 67 languages, Light & Dark, ?lang= override, Remembers, No flags), and Safe by Default (Calm with bots, Tor & RFP, 0 dependencies, TypeScript, 38 tests, MIT)." width="840">
  </picture>
</p>

## Quick Start

Install straight from GitHub:

```bash
npm i github:AnnenkovLabs/sherlang
```

Five lines in the browser:

```js
import { analyze, collectBrowserSignals, readLayoutMap, lookupIP, showPrompt } from 'sherlang';

const signals = {
  ...collectBrowserSignals(),
  layouts: [await readLayoutMap()].filter(Boolean),
  ip: await lookupIP({ timeout: 2500 }).catch(() => null),
};
const r = analyze(signals, { supported: ['en', 'uk', 'ru', 'pl'], default: 'en' });

if (r.ask) showPrompt(r, { onChoose: (tag) => setLanguage(tag) });
else setLanguage(r.language);
```

No bundler? Drop in one script tag:

```html
<script src="https://cdn.jsdelivr.net/gh/AnnenkovLabs/sherlang@main/dist/sherlang.iife.js"></script>
<script>
  const r = Sherlang.analyze({
    languages: navigator.languages,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
</script>
```

Ready-to-paste examples for **React**, **Next.js middleware**, **Cloudflare Workers**, and **Express** live in [`examples/`](examples); full TypeScript definitions ship in [`types/`](types).

<details>
<summary>What <code>analyze()</code> returns</summary>

```js
{
  language: 'uk',
  confidence: 0.62,
  ask: true,
  options: [
    { tag: 'uk', label: 'Українська', p: 0.62 },
    { tag: 'pl', label: 'Polski', p: 0.31 },
  ],
  prompt: {
    lang: 'uk',
    title: 'Оберіть мову',
    subtitle: 'Виберіть ту, якою вам зручніше',
    options: [/* … */],
  },
  origin: [{ country: 'UA', p: 0.86 }, { country: 'PL', p: 0.14 }],
  location: [{ country: 'PL', p: 1 }],
  network: { type: 'residential', anonymized: 0.001, asn: 5617, reasons: [/* … */] },
  reasons: [{ kind: 'kbd', text: 'Keyboard: pl, uk → Ukraine ×13 vs Poland' }, /* … */],
}
```

</details>

### AI Agent Skills

Two ready-to-install [Agent Skills](https://agentskills.io) ship right inside [`skills/`](skills):

```bash
npx skills add AnnenkovLabs/sherlang
```

- **[`sherlang-integrate`](skills/sherlang-integrate/SKILL.md)** — wires Sherlang cleanly into Vanilla HTML, React, Next.js, Vue, Svelte, Astro, Express, or Cloudflare Workers, styling the language chooser to match your design system.
- **[`sherlang-translate`](skills/sherlang-translate/SKILL.md)** — translates websites and UI copy into natural human language without textbook stiffness, plus a zero-dependency locale validator.

<br>

## When the Network Lies & Privacy

- **Works even with no IP.** Browser languages, keyboards, and the clock still decide — offline, inside iframes, in SSR, and in strict single-language browsers (Safari, Brave).
- **25 IP mirrors, one fast answer.** Queried in parallel with a 2.5 s timeout, merged by quorum, with broken mirrors benched by a circuit breaker and results cached for the session.
- **Zero third-party calls on the server.** Reads native geo headers from Cloudflare, Vercel, CloudFront, Netlify, App Engine, Akamai, and Fastly straight off the request.
- **GDPR & privacy first.** Prefer your own server or CDN headers over public IP mirrors (and note it in your privacy policy). Zero WebRTC leaks, zero fingerprinting tricks, and typed-letter detection only counts script characters — never reading text, never touching password or card inputs.

<br>

## Documentation & Links

| Document | What's Inside |
| :--- | :--- |
| **[Live Passport Lab](https://annenkovlabs.github.io/sherlang/)** | Interactive browser sandbox with all 20 cases + **Use my device** mode |
| **[skills/](skills)** | Agent skills for integrating Sherlang and translating sites naturally |
| **[examples/](examples)** | React, Next.js middleware, Cloudflare Worker, Express, and plain HTML |
| **[types/](types)** | TypeScript definitions for core, React, and server entry points |
| **[CHANGELOG.md](CHANGELOG.md)** | Release history, version by version |
| **[CONTRIBUTING.md](CONTRIBUTING.md)** | Where the world datasets live and how to add a new rule with a test |
| **[scripts/readme-art.py](scripts/readme-art.py)** | Regenerates every dark/light EN/RU diagram on this page |
| **[README.ru.md](README.ru.md)** | Full native Russian edition |

---

<div align="center">

Built by **[Oleksandr Annenkov](https://annenkov.me)** · Made in Kharkiv · Licensed under **[MIT](LICENSE)**

</div>
