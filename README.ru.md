<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/wordmark.ru-dark.svg">
    <img alt="sherlang · паспортный контроль языка" src="assets/readme/wordmark.ru-light.svg" width="470">
  </picture>
</p>

<p align="center"><i>Каждый посетитель видит язык, на котором он на самом деле читает. Даже за границей. Даже через VPN.</i></p>

<p align="center"><a href="README.md">English</a> · <b>Русский</b></p>

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/"><img alt="живая лаборатория" src="https://img.shields.io/badge/лаборатория-открыть-6239ba"></a>
  <img alt="версия 1.0.0" src="https://img.shields.io/badge/версия-1.0.0-30363d">
  <img alt="тесты: 38 зелёных" src="https://img.shields.io/badge/тесты-38%20зелёных-238636">
  <img alt="зависимостей: 0" src="https://img.shields.io/badge/зависимостей-0-30363d">
  <img alt="58 КБ gzip со всеми данными" src="https://img.shields.io/badge/gzip-58%20КБ%20с%20данными-30363d">
  <a href="LICENSE"><img alt="лицензия MIT" src="https://img.shields.io/badge/лицензия-MIT-6e6a85"></a>
</p>

<p align="center">
  <b>GeoIP показывает украинцу в Варшаве польскую страницу, а россиянину через американский VPN английскую.</b><br>
  Sherlang читает человека: языки браузера, раскладки, часы, 25 IP-зеркал, реальные цифры диаспор и то, кто чей язык понимает. Уверен, значит переключает сам. Не уверен, значит спрашивает, причём на языке человека.
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero.ru-dark.svg">
    <img alt="148 языков, 250 стран, 1 515 диаспор, 25 IP-зеркал, 0 зависимостей. Асимметрия знаний, диаспоры, VPN, раскладки, вопрос вместо догадки." src="assets/readme/hero.ru-light.svg" width="100%">
  </picture>
</p>

<details>
<summary>Текстовая версия баннера (для скринридеров и агентов)</summary>

- **Цифры:** `148` языков с самоназваниями и заменами · `250` стран с реальной смесью языков · `1 515` диаспор · `25` IP-зеркал с кворумом и подстраховкой · `0` зависимостей, 58 КБ gzip вместе с данными.
- **Асимметрия знаний:** украинцы читают по-русски, россияне по-украински почти нет, поэтому раскладки ru + uk значат украинский.
- **Диаспоры, а не границы:** около миллиона украинцев в Польше, турки в Берлине, бразильцы в Лиссабоне, белорусы в Вильнюсе.
- **Видит VPN:** датацентры, часы под выход VPN, релеи, Starlink и Tor распознаются как есть.
- **Раскладки говорят:** установленные раскладки и набранные буквы, сам текст никогда не читается.
- **Спрашивает, а не гадает:** меньше 80% уверенности, значит попап с двумя языками на самом вероятном из них.

</details>

<br>

