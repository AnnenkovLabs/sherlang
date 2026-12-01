---
name: sherlang-translate
description: >-
  Transcreates websites, web apps, landing pages, and UI copy into natural,
  human-sounding target languages without bureaucracy (kantselyarit), literal
  translationese, or textbook mistranslation of living domain terms (for
  example keeping "Скиллы" instead of "Навыки" in AI-agent interfaces). Use
  whenever translating or localizing a website, React/Next/Vue/Astro app,
  locale JSON/YAML/PO files, landing page, docs, or UX microcopy, or when
  asked to fix robotic translations, "перевести сайт", "без канцелярита",
  "локализовать интерфейс", or make translated copy sound native. Do not use
  for wiring language detection or popups (use sherlang-integrate for that) or
  for certified legal/medical document translation.
license: MIT
metadata:
  author: AnnenkovLabs
  version: "1.0.0"
---

# Natural Website & UI Localization (Zero Kantselyarit)

Transcreate the site so a sharp native speaker in its domain would swear it was originally written in their language. If you can "hear the English" underneath a translated sentence, it is unfinished.

## Workflow

Execute these four passes in order. Never translate a locale file line-by-line before completing Pass 1.

### Pass 1: Recon & Living Term Map

Read the site's landing copy, key UI components, existing locales, and README before editing anything. Lock four decisions first:

1. **Domain & tribe:** Who actually uses this product? (AI agents, dev tools, indie SaaS, B2B enterprise, gaming, fintech, e-commerce, consumer app.)
2. **Voice & register:** Pick ONE address form for the entire site and never mix:
   - Informal (`ты` / `du` / `tu` / `ty`) — indie tools, dev products, gaming, consumer apps.
   - Calm modern polite (`вы` lowercase in RU/UK / `vous` / `usted` / `です・ます`) — SaaS, B2B, general web.
   - Formal (`Вы` / `Sie`) — banking, legal, enterprise procurement only. Never default to capital `Вы` on modern Russian websites.
3. **3-Bucket Term Map:** Classify every recurring product/domain term before translating a single key:
   - **Keep verbatim:** Brand names, code identifiers, CLI flags, API symbols, universal acronyms (`API`, `SDK`, `CLI`, `MCP`, `SSR`, `VPN`, `URL`, `SaaS`).
   - **Living community usage (the "Скиллы, not Навыки" rule):** Apply the **Peer Chat Test** — *"If two native practitioners in this niche talked about this screen in Telegram, Discord, or Slack, what exact word would they use?"*
     - In an **AI-agent** product: `Skills` → Russian **Скиллы** (never textbook *«Навыки»*), `Prompts` → **Промпты** (never *«Подсказки»*), `Tokens` → **Токены** (never *«Жетоны»*), `Workflow` → **Воркфлоу** or **Сценарий** (never stiff *«Рабочий процесс»*).
     - On a **resume / HR / education** site: `Skills` → **Навыки**, `Prompt` → **Подсказка / Задание**.
     - Context and community decide — never a 2008 textbook dictionary. For concrete domain tables across RU, UK, PL, DE, ES, FR, JA, read [references/living-terminology.md](./references/living-terminology.md).
   - **Translate natively:** Everyday actions, benefits, headings, errors, empty states, navigation, and onboarding.
4. **Locale architecture check:** Identify where strings live (JSON/YAML/TS dictionaries, JSX/HTML, metadata, plurals, `Intl` formatters) so nothing user-facing gets missed.

### Pass 2: Context-Aware Transcreation

Translate by **UI screen and slot**, never as disconnected JSON keys. Always inspect where a string renders before writing it.

#### Kill Kantselyarit & Translationese
- **Active verbs over bureaucratic verbal nouns:** Turn stiff nominalizations and passive voice into direct human action.
  - ❌ *«Осуществляется загрузка данных»* → ✅ *«Загружаем данные…»* or *«Загрузка…»*
  - ❌ *«Данное действие не может быть выполнено»* → ✅ *«Не получилось выполнить»* (plus why/how to fix)
  - ❌ *«Ваши настройки были успешно обновлены»* → ✅ *«Настройки сохранены»*
  - ❌ *«Предоставляет возможность управления»* → ✅ *«Управляйте…»*
