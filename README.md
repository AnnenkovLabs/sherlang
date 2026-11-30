<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/wordmark-dark.svg">
    <img alt="sherlang · language passport control" src="assets/readme/wordmark-light.svg" width="470">
  </picture>
</p>

<p align="center"><i>Every visitor gets the language they actually read. Even abroad. Even behind a VPN.</i></p>

<p align="center"><b>English</b> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/"><img alt="live lab: open" src="https://img.shields.io/badge/live%20lab-open-6239ba"></a>
  <img alt="version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-30363d">
  <img alt="tests: 38 passing" src="https://img.shields.io/badge/tests-38%20passing-238636">
  <img alt="dependencies: 0" src="https://img.shields.io/badge/dependencies-0-30363d">
  <img alt="gzip: 58 KB with all data" src="https://img.shields.io/badge/gzip-58%20KB%20with%20data-30363d">
  <a href="LICENSE"><img alt="license: MIT" src="https://img.shields.io/badge/license-MIT-6e6a85"></a>
</p>

<p align="center">
  <b>GeoIP shows a Ukrainian in Warsaw a Polish page, and a Russian on a US VPN an English one.</b><br>
  Sherlang reads the person instead: browser languages, keyboards, the clock, 25 IP mirrors, real diaspora numbers and who reads whose language. It switches when it is sure, and asks in their language when it is not.
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
    <img alt="148 languages, 250 countries, 1,515 diaspora routes, 25 IP mirrors, 0 dependencies. Asymmetric knowledge, diasporas, VPN awareness, keyboards that talk, asks instead of guessing." src="assets/readme/hero-light.svg" width="100%">
  </picture>
</p>

<details>
<summary>Text overview of the hero banner (accessible version)</summary>

- **Headline numbers:** `148` languages with endonyms and fallbacks · `250` countries with real language mixes · `1,515` diaspora routes · `25` IP mirrors with quorum and failover · `0` dependencies, 58 KB gzip with all data.
- **Asymmetric knowledge:** Ukrainians read Russian, Russians rarely read Ukrainian, so ru + uk keyboards mean Ukrainian.
- **Diasporas, not borders:** about a million Ukrainians in Poland, Turks in Berlin, Brazilians in Lisbon, Belarusians in Vilnius.
- **VPN-aware:** datacenter exits, clocks set to match, relays, Starlink and Tor are read for what they are.
- **Keyboards that talk:** installed layouts plus the letters people type, never the text itself.
- **Asks instead of guessing:** under 80% sure, a two-option popup written in the likeliest language.

</details>

<br>