| | | |
| :--- | :--- | :--- |
| **[До и после](#до-и-после)**<br>Один украинец в Варшаве, два вердикта, настоящий вывод. | **[Три посетителя через VPN](#три-посетителя-через-vpn)**<br>Один датацентр, одни часы, три разных человека. | **[Дела](#дела)**<br>17 путешественников, на которых GeoIP ошибается. |
| **[Как он думает](#как-он-думает)**<br>Улики, 2 000 подозреваемых, правила, ваш сайт, вердикт. | **[Попап](#попап)**<br>Не уверен, значит спросит на самом вероятном языке. | **[Быстрый старт](#быстрый-старт)**<br>Пять строк в браузере, один тег без бандлера. |

<br>

## До и после

Одни и те же сигналы в одну и ту же секунду. Обычный GeoIP видит IP Orange Polska, отдаёт польскую страницу и на этом заканчивает думать. Sherlang замечает украинскую раскладку рядом с польской, знает, сколько украинцев живёт в Польше, считает польский языком страны, а не человека, и спрашивает, по-украински:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/before-after.ru-dark.svg">
    <img alt="Обычный GeoIP отвечает Polski. Sherlang отвечает Українська 62% и спрашивает между украинским и польским: раскладки pl + uk, откуда Украина 86%, где сейчас Польша 100%." src="assets/readme/before-after.ru-light.svg" width="100%">
  </picture>
</p>

<details>
<summary>Точные сигналы и сырой вердикт</summary>

```js
analyze({
  languages: ['pl-PL', 'pl', 'uk', 'en-US', 'en'],
  layouts: ['pl', 'uk'],
  timezone: 'Europe/Warsaw',
  ip: { country: 'PL', type: 'residential', org: 'Orange Polska S.A.', asn: 5617 },
}, { supported: ['en', 'uk', 'ru', 'pl', 'de'] });

// language 'uk', confidence 0.62, ask true
// options   Українська 62% · Polski 31%
// origin    Украина 86% · Польша 14%        location  Польша 100%
// reasons   Keyboard: pl, uk → Ukraine ×13 vs Poland
//           Browser languages pl-PL, pl, uk, en-US, en → Ukraine ×11 vs Poland
//           Polski is the local language of Poland: readable, rarely the comfort zone
```

</details>

### Три посетителя через VPN

Самый трудный посетитель в интернете: IP говорит Нью-Йорк, часы говорят Нью-Йорк, а браузер не сообщает ничего полезного. GeoIP трижды отвечает English. Раскладка единственный свидетель, которого не купишь подпиской на VPN, а знание языков асимметрично, поэтому украинская раскладка переворачивает вердикт, а одна русская нет:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/vpn.ru-dark.svg">
    <img alt="Три посетителя с нью-йоркскими часами. Датацентр M247 и раскладка ru: Русский 86%. Тот же датацентр, ru + uk: Українська 83%. Домашний Comcast, ru + uk: Українська 83%. GeoIP всем троим отвечает English." src="assets/readme/vpn.ru-light.svg" width="100%">
  </picture>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-cases.ru-dark.svg">
    <img alt="" src="assets/readme/divider-cases.ru-light.svg" width="100%">
  </picture>
</p>

## Дела

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/cases.ru-dark.svg">
    <img alt="Восемь штампов: Українська 62%, спросит (украинец в Варшаве); Русский 86% (россиянин через US VPN); 繁體中文 92% (Тайбэй); فارسی 92% (Тегеран через Hetzner); Українська 89% (Starlink у фронта); Português pt-BR 73%, спросит (бразилец в Лиссабоне); Русский 92% (Москва за Aeza); Deutsch 99% (iCloud Private Relay)." src="assets/readme/cases.ru-light.svg" width="100%">
  </picture>
</p>

Каждый штамп это настоящий вывод движка на деле, которое можно открыть в [лаборатории](https://annenkovlabs.github.io/sherlang/), а `npm test` следит, чтобы цифры не поплыли.

<details>
<summary>Все 17 дел рядом с тем, что сделал бы обычный GeoIP</summary>

| Посетитель | Обычный GeoIP | Sherlang |
| :--- | :--- | :--- |
| **Украинец в Варшаве**: браузер `pl-PL`, раскладки pl + uk, Orange Polska | польский | спрашивает **Українська 62%** / Polski 31%, откуда Украина 86% |
| **Россиянин через US VPN**: датацентр M247, часы Нью-Йорка, раскладка ru | английский | **Русский 86%**, сам |
| **Украинец через тот же VPN**: те же часы, раскладки ru + uk | английский | **Українська 83%**, сам, откуда Украина 90% |
| **Украинец дома в Чикаго**: Comcast, английский браузер, ru + uk | английский | спрашивает English 49% / **Українська 45%**: английский браузер он выбрал сам |
| **Русскоязычный киевлянин**: браузер ru, Kyivstar | украинский | спрашивает Українська 43% / Русский 41% |
| **Москва за Aeza**: голландский датацентр российского хостера | нидерландский | **Русский 92%**, физически в России |
| **Роуминг**: IP Kyivstar, часы Варшавы | украинский, случайно | **Українська 88%**, физически в Польше 99% |
| **Starlink у фронта**: шлюз в Польше, часы Киева | польский | **Українська 89%**, в Украине 94% |
| **Белорус в Вильнюсе**: всё на русском, литовский IP | литовский | **Русский 89%**, откуда Беларусь 61% |
| **Алматы**: браузер ru, казахский ниже | казахский | спрашивает **Русский 73%** / Қазақша 24% |
| **Тайбэй**: `zh-TW`, раскладка чжуинь | «китайский» | **繁體中文 92%**, никогда упрощённый |
| **Шанхай через AWS US** | английский | **简体中文 98%** |
| **Тегеран через Hetzner NL** | нидерландский | **فارسی 92%** |
| **Бразилец в Лиссабоне** | Português (Portugal) | спрашивает **pt-BR 73%** / pt-PT 18% |
| **Турок-немец в Берлине** | немецкий | спрашивает Deutsch 49% / Türkçe 47% |
| **iCloud Private Relay** | бывает чужой город | **Deutsch 99%**: релей сохраняет регион, это не VPN |
| **Googlebot** | что угодно | язык по умолчанию, без попапа и редиректа |

</details>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-think.ru-dark.svg">
    <img alt="" src="assets/readme/divider-think.ru-light.svg" width="100%">
  </picture>
</p>

## Как он думает

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/flow.ru-dark.svg">
    <img alt="Пять шагов: улики (семь свидетелей), кто и где (2 000 подозреваемых), что он читает (человеческие правила), ваш сайт (ваши локали), вердикт (переключить или спросить)." src="assets/readme/flow.ru-light.svg" width="100%">
  </picture>
</p>

IP и часы оцениваются вместе. IP датацентра с совпадающими часами всё равно остаётся VPN, потому что люди за VPN редко переводят часы. Роуминговая SIM показывает домашнюю страну, iCloud Private Relay сохраняет регион, спутник приземляется на наземной станции, а сервер Aeza в Амстердаме всё равно российский хостер.

### Человеческие правила

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/asymmetry.ru-dark.svg">
    <img alt="Почти все украинцы читают по-русски, почти никто из россиян не читает по-украински. Поэтому EN + ru значит Русский, EN + ru + uk значит Українська, pl + uk + en значит Українська." src="assets/readme/asymmetry.ru-light.svg" width="100%">
  </picture>
</p>

- **Знание языков асимметрично.** Раскладки ru + uk значат украинский, одна ru значит русский. Та же логика работает для белорусов, казахов, прибалтов и молдаван.
- **Английский первым обычно заводская настройка.** На неанглийских устройствах он весит меньше, а список из одного английского дома в Киеве или Варшаве даёт вопрос на родном языке, а не английскую страницу.
- **Язык страны проживания читается, но редко родной.** Польский для украинцев в Варшаве, литовский для белорусов в Вильнюсе, немецкий для берлинских турок: со скидкой, но в вариантах остаётся.
- **Заявленное важнее выведенного.** Английский браузер в Чикаго это выбор, поэтому в вопросе английский первым.
- **Нет родного языка? Замену выбирает его собственный список.** Украинец в Варшаве на сайте без украинского получит польский из своего браузера, а не белорусский. Россиянин получит английский, а не украинский.
- **Чувствительные пары никогда не навязываются.** Никакого автоматического русского украинцам, пока есть украинский, никакого упрощённого китайского Тайваню, никакого сербского Косово. Только самоназвания языков, никаких флагов.
- **Боты** тихо получают язык по умолчанию. **Приватные браузеры** получают вопрос с полным списком.

## Попап

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/popup-dark.svg">
  <img align="right" width="300" alt="Попап по-украински: Оберіть мову, Українська, Polski, запомнить выбор, другие языки." src="assets/readme/popup-light.svg">
</picture>

Ниже 80% Sherlang не гадает. Он показывает два самых вероятных языка, написанные на самом вероятном из них, добавляет родной язык человека, если тот выпал из двойки, и запоминает клик в localStorage и cookie.

Явный выбор или `?lang=` в адресе всегда главнее любой дедукции.

Это маленькая карточка в Shadow DOM на 60+ языках: ваш CSS её не сломает, а она не сломает ваш. Хотите свой дизайн? В каждом результате уже лежат переведённые заголовок, подзаголовок и варианты.

<br clear="right">

## Лаборатория

<p align="center">
  <a href="https://annenkovlabs.github.io/sherlang/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/lab-dark.svg">
      <img alt="Лаборатория Sherlang: улики на левой странице паспорта, штамп вердикта на правой" src="assets/readme/lab-light.svg" width="100%">
    </picture>
  </a>
</p>

Двадцать готовых дел или свой путешественник: языки браузера, клавиши раскладок, часы, страна IP, сеть и тип подключения, браузер, приложения и набранные буквы. Кнопка **Use my device** покажет, что Sherlang думает о вас, а **Edit these clues** превратит это в дело, которое можно крутить дальше. Локально запускается через `npm run demo`.

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-ship.ru-dark.svg">
    <img alt="" src="assets/readme/divider-ship.ru-light.svg" width="100%">
  </picture>
</p>

## Быстрый старт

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

Без бандлера:

```html
<script src="https://cdn.jsdelivr.net/gh/AnnenkovLabs/sherlang@main/dist/sherlang.iife.js"></script>
<script>const r = Sherlang.analyze({ languages: navigator.languages, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });</script>
```

React, Next.js middleware, Cloudflare Workers и Express лежат в [`examples/`](examples), типы в [`types/`](types).

<details>
<summary>Что возвращает <code>analyze()</code></summary>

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

## Всё остальное, что вы ждёте (да, оно есть)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/everything.ru-dark.svg">
    <img alt="React-биндинги, Next.js middleware, Cloudflare Workers, Express и Node, 7 CDN-заголовков, типы TypeScript, один script-тег, ядро без DOM, попап на 60+ языках, запоминает выбор, ?lang= в адресе, спокоен с ботами, Tor и RFP, circuit breaker, кеш на сессию, MIT и 0 зависимостей." src="assets/readme/everything.ru-light.svg" width="100%">
  </picture>
</p>

## Когда сеть врёт

- **Нет IP, не беда.** Решают языки, раскладки и часы; работает и с одним видимым языком (Safari, Brave), офлайн, в SSR и внутри iframe.
- **25 зеркал, один ответ.** Опрашиваются параллельно с таймаутом 2,5 с, сводятся кворумом, сломанные отправляются отдыхать circuit breaker'ом, ответ кешируется на сессию.
- **Ваш CDN знает лучше.** Заголовки Cloudflare, Vercel, CloudFront, Netlify, App Engine, Akamai и Fastly читаются на сервере, без третьих сторон.
- **Раскладки дальше layout map.** Браузер отдаёт только первую латинскую раскладку, поэтому Sherlang ещё и считает характерные буквы, пока человек печатает. Никогда сам текст, никогда поля паролей и карт.

## Приватность

IP-адрес это персональные данные по GDPR: используйте свой эндпоинт или заголовки CDN вместо сторонних зеркал и упомяните это в политике конфиденциальности. Никаких утечек WebRTC и фингерпринтинга, хранится только явный выбор посетителя.

## Документация

| Документ | Что внутри |
| :--- | :--- |
| **[CHANGELOG.md](CHANGELOG.md)** | Что менялось от релиза к релизу |
| **[CONTRIBUTING.md](CONTRIBUTING.md)** | Где живут данные о мире и как добавить правило вместе с тестом |
| **[examples/](examples)** | React, Next.js middleware, Cloudflare Worker, Express, чистый HTML |
| **[types/](types)** | Типы TypeScript для ядра, React и сервера |
| **[demo/](demo)** | Лаборатория, та же, что крутится на GitHub Pages |
| **[scripts/readme-art.py](scripts/readme-art.py)** | Перерисовывает все иллюстрации этой страницы, тёмные и светлые, на двух языках |

<br>

<p align="center"><sub>MIT © 2026 <a href="https://annenkov.me">Олександр Анненков</a> · сделано в Харькове · <a href="README.md">English version</a></sub></p>