- **Kill English syntax skeletons & calques:**
  - ❌ *«Добро пожаловать обратно, Иван!»* → ✅ *«С возвращением, Иван»*
  - ❌ *«Пожалуйста, введите ваш адрес электронной почты»* → ✅ *«Введите почту»* or *«Ваш email»*
  - ❌ *«Вы уверены, что хотите удалить этот проект?» + [Да] [Нет]* → ✅ *«Удалить проект?» + [Удалить] [Отмена]*
  - ❌ *«Узнать больше»* repeated on 6 cards → ✅ Specific destinations (*«Как работает поиск»*, *«О тарифах»*)
  - Drop parasitic English possessives (*«ваш профиль»*, *«ваши файлы»*, *«ваши настройки»* → *«Профиль»*, *«Файлы»*, *«Настройки»*).
- **Kill AI marketing slop in every language:** Replace hollow words (*seamless, unlock, empower, elevate, next-level, delve, revolutionize* / *«бесшовный», «раскройте потенциал», «выведите на новый уровень», «инновационное решение»*) with concrete facts from the source.

#### Respect UI Slot Budgets & Mechanics
- **Buttons & nav links:** Stay crisp (1–3 words, verb-first actions: *«Сохранить»*, *«Создать ключ»*, *«Удалить»*). Never let a 1-word English button expand into a 4-word line-wrapping sentence.
- **Headlines & marketing copy:** Preserve punch, rhythm, and scannability — rewrite idioms for equivalent impact instead of translating words literally.
- **Placeholders & markup:** Keep every variable (`{count}`, `{{name}}`, `%s`, `$1`, `<1>link</1>`, Markdown syntax, HTML attributes) byte-for-byte intact. Never split a sentence across concatenated fragments because word order changes across languages.
- **Real pluralization:** Use target-language plural categories (e.g., ICU `one` / `few` / `many` / `other` for RU, UK, PL; 6 forms for AR). Never fake plurals like `файл(ов)`.
- **Formatting & typography:** Use `Intl.DateTimeFormat` / `Intl.NumberFormat` for dates, numbers, and currencies. Apply native punctuation (`«ёлочки»` in RU/UK/FR, `„…“` in DE/PL, `「…」` in JA). For per-language rules (Slavic, Germanic, Romance, CJK, RTL), read [references/language-craft.md](./references/language-craft.md).
- **Complete surface coverage:** Never skip invisible UX strings — `<html lang>` and `dir` (`rtl` for `ar`, `he`, `fa`, `ur`), `<title>`, `<meta name="description">`, `og:title` / `og:description`, `alt`, `aria-label`, `placeholder`, validation errors, toasts, empty states, and 404 copy.
- **Language switchers:** Always use **endonyms** (`Українська`, `Polski`, `Deutsch`, `日本語`) — never country flags.

### Pass 3: The "Cover the Source" Native-Ear Edit

Re-read every translated screen or locale file **without looking at the original source text**. Flag and rewrite anything that triggers these five tells:

1. **Textbook term leak** — a living niche word got replaced by a stiff dictionary word (`Skills` → `Навыки` in an AI tool; `Deploy` → `Развертывание`; `Prompt` → `Подсказка`).
2. **Bureaucratic odor** — *осуществлять, производить, являться, данный, обеспечивать, в рамках, успешно выполнено* (or target-language equivalents like German *Beamten-Deutsch* or overly stiff English passive).
3. **English word order / calque** — phrasing no native speaker would ever invent from scratch.
4. **Register or terminology drift** — mixing `ты` and `вы`, capitalizing `Вы` randomly, or calling the same UI feature by two different words across pages.
5. **Layout risk** — short labels/buttons growing > 35–40% longer than English (common in DE, FI, RU, UK, FR). Tighten the phrasing instead of hoping CSS hides the overflow.

### Pass 4: Deterministic Verification

Run the bundled validator on JSON locale files (Node >= 18, zero dependencies):

```bash
node skills/sherlang-translate/scripts/check-locales.mjs <source.json> <target.json>
```

It checks missing/extra keys, placeholder & HTML tag parity, untouched multi-word source strings, and severe expansion on short UI labels. Fix every error before finishing; if the project has its own i18n check or build (`npm run build`, `tsc`), run that too.
