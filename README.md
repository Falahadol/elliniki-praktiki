# Ελληνική Πρακτική

Упражнения по греческому: показывается форма глагола, нужно выбрать лицо (εγώ, εσύ, …).
Интерфейс на греческом, переключатель RU в шапке; тексты — в `src/i18n/messages.ts`.
Вход через Google нужен только для статистики (точность, трудные формы, серия дней).

Сайт: https://elliniki-praktiki.web.app

## Добавить глаголы

Глаголы лежат в [`src/content/conjugation.json`](src/content/conjugation.json):

```json
{ "forms": ["γράφω", "γράφεις", "γράφει", "γράφουμε", "γράφετε", "γράφουν"], "translation": "писать" }
```

- `forms` — ровно 6 форм в порядке `persons`: εγώ, εσύ, αυτός/αυτή/αυτό, εμείς, εσείς, αυτοί/αυτές/αυτά.
- `translation` — перевод инфинитива на русский, показывается по кнопке «Перевод».
- Группы: A, B1, B2 (правильные по типу спряжения) и `irregular` (Ανώμαλα: είμαι, λέω, τρώω, πάω…).
- Новая группа — новый объект в `groups` с уникальным `id`. Не меняйте `id` существующих групп: по нему хранится статистика.

`npm test` проверяет, что у каждого глагола 6 форм и есть перевод.

## Команды

```powershell
npm install
npm run dev
npm test
npm run build
npx firebase deploy
```

## Деплой

Push в `main` — GitHub Actions прогоняет тесты, собирает сайт и публикует его на Firebase Hosting.
Pull request получает превью-ссылку. Конфиг Firebase для сборки лежит в переменных репозитория
(`Settings → Secrets and variables → Actions → Variables`), ключ сервисного аккаунта — в секрете
`FIREBASE_SERVICE_ACCOUNT_ELLINIKI_PRAKTIKI`. Правила Firestore (`firestore.rules`) публикуются вручную:
`npx firebase deploy --only firestore:rules`.

`.env.local` (не в git) содержит web-конфиг Firebase для локальной разработки. Список ключей — в `.env.example`; значения выдаёт
`npx firebase apps:sdkconfig WEB`.
