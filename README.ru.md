<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-ru-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/hero-ru-light.svg">
  <img src="assets/readme/hero-ru-dark.svg" alt="Sherlang — Каждый гость видит язык, на котором реально читает — даже за границей и через VPN." width="840">
</picture>

<p><a href="README.md">English</a> · <strong>Русский</strong></p>

<p>
  <a href="https://annenkovlabs.github.io/sherlang/"><img src="https://img.shields.io/badge/%D0%BB%D0%B0%D0%B1%D0%BE%D1%80%D0%B0%D1%82%D0%BE%D1%80%D0%B8%D1%8F-%D0%BE%D1%82%D0%BA%D1%80%D1%8B%D1%82%D1%8C-6239ba?style=flat-square" alt="Живая лаборатория: открыть"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/%D1%80%D0%B5%D0%BB%D0%B8%D0%B7-v1.0.0-8b5cf6?style=flat-square" alt="Релиз: v1.0.0"></a>
  <img src="https://img.shields.io/badge/%D1%82%D0%B5%D1%81%D1%82%D1%8B-38%20%D0%B7%D0%B5%D0%BB%D1%91%D0%BD%D1%8B%D1%85-4fd1a5?style=flat-square" alt="Тесты: 38 зелёных">
  <img src="https://img.shields.io/badge/%D0%B2%D0%B5%D1%81-58%20%D0%9A%D0%91%20%C2%B7%200%20%D0%BF%D0%B0%D0%BA%D0%B5%D1%82%D0%BE%D0%B2-24242b?style=flat-square" alt="Вес: 58 КБ gzip, 0 зависимостей">
  <a href="LICENSE"><img src="https://img.shields.io/badge/%D0%BB%D0%B8%D1%86%D0%B5%D0%BD%D0%B7%D0%B8%D1%8F-MIT-6c7382?style=flat-square" alt="Лицензия MIT"></a>
</p>

<p><strong>Обычный GeoIP показывает украинцу в Варшаве польский сайт, а человеку через американский VPN — английский.</strong><br>
Sherlang смотрит на самого человека: языки браузера, установленные раскладки, характерные набранные буквы, часы устройства, реальные диаспоры и 25 IP-зеркал. Уверен — переключает молча. Сомневается — вежливо спрашивает на языке гостя.</p>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/glance-ru-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/glance-ru-light.svg">
  <img src="assets/readme/glance-ru-dark.svg" alt="Sherlang с первого взгляда: 148 языков, 1 515 диаспор в 250 странах, 25 IP-зеркал, 58 КБ gzip без зависимостей. Асимметрия языков, диаспоры вместо границ, работа сквозь VPN/релеи/Starlink/Tor, говорящие раскладки и вежливый вопрос вместо угадывания." width="840">
</picture>

</div>

<details>
<summary>Текстовая версия шапки и главных цифр (для скринридеров и агентов)</summary>

- **Главные цифры:** `148` языков с самоназваниями и умными заменами · `1 515` маршрутов диаспор в `250` странах · `25` IP-зеркал с параллельным кворумом и резервированием · `58 КБ` в gzip со всеми данными мира и `0` зависимостей.
- **Асимметрия языков:** украинцы читают по-русски, а россияне по-украински почти нет — поэтому раскладки `ru + uk` означают украинский, а одна `ru` остаётся русским.
- **Диаспоры, а не границы:** около миллиона украинцев в Польше, турки в Берлине, бразильцы в Лиссабоне, белорусы в Вильнюсе.
- **Видит сквозь VPN:** датацентры, подкрученные под выход часы, iCloud Private Relay, шлюзы Starlink, роуминговые SIM и Tor распознаются честно.
- **Раскладки говорят:** установленные раскладки плюс характерные набранные буквы (`ї`, `ы`, `ą`, `ß`) — сам текст никогда не читается, поля паролей и карт не трогаются.
- **Спрашивает, не гадает:** ниже 80% уверенности показывает аккуратную карточку на два языка, написанную на самом вероятном из них.

</details>

