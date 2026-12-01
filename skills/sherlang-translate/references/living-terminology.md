# Living Domain Terminology Matrix

Use this reference during **Pass 1 (Recon & Living Term Map)** to avoid the #1 failure mode of LLM website translation: translating modern, community-established terms into stiff textbook words that alienate real users.

## The Decision Rule: Peer Chat Test

Before translating any recurring domain term, ask:

> *How do native practitioners in this exact industry name this thing in real chats, YouTube breakdowns, docs, and native apps?*

The same English word translates **differently depending on domain**:

| Source term | Niche / Product Context | Natural RU | Natural UK | Natural DE / PL | Textbook Trap (Avoid in this niche!) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Skills** | AI agents / Claude / CLI plugins | **Скиллы** | **Скіли** / **Скілли** | **Skills** (DE) / **Skille** or **Skills** (PL) | ❌ *Навыки / Навички* (sounds like an HR resume) |
| **Skills** | Resume / HR / Education | **Навыки** | **Навички** | **Fähigkeiten** / **Umiejętności** | ❌ *Скиллы* (too slangy for formal HR) |
| **Prompt** | LLMs / AI tools | **Промпт** | **Промпт** | **Prompt** | ❌ *Подсказка / Підказка* (means UI tooltip!) |
| **Tokens** | LLMs / Crypto / Auth | **Токены** | **Токени** | **Tokens** / **Tokeny** | ❌ *Жетоны / Маркеры* |
| **Agent** | AI coding/autonomous agents | **Агент** | **Агент** | **Agent** | ❌ *Посредник / Представитель* |
| **Workflow** | Automation / AI / DevOps | **Воркфлоу** (dev) / **Сценарий** (general) | **Воркфлоу** / **Сценарій** | **Workflow** | ❌ *Рабочий процесс* (stiff on buttons/tabs) |
| **Plugin** | IDEs / CMS / Agents | **Плагин** | **Плагін** | **Plugin** / **Wtyczka** | ❌ *Подключаемый модуль* |
| **Deploy** | Hosting / CI / DevTools | **Деплой** / **Выкатить** | **Деплой** / **Задеплоїти** | **Deploy** / **Deployment** | ❌ *Развертывание* (unless formal enterprise) |
| **Dashboard** | Modern SaaS / Analytics | **Дашборд** (pro) / **Обзор** or **Главная** (consumer) | **Дашборд** / **Огляд** | **Dashboard** / **Panel** | ❌ *Приборная панель* (sounds like a car) |
| **Workspace** | Collaboration / Dev / SaaS | **Воркспейс** (dev) / **Пространство** (general) | **Воркспейс** / **Простір** | **Workspace** | ❌ *Рабочая область* (feels like Windows 98) |
| **Onboarding** | SaaS / Product | **Онбординг** (B2B/pro) / **Быстрый старт** (end-user) | **Онбординг** / **Швидкий старт** | **Onboarding** / **Erste Schritte** | ❌ *Введение в должность / Адаптация* |
| **Webhook** | APIs / Integrations | **Вебхук** | **Вебхук** | **Webhook** | ❌ *Веб-перехватчик* |
| **Endpoint** | APIs / Backend | **Эндпоинт** | **Ендпоінт** | **Endpoint** / **Endpunkt** | ❌ *Конечная точка* (in dev docs) |
| **Commit / Branch / PR** | Git / DevTools | **Коммит / Ветка / PR** | **Коміт / Гілка / PR** | **Commit / Branch / PR** | ❌ *Фиксация / Запрос на слияние* |
| **Cache** | Performance / Web | **Кэш** | **Кеш** | **Cache** | ❌ *Промежуточное хранилище* |
| **Popup / Modal** | Web / Marketing / UI | **Попап** (product/marketing) / **Окно** (end-user) | **Попап** / **Вікно** | **Popup** / **Modal** | ❌ *Всплывающее диалоговое окно* |
| **Roadmap** | Startups / OSS / SaaS | **Роадмап** (tech) / **Планы** (general) | **Роадмап** / **Плани** | **Roadmap** | ❌ *Дорожная карта* (bureaucratic cliché) |
| **Benchmarks** | AI / Perf / Hardware | **Бенчмарки** / **Замеры** | **Бенчмарки** / **Заміри** | **Benchmarks** | ❌ *Эталонные тесты* |
| **Changelog** | Releases / OSS | **Чейнджлог** / **Что нового** | **Чейнджлог** / **Що нового** | **Changelog** | ❌ *Журнал изменений* (fine only in enterprise) |
| **Feature** | Product / Tech | **Фича** (casual) / **Функция** or **Возможность** (clean UI) | **Фіча** / **Можливість** | **Feature** / **Funktion** | Choose by register: *Фича* in dev/indie, *Возможность* in consumer SaaS |
| **Pricing** | SaaS Nav | **Тарифы** / **Цены** | **Тарифи** / **Ціни** | **Preise** / **Cennik** | ❌ *Ценообразование* (academic economics!) |
| **Sign in / Sign up** | Auth UI | **Войти** / **Регистрация** or **Создать аккаунт** | **Увійти** / **Реєстрація** | **Anmelden / Registrieren** · **Zaloguj / Załóż konto** | ❌ *Авторизоваться / Зарегистрироваться в системе* |
| **Settings** | App UI | **Настройки** | **Налаштування** | **Einstellungen** / **Ustawienia** | ❌ *Параметры конфигурации* |
| **Dark mode** | App UI | **Тёмная тема** | **Темна тема** | **Dunkelmodus** / **Tryb ciemny** | ❌ *Тёмный режим* (literal English calque) |
| **Cookie / Privacy** | Web / Legal | **Куки** (casual) / **Файлы cookie** (formal) | **Кукі** / **Файли cookie** | **Cookies** | ❌ *Печенье* (classic MT disaster) |

## Non-English Technical Borrowing Patterns

The same principle holds beyond Slavic languages:
- **Japanese (JA):** Tech & AI communities use katakana loanwords (`スキル`, `プロンプト`, `ワークフロー`, `デプロイ`, `ダッシュボード`, `トークン`) — translating `Prompt` to `指示文` on an AI developer tool feels outdated, whereas `プロンプト` is instant and native.
- **German (DE):** Developer and SaaS interfaces keep English nouns directly (`Skills`, `Prompts`, `Workspace`, `Deploy`, `Dashboard`, `Tokens`) with German verbs/articles (*«Deployen»*, *«Dein Workspace»*), rather than forced compounds like *«Einsatzbereitstellung»*.
- **Spanish / French (ES / FR):** Balance between global tech terms (`Prompt`, `Webhook`, `API`, `Tokens`, `Dashboard` in LATAM/dev ES) and idiomatic native terms (`Panel` in consumer ES, `Tableau de bord` in FR, `Déploiement` in formal FR). Never invent fake English borrowings where a crisp native word is standard.
- **Polish (PL):** Tech teams naturally use `Prompt`, `Deploy`, `Webhook`, `Tokeny`, `Plugin` (or `Wtyczka`), `Panel` / `Dashboard`.

## Consistency Rule

Once you choose a term in Pass 1 (e.g., `Скиллы`, `Тарифы`, `Тёмная тема`), use that exact term **everywhere** — nav bar, hero, tooltips, docs links, and error messages. Mixing `Скиллы` in the hero and `Навыки` in the settings tab immediately exposes a patchy translation.