| | | |
| :--- | :--- | :--- |
| **[Before vs After](#before-vs-after)**<br>One Ukrainian in Warsaw, two verdicts, real output. | **[Three VPN visitors](#three-vpn-visitors)**<br>Same datacenter, same clock, three different people. | **[The cases](#the-cases)**<br>17 travellers plain GeoIP gets wrong, with exact numbers. |
| **[How it thinks](#how-it-thinks)**<br>Clues, 2,000 suspects, human rules, your site, a verdict. | **[The popup](#the-popup)**<br>Not sure? It asks, in the likeliest language. | **[Quick start](#quick-start)**<br>Five lines in the browser, one tag without a bundler. |

<br>

## Before vs After

Same signals, same second. Plain GeoIP turns an Orange Polska IP into a Polish page and stops thinking. Sherlang notices the Ukrainian layout next to the Polish one, knows how many Ukrainians live in Poland, treats Polish as the language of the country rather than of the person, and asks, in Ukrainian:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/before-after-dark.svg">
    <img alt="Plain GeoIP answers Polski. Sherlang answers Українська 62% and asks between Ukrainian and Polish: pl + uk keyboard, origin Ukraine 86%, now in Poland 100%." src="assets/readme/before-after-light.svg" width="100%">
  </picture>
</p>

<details>
<summary>Exact signals and the raw verdict</summary>

```js
analyze({
  languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'],
  layouts: ['pl', 'uk'],
  timezone: 'Europe/Warsaw',
  ip: { country: 'PL', type: 'residential', org: 'Orange Polska S.A.', asn: 5617 },
}, { supported: ['en', 'uk', 'ru', 'pl', 'de'] });

// language 'uk', confidence 0.62, ask true
// options   Українська 62% · Polski 31%
// origin    Ukraine 86% · Poland 14%        location  Poland 100%
// reasons   Keyboard: pl, uk → Ukraine ×13 vs Poland
//           Browser languages pl-PL, pl, uk, en-US, en → Ukraine ×11 vs Poland
//           Polski is the local language of Poland: readable, rarely the comfort zone
```

</details>

### Three VPN visitors

The hardest visitor on the internet: the IP says New York, the clock says New York, and the browser lists nothing useful. Plain GeoIP answers English three times. The keyboard is the one witness a VPN subscription cannot buy, and knowledge is asymmetric, so a Ukrainian layout flips the verdict while a Russian one alone does not:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/vpn-dark.svg">
    <img alt="Three visitors with a New York clock. M247 datacenter and ru keyboard: Русский 86%. Same datacenter with ru + uk: Українська 83%. Home Comcast IP with ru + uk: Українська 83%. Plain GeoIP says English to all three." src="assets/readme/vpn-light.svg" width="100%">
  </picture>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-cases-dark.svg">
    <img alt="" src="assets/readme/divider-cases-light.svg" width="100%">
  </picture>
</p>

## The cases

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cases-dark.svg">
    <img alt="Eight verdict stamps: Українська 62% ask (Ukrainian in Warsaw), Русский 86% (Russian on a US VPN), 繁體中文 92% (Taipei), فارسی 92% (Tehran behind Hetzner), Українська 89% (Starlink near the front), Português pt-BR 73% ask (Brazilian in Lisbon), Русский 92% (Moscow behind Aeza), Deutsch 99% (iCloud Private Relay)." src="assets/readme/cases-light.svg" width="100%">
  </picture>
</p>

Every stamp is the engine's real output on a case file you can open in the [lab](https://annenkovlabs.github.io/sherlang/), and `npm test` keeps them honest.

<details>
<summary>All 17 case files, next to what plain GeoIP would do</summary>

| Visitor | Plain GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Ukrainian in Warsaw**: `pl-PL` browser, pl + uk keyboard, Orange Polska | Polish | asks **Українська 62%** / Polski 31%, origin Ukraine 86% |
| **Russian on a US VPN**: M247 datacenter, New York clock, ru keyboard | English | **Русский 86%**, auto |
| **Ukrainian on the same VPN**: same clock, ru + uk keyboard | English | **Українська 83%**, auto, origin Ukraine 90% |
| **Ukrainian at home in Chicago**: Comcast, English browser, ru + uk keyboard | English | asks English 49% / **Українська 45%**: they chose an English browser |
| **Russian-speaking Kyivan**: ru browser, Kyivstar | Ukrainian | asks Українська 43% / Русский 41% |
| **Moscow behind Aeza**: Dutch datacenter of a Russian host | Dutch | **Русский 92%**, physically in Russia |
| **Roaming SIM**: Kyivstar IP, Warsaw clock | Ukrainian, by accident | **Українська 88%**, physically in Poland 99% |
| **Starlink near the front**: gateway in Poland, Kyiv clock | Polish | **Українська 89%**, in Ukraine 94% |
| **Belarusian in Vilnius**: Russian everything, Lithuanian IP | Lithuanian | **Русский 89%**, origin Belarus 61% |
| **Almaty**: ru browser, Kazakh further down | Kazakh | asks **Русский 73%** / Қазақша 24% |
| **Taipei**: `zh-TW`, Zhuyin keyboard | "Chinese" | **繁體中文 92%**, never Simplified |
| **Shanghai behind AWS US** | English | **简体中文 98%** |
| **Tehran behind Hetzner NL** | Dutch | **فارسی 92%** |
| **Brazilian in Lisbon** | Português (Portugal) | asks **pt-BR 73%** / pt-PT 18% |
| **Turkish-German in Berlin** | German | asks Deutsch 49% / Türkçe 47% |
| **iCloud Private Relay** | sometimes another city | **Deutsch 99%**: a relay keeps the region, it is not a VPN |
| **Googlebot** | whatever | default language, no popup, no redirect |

</details>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-think-dark.svg">
    <img alt="" src="assets/readme/divider-think-light.svg" width="100%">
  </picture>
</p>

## How it thinks

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/flow-dark.svg">
    <img alt="Five steps: clues (seven witnesses), who and where (2,000 suspects), what they read (human rules), your site (your locales), verdict (switch or ask)." src="assets/readme/flow-light.svg" width="100%">
  </picture>
</p>

The IP and the clock are judged together. A datacenter IP with a matching clock is still a VPN, because people who hide behind one rarely move their clock. A roaming SIM reports home, iCloud Private Relay keeps the region, a satellite lands at its ground station, and an Aeza server in Amsterdam is still a Russian host.

### The human rules

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/asymmetry-dark.svg">
    <img alt="Most Ukrainians read Russian, almost no Russians read Ukrainian. So EN + ru keys mean Русский, EN + ru + uk mean Українська, pl + uk + en mean Українська." src="assets/readme/asymmetry-light.svg" width="100%">
  </picture>
</p>

- **Knowledge is asymmetric.** ru + uk keys mean Ukrainian, ru alone means Russian. The same logic covers Belarusians, Kazakhs, Balts and Moldovans.
- **English first is usually the factory default.** It counts for less on non-English devices, and an English-only list at home in Kyiv or Warsaw gets a question in the home language, not an English page.
- **The host language is readable, rarely the comfort zone.** Polish for Ukrainians in Warsaw, Lithuanian for Belarusians in Vilnius, German for Turkish Berliners: discounted, still offered.
- **Declared beats inferred.** An English browser in Chicago is a choice, so English leads the question.
- **Missing language? Their own list picks the stand-in.** A Ukrainian in Warsaw on a site without Ukrainian gets Polish from their browser, never Belarusian. A Russian gets English, not Ukrainian.
- **Sensitive pairs are never forced.** No auto-Russian for Ukrainians while Ukrainian exists, no Simplified Chinese for Taiwan, no Serbian for Kosovo. Endonyms only, never flags.
- **Bots** get the default language, quietly. **Privacy browsers** get a question with the full list.

## The popup

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/popup-dark.svg">
  <img align="right" width="300" alt="The popup in Ukrainian: Оберіть мову, Українська, Polski, remember my choice, other languages." src="assets/readme/popup-light.svg">
</picture>

Below 80% Sherlang does not guess. It shows the two likeliest languages, written in the likeliest one, adds the person's own language if it slipped out of the top two, and remembers the click in localStorage and a cookie.

An explicit choice, or `?lang=` in the address, always beats any deduction.

It is a small Shadow-DOM card in 60+ languages, so your CSS cannot break it and it cannot break yours. Prefer your own design? Every result carries the title, subtitle and options already translated.

<br clear="right">

## The lab

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/lab-dark.svg">
      <img alt="The Sherlang lab: evidence on the left page of a passport, the verdict stamp on the right" src="assets/readme/lab-light.svg" width="100%">
    </picture>
  </a>
</p>

Twenty case files, or build your own traveller from browser languages, keycaps, the clock, the IP country, network and connection type, browser, apps and typed letters. Press **Use my device** to see what Sherlang makes of you, then **Edit these clues** to start tweaking from there. `npm run demo` runs it locally.

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-ship-dark.svg">
    <img alt="" src="assets/readme/divider-ship-light.svg" width="100%">
  </picture>
</p>

## Quick start

```bash
npm i github:AnnenkovLabs/sherlang
```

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

No bundler:

```html
<script src="https://cdn.jsdelivr.net/gh/AnnenkovLabs/sherlang@main/dist/sherlang.iife.js"></script>
<script>const r = Sherlang.analyze({ languages: navigator.languages, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });</script>
```

React, Next.js middleware, Cloudflare Workers and Express live in [`examples/`](examples); types ship in [`types/`](types).

<details>
<summary>What <code>analyze()</code> returns</summary>

```js
{
  language: 'uk', confidence: 0.62, ask: true,
  options: [{ tag: 'uk', label: 'Українська', p: 0.62 }, { tag: 'pl', label: 'Polski', p: 0.31 }],
  prompt: { lang: 'uk', title: 'Оберіть мову', subtitle: 'Виберіть ту, якою вам зручніше', options: [/* … */] },
  origin: [{ country: 'UA', p: 0.86 }, { country: 'PL', p: 0.14 }],
  location: [{ country: 'PL', p: 1 }],
  network: { type: 'residential', anonymized: 0.001, asn: 5617, reasons: [/* … */] },
  reasons: [{ kind: 'kbd', text: 'Keyboard: pl, uk → Ukraine ×13 vs Poland' }, /* … */],
}
```

</details>

## Everything else you expect (yes, it's built in)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/everything-dark.svg">
    <img alt="React bindings, Next.js middleware, Cloudflare Workers, Express and Node, 7 CDN headers, TypeScript types, one script tag, SSR-safe core, popup in 60+ languages, remembers the choice, ?lang= override, calm with bots, Tor and RFP mode, circuit breaker, session cache, MIT with zero dependencies." src="assets/readme/everything-light.svg" width="100%">
  </picture>
</p>

## When the network lies

- **No IP, no problem.** Languages, keyboards and the clock still decide; it also works with a single exposed language (Safari, Brave), offline, in SSR and inside iframes.
- **25 mirrors, one answer.** They are asked in parallel with a 2.5 s timeout, merged by quorum, benched by a circuit breaker when they fail, and cached for the session.
- **Your CDN knows better.** Cloudflare, Vercel, CloudFront, Netlify, App Engine, Akamai and Fastly headers are read on the server, no third party involved.
- **Keyboards beyond the layout map.** Browsers report only the first Latin layout, so Sherlang also counts telltale letters as they are typed. Never the text, never password or card fields.

## Privacy

IP addresses are personal data under GDPR: prefer your own endpoint or CDN headers to third-party mirrors, and say so in your privacy policy. No WebRTC leaks, no fingerprinting tricks, and the only thing stored is the visitor's explicit choice.

## Docs and links

| Document | What's inside |
| :--- | :--- |
| **[CHANGELOG.md](CHANGELOG.md)** | What changed, release by release |
| **[CONTRIBUTING.md](CONTRIBUTING.md)** | Where the world data lives and how to land a rule with a test |
| **[examples/](examples)** | React, Next.js middleware, Cloudflare Worker, Express, plain HTML |
| **[types/](types)** | TypeScript definitions for the core, React and server entry points |
| **[demo/](demo)** | The lab, the same one that runs on GitHub Pages |
| **[scripts/readme-art.py](scripts/readme-art.py)** | Redraws every illustration on this page, dark and light, English and Russian |

<br>

<p align="center"><sub>MIT © 2026 <a href="https://annenkov.me">Oleksandr Annenkov</a> · made in Kharkiv · <a href="README.ru.md">Русская версия</a></sub></p>