| | | |
| :--- | :--- | :--- |
| **[До и после](#до-и-после)**<br>Один украинец в Варшаве, два разных вердикта — живой вывод движка. | **[Три гостя за часами США](#три-гостя-за-часами-сша)**<br>Один датацентр и одни часы — как одна клавиша переворачивает ответ. | **[20 реальных дел](#живые-дела)**<br>Экспаты, VPN, Starlink, роуминг и боты против обычного GeoIP. |
| **[Живая лаборатория](#попробуй-вживую-паспортная-лаборатория)**<br>Открой 20 готовых кейсов или проверь свой браузер кнопкой **Use my device**. | **[Как он думает](#как-он-думает)**<br>Пять человеческих правил, которые бьют любую таблицу «IP → язык». | **[Быстрый старт](#быстрый-старт)**<br>Пять строк на JS, один тег `<script>` без сборщика и скиллы для агентов. |

<br>

## До и после

Один и тот же человек, одна и та же секунда. Обычный GeoIP видит адрес Orange Polska, ставит штамп **Polski** и на этом заканчивает думать. Sherlang замечает украинскую раскладку рядом с польской, помнит про миллионную украинскую диаспору в Польше, считает польский языком страны, а не родной средой человека — и вежливо спрашивает **по-украински**:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/before-after-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/before-after-ru-light.svg">
    <img src="assets/readme/before-after-ru-dark.svg" alt="Сравнение обычного GeoIP и Sherlang на украинце в Варшаве. GeoIP принудительно открывает Polski. Sherlang выдаёт Українська 62% против Polski 31%, разделяет происхождение (Украина 86%) и текущее место (Польша 100%), и спрашивает по-украински: Оберіть мову." width="840">
  </picture>
</p>

<details>
<summary>Точные входные сигналы и сырой вердикт движка</summary>

```js
analyze({
  languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'],
  layouts: ['pl', 'uk'],
  timezone: 'Europe/Warsaw',
  ip: { country: 'PL', type: 'residential', org: 'Orange Polska S.A.', asn: 5617 },
}, { supported: ['en', 'uk', 'ru', 'pl', 'de'] });

// language:   'uk', confidence: 0.62, ask: true
// options:    Українська 62% · Polski 31%
// origin:     Украина 86% · Польша 14%      location: Польша 100%
// reasons:    Keyboard: pl, uk → Ukraine ×13 vs Poland
//             Browser languages pl-PL, pl, uk, en-US, en → Ukraine ×11 vs Poland
//             Polski is the local language of Poland: readable, rarely the comfort zone
```

</details>

### Три гостя за часами США

Самый сложный случай в сети: американский IP, американские часы и пустой или английский браузер. Обычный GeoIP всем троим молча отдаст English. Подписка на VPN умеет подменять IP и часовой пояс, но не умеет спрятать раскладку на клавиатуре. А поскольку знание языков асимметрично, одна клавиша **`Ї`** полностью переворачивает ответ:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/vpn-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/vpn-ru-light.svg">
    <img src="assets/readme/vpn-ru-dark.svg" alt="Три гостя с IP и часами в США. 01: VPN M247 с раскладками EN+RU даёт Русский 86% АВТО. 02: Тот же VPN с EN+RU+UK переворачивает ответ в Українська 83% АВТО. 03: Домашний Comcast в Чикаго с английским браузером и EN+RU+UK уважает выбор браузера и спрашивает EN 49% против UK 45%." width="840">
  </picture>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-cases-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-cases-ru-light.svg">
    <img src="assets/readme/strip-cases-ru-dark.svg" alt="ЖИВЫЕ ДЕЛА — Настоящие ответы движка на 20 случаях, где обычный GeoIP ошибается" width="840">
  </picture>
</p>

## Живые дела

Каждая полоса и цифра ниже — реальный вывод `analyze()` на 20 встроенных делах лаборатории, прикрытых автоматическими тестами (`npm test`, `38/38` зелёных):

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/impact-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/impact-ru-light.svg">
    <img src="assets/readme/impact-ru-dark.svg" alt="Реальная проверка на 20 делах лаборатории: экспаты и диаспоры 6/6 точно; посетители через VPN 5/5 без промахов; Starlink и роуминг-SIM 94-99% точности страны; вес 58 КБ gzip без зависимостей и около 12 мс на визит." width="840">
  </picture>
</p>

| Гость | Обычный GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Украинец в Варшаве** (браузер `pl-PL`, клавиши `pl + uk`, Orange Polska) | Навяжет польский | Спросит **Українська 62%** / Polski 31% *(откуда UA 86%, в PL 100%)* |
| **Россиянин через VPN США** (датацентр M247, часы Нью-Йорка, `ru`) | Навяжет английский | **Русский 86%**, переключит сам |
| **Украинец через тот же VPN** (те же часы, клавиши `ru + uk`) | Навяжет английский | **Українська 83%**, переключит сам *(откуда UA 90%)* |
| **Starlink у фронта** (шлюз в Польше, часы Киева) | Навяжет польский | **Українська 89%**, понимает, что человек в Украине *(94%)* |
| **Москва за Aeza** (голландский датацентр российского хостера) | Навяжет нидерландский | **Русский 92%**, видит реальную Россию *(100%)* |
| **Тегеран за Hetzner NL** (датацентр в Нидерландах, персидский браузер) | Навяжет нидерландский | **فارسی 92%**, переключит сам |
| **Бразилец в Лиссабоне** (браузер `pt-BR`, португальский домашний IP) | Навяжет pt-PT | Спросит **Português (BR) 73%** / pt-PT 18% |
| **Тайбэй** (браузер `zh-TW`, раскладка чжуинь) | Просто «китайский» | **繁體中文 92%**, никогда не подсунет упрощённый |

<details>
<summary><strong>Все 20 дел лаборатории рядом с тем, что сделал бы обычный GeoIP</strong></summary>

| Гость | Обычный GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Украинец в Варшаве** (`pl-PL`, `pl + uk`, Orange Polska) | Польский | Спрашивает **Українська 62%** / Polski 31% *(откуда UA 86%)* |
| **Украинец дома в Чикаго** (Comcast, `en-US`, `ru + uk`) | Английский | Спрашивает **English 49%** / Українська 45% *(уважает выбор браузера)* |
| **Белорус в Вильнюсе** (русский браузер и клавиши, литовский IP) | Литовский | **Русский 89%** *(откуда Беларусь 61%, в Литве 99%)* |
| **Бразилец в Лиссабоне** (`pt-BR`, домашний IP Португалии) | pt-PT | Спрашивает **pt-BR 73%** / pt-PT 18% |
| **Турок-немец в Берлине** (`de-DE, tr`, `de + tr`, Telekom) | Немецкий | Спрашивает **Deutsch 49%** / Türkçe 47% |
| **Индиец в Дубае** (`en-IN, hi`, домашний IP ОАЭ) | Арабский | **English 100%** *(откуда Индия 98%, в ОАЭ 100%)* |
| **Россиянин через VPN США** (датацентр M247, часы Нью-Йорка, `ru`) | Английский | **Русский 86%**, сам |
| **Украинец через тот же VPN** (M247, часы Нью-Йорка, `ru + uk`) | Английский | **Українська 83%**, сам *(откуда UA 90%)* |
| **Москва за Aeza** (голландский сервер российского хостера) | Нидерландский | **Русский 92%**, физически в России 100% |
| **Шанхай через AWS US** (датацентр США, часы Шанхая) | Английский | **简体中文 98%**, сам |
| **Тегеран за Hetzner NL** (датацентр NL, персидские сигналы) | Нидерландский | **فارسی 92%**, сам |
| **iCloud Private Relay** (Safari, Германия) | Бывает чужой город | **Deutsch 99%** — релей честно держит регион, это не VPN |
| **Tor Browser** (все сигналы подменены на `en-US` / `UTC`) | Язык выходного узла | Не гадает — сразу открывает полный список языков |
| **Русскоязычный киевлянин** (`ru-RU`, `ru + uk`, Kyivstar) | Украинский | Спрашивает **Українська 43%** / Русский 41% |
| **Алматы** (`ru-RU, kk`, `ru + kk`, Казахтелеком) | Казахский | Спрашивает **Русский 73%** / Қазақша 24% |
| **Русскоязычный рижанин** (`ru, lv`, `ru`, латвийский IP) | Латышский | **Русский 88%**, сам *(уважает явный выбор русского)* |
| **Тайбэй** (`zh-TW`, раскладка чжуинь) | «Китайский» | **繁體中文 92%**, никогда упрощённый |
| **Роуминговая SIM** (IP Kyivstar UA, часы Варшавы) | Украинский случайно | **Українська 88%**, видит, что физически человек в Польше 99% |
| **Starlink у фронта** (шлюз в Польше, часы Киева) | Польский | **Українська 89%**, физически в Украине 94% |
| **Googlebot** (датацентр AWS US, бот) | Что угодно | Тихо отдаёт язык по умолчанию — без окон и перенаправлений |

</details>

<br>

## Попробуй вживую: Паспортная лаборатория

Открой интерактивную [Паспортную лабораторию](https://annenkovlabs.github.io/sherlang/): покрути любое из 20 готовых дел, попереключай раскладки и VPN в реальном времени или нажми **Use my device**, чтобы увидеть, что Sherlang прочитает о твоём собственном браузере (локально запускается командой `npm run demo`):

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/lab-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/readme/lab-light.svg">
      <img src="assets/readme/lab-dark.svg" alt="Интерактивная паспортная лаборатория Sherlang: улики посетителя на левой странице и живой штамп вердикта на правой" width="840">
    </picture>
  </a>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-think-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-think-ru-light.svg">
    <img src="assets/readme/strip-think-ru-dark.svg" alt="КАК ОН ДУМАЕТ — Пять человеческих правил вместо тупой таблицы IP к языку" width="840">
  </picture>
</p>

## Как он думает

Для каждого посетителя движок взвешивает пары **(откуда человек родом × где он находится сейчас)**, опираясь на реальные размеры диаспор, тип сети и пять человеческих правил, которые не ложатся ни в одну IP-таблицу:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/rules-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/rules-ru-light.svg">
    <img src="assets/readme/rules-ru-dark.svg" alt="Пять правил: что ломает обычный GeoIP и как это читает Sherlang — асимметрия языков, диаспоры вместо границ, заводской английский, VPN/релеи/Starlink и чувствительные языковые пары." width="840">
  </picture>
</p>

IP и часы всегда оцениваются в связке. Датацентр с подкрученными под него часами всё равно остаётся VPN; роуминговая SIM указывает на дом, а часы — на страну поездки; iCloud Private Relay честно сохраняет регион; а сервер российского хостера Aeza в Амстердаме считывается именно тем, чем он является.

<br>

## Умная карточка выбора

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/popup-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/popup-light.svg">
  <img align="right" width="320" src="assets/readme/popup-dark.svg" alt="Карточка выбора языка Sherlang в Shadow DOM на украинском: Оберіть мову, Українська, Polski, запомнить выбор, другие языки.">
</picture>

Когда уверенность **80% и выше**, Sherlang переключает язык сразу и не мешает человеку читать сайт.

Ниже **80%** он не играет в угадайку: показывает компактную карточку с двумя главными вариантами **на самом вероятном языке гостя**, подтягивает его родной язык, если тот выпал из двойки, и запоминает клик в `localStorage` и cookie.

Явный выбор человека — или `?lang=` в адресной строке — всегда сильнее любых выводов движка.

Готовая карточка живёт в **Shadow DOM** и переведена на **67 языков** (сама подстраивается под светлую и тёмную тему), поэтому стили сайта её не сломают, а она не заденет вёрстку сайта. Нужен полностью свой дизайн? В каждом ответе `analyze()` уже лежат переведённые `title`, `subtitle` и `options` внутри `result.prompt`.

<br clear="right">

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/strip-ship-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/strip-ship-ru-light.svg">
    <img src="assets/readme/strip-ship-ru-dark.svg" alt="ВСЁ ДЛЯ ПРОДА — Браузер, React, Next.js, Cloudflare Workers, Express и один тег script" width="840">
  </picture>
</p>

## Всё остальное, что нужно в проде (да, оно уже внутри)

Никакого зоопарка плагинов и платных GeoIP-ключей — один пакет без единой зависимости от браузера до пограничного сервера:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/builtin-ru-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/readme/builtin-ru-light.svg">
    <img src="assets/readme/builtin-ru-dark.svg" alt="Архитектура встроенных возможностей вокруг ядра analyze(): Стек и сервер (React, Next.js, Cloudflare, Express, Один script, SSR-чистый), Сигналы и сеть (25 IP-зеркал, 7 CDN-шапок, Раскладки, Набор букв, Кворум, Авто-отсев), Умная карточка (Shadow DOM, 67 языков, Свет и тьма, ?lang= выше, Запоминает, Без флагов), Надёжность (Боты тихо, Tor и RFP, 0 пакетов, TypeScript, 38 тестов, MIT)." width="840">
  </picture>
</p>

## Быстрый старт

Установка напрямую с GitHub:

```bash
npm i github:AnnenkovLabs/sherlang
```

Пять строк в браузере:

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

Без сборщика — одним тегом:

```html
<script src="https://cdn.jsdelivr.net/gh/AnnenkovLabs/sherlang@main/dist/sherlang.iife.js"></script>
<script>
  const r = Sherlang.analyze({
    languages: navigator.languages,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
</script>
```

Готовые примеры для **React**, **Next.js**, **Cloudflare Workers** и **Express** лежат в [`examples/`](examples), а полные типы TypeScript — в [`types/`](types).

<details>
<summary>Что возвращает <code>analyze()</code></summary>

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

### Скиллы для ИИ-агентов

Два готовых [скилла](https://agentskills.io) лежат прямо в [`skills/`](skills):

```bash
npx skills add AnnenkovLabs/sherlang
```

- **[`sherlang-integrate`](skills/sherlang-integrate/SKILL.md)** — аккуратно встраивает Sherlang в чистый HTML, React, Next.js, Vue, Svelte, Astro, Express или Cloudflare Workers и подгоняет окно выбора языка под дизайн вашего сайта.
- **[`sherlang-translate`](skills/sherlang-translate/SKILL.md)** — переводит сайты и интерфейсы на живой человеческий язык без канцелярита и с сохранением живых отраслевых терминов + включает скрипт проверки локалей.

<br>

## Когда сеть врёт и приватность

- **Работает даже без IP.** Языки браузера, раскладки и часы решают сами — офлайн, внутри iframe, при серверном рендере и в строгих браузерах с одним видимым языком (Safari, Brave).
- **25 IP-зеркал, один быстрый ответ.** Опрашиваются параллельно с таймаутом 2,5 с, сводятся кворумом, сломанные временно отключаются сами, а результат кешируется на всю сессию.
- **Никаких сторонних запросов на сервере.** Читает родные гео-заголовки Cloudflare, Vercel, CloudFront, Netlify, App Engine, Akamai и Fastly прямо из входящего запроса.
- **Приватность и GDPR.** В проде лучше использовать заголовки своего CDN или свой сервер вместо публичных зеркал (и упомянуть IP в политике конфиденциальности). Никаких утечек WebRTC и скрытых отпечатков браузера: детектор набора считает только характерные буквы алфавитов, никогда не читает текст и не прикасается к полям паролей и банковских карт.

<br>

## Документация и ссылки

| Документ | Что внутри |
| :--- | :--- |
| **[Живая лаборатория](https://annenkovlabs.github.io/sherlang/)** | Интерактивная песочница со всеми 20 делами + режим **Use my device** |
| **[skills/](skills)** | Скиллы для ИИ-агентов: интеграция Sherlang и живой перевод сайтов |
| **[examples/](examples)** | Примеры для React, Next.js, Cloudflare Workers, Express и чистого HTML |
| **[types/](types)** | Типы TypeScript для ядра, React и серверной части |
| **[CHANGELOG.md](CHANGELOG.md)** | История изменений от релиза к релизу |
| **[CONTRIBUTING.md](CONTRIBUTING.md)** | Где лежат данные о мире и как добавить новое правило с тестом |
| **[scripts/readme-art.py](scripts/readme-art.py)** | Перерисовывает все тёмные и светлые схемы на двух языках |
| **[README.md](README.md)** | Английская версия |

---

<div align="center">

Сделал **[Олександр Анненков](https://annenkov.me)** · Сделано в Харькове · Лицензия **[MIT](LICENSE)**

</div>
