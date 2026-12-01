# Language-Specific Craft & Pitfalls

Consult only the section for the target language(s) you are translating into.

## Russian (`ru`) & Ukrainian (`uk`)

### Kantselyarit Red-Flag List (Rewrite on Sight)
Avoid these bureaucratic markers in websites and UI copy:
- **Dead verb-noun pairs:** *осуществлять (вход/оплату/поиск)* → *войти / оплатить / искать*; *производить (загрузку/удаление)* → *загружать / удалять*; *предоставлять возможность* → *позволяет / можно*; *являться* → dash or direct verb.
- **Stiff demonstratives:** *данный* (*«данный сервис»*, *«в данном разделе»*) → *этот* or delete completely.
- **English calques:**
  - *«Добро пожаловать обратно»* → *«С возвращением»* / UK *«З поверненням»*
  - *«Пожалуйста, подождите»* → *«Секунду…»* or *«Загружаем…»*
  - *«Что-то пошло не так»* → tell the user what failed and what to do (*«Не удалось сохранить — проверьте интернет и попробуйте снова»*)
  - *«Нажмите здесь»* → describe the target (*«Открыть документацию»*)
  - *«Бесплатная пробная версия»* (nav/CTA) → *«Попробовать бесплатно»* / UK *«Спробувати безкоштовно»*
  - *«Успешно сохранено»* → *«Сохранено»* / UK *«Збережено»*
- **Ukrainian-specific polish:** Avoid Russisms (*«співпадає»* → *«збігається»*, *«прийняти участь»* → *«взяти участь»*, *«вірна адреса»* → *«правильна адреса»*, *«слідуючий»* → *«наступний»*, *«відкрити рахунок»* is fine, *«відкрити вікно»* → *«відкрити»*, *«налаштувати»* instead of *«настроїти»*). Respect the vocative case (*«Привіт, Олександре!»*) when addressing users by name.

### Register, Punctuation & Plurals
- **Address (`ты` / `вы` / `Вы`):** Modern Russian websites use lowercase `вы` (polite plural/universal) or `ты` (indie/dev/gaming). Never write capitalized `Вы` on landing pages or UI buttons unless the brand explicitly demands formal banking/letter etiquette. Same for Ukrainian (`ви` / `ти`).
- **Typography:** Use `«ёлочки»` (`«…»`) for primary quotes, em-dash `—` with spaces around it, and ellipsis `…` (not `...`) when matching polished editorial typography. Use `ё` consistently if the product uses `ё` (prefer keeping `ё` where omission causes ambiguity: *всё*, *ещё*, *тёмная*).
- **Plurals (3 forms):** `one` (1, 21, 31…), `few` (2–4, 22–24…), `many` (0, 5–20, 25–30…):
  - RU: `{n, plural, one {# файл} few {# файла} many {# файлов} other {# файла}}`
  - UK: `{n, plural, one {# файл} few {# файли} many {# файлів} other {# файлу}}`

## Polish (`pl`)
- **Address:** Most modern Polish web apps use informal `ty` (*«Zaloguj się»*, *«Wybierz język»*), avoiding stiff *Pan/Pani*.
- **Plurals (3 forms):** `one` (1 plik), `few` (2–4, 22–24 pliki), `many` (0, 5–21, 25–31 plików).
- **Typography:** Quotes `„…”`, decimal comma (`12,50 zł`).
- **Common trap:** Over-translating English UI into wordy nominalizations (*«Dokonaj wyboru»* → *«Wybierz»*).

## German (`de`) & Dutch (`nl`)
- **Text expansion (30–45%):** German words are significantly longer than English (`Settings` → `Einstellungen`, `Sign up` → `Registrieren`). Check nav bars, tabs, and narrow buttons; shorten phrasing (*«Mehr»*, *«Starten»*, *«Weiter»*) rather than breaking layouts.
- **Address:** Decide upfront between `du` (startups, SaaS, dev tools, consumer — capitalize `du`/`dein` lowercase in modern orthography) and `Sie` (enterprise, finance, government — always capitalized). Never mix them on the same page.
- **Typography:** German quotes `„…”` (or `»…«` in print/Swiss), decimal comma (`12,50 €`), nouns capitalized.
- **Avoid Beamten-Deutsch:** Prefer *«Passwort zurücksetzen»* over *«Zurücksetzung des Passworts durchführen»*.

## Spanish (`es` / `es-419`), French (`fr`), Portuguese (`pt-BR` vs `pt-PT`)
- **Regional splits matter:**
  - `pt-BR` (*você*, *«Salvar»*, *«Baixar»*, *«Usuário»*, *«Idioma»*) vs `pt-PT` (*tu/você*, *«Guardar»*, *«Transferir»*, *«Utilizador»*, *«Língua»*). Never serve `pt-PT` copy to a Brazilian audience or vice versa without labeling clearly.
  - `es-ES` (*vosotros*, *«Ordenador»*, *«Contraseña»*) vs `es-419` (*ustedes*, *«Computadora»*, *«Iniciar sesión»*). Neutral Latin American Spanish (`tú`/`ustedes`) travels broadest when shipping a single `es` build.
- **French typography:** Non-breaking thin/regular space before `:`, `;`, `?`, `!` and inside `« … »` guillemets. Keep buttons punchy (*«Continuer»*, *«Enregistrer»*).

## CJK (`ja`, `zh-Hans`, `zh-Hant`, `ko`)
- **Simplified (`zh-Hans`) vs Traditional (`zh-Hant` / `zh-TW`):** Never confuse them — vocabulary differs, not just characters! (`Software`: 软件 vs 軟體; `Video`: 视频 vs 影片; `Server`: 服务器 vs 伺服器; `Default`: 默认 vs 預設; `Network`: 网络 vs 網路.)
- **Japanese (`ja`):** Use natural polite `です/ます` in explanations, concise noun/verb forms on buttons (`保存`, `続ける`, `ログイン`), full-width punctuation (`。`, `、`, `「…」`), and katakana for modern dev/AI terms (`スキル`, `プロンプト`, `デプロイ`). Avoid stiff translationese starting every sentence with `あなたは…`.
- **Korean (`ko`):** Modern web UI uses friendly polite 해요체 (`선택하세요`, `저장해요`) or clean declarative/imperative labels (`저장`, `계속하기`), not robotic 합쇼체 everywhere unless enterprise banking.

## RTL (`ar`, `he`, `fa`, `ur`)
- **Layout mirroring:** Set `dir="rtl"` on `<html>` (and on individual RTL UI widgets if embedded on an LTR page). Ensure icons with direction (arrows, back/forward, progress bars) mirror while media controls and code blocks stay `dir="ltr"`.
- **Bidi isolation:** Wrap embedded LTR tokens (brand names, emails, URLs, code, version numbers like `v1.0.0`) cleanly so punctuation doesn't jump to the wrong side of the line.
- **Arabic plurals (6 forms):** `zero`, `one`, `two`, `few`, `many`, `other` — always use ICU plural rules.
