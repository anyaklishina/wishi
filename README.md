# Wishi Firebase

Восстановленная копия сайта `https://annswishi.web.app/` для дальнейшей разработки.

## Структура

- `public/index.html` - страница и стили.
- `public/app.js` - карточки подарков и работа с Firestore.
- `public/firebase-config.js` - публичная конфигурация веб-приложения Firebase.
- `data/gifts-export.json` - сохранённая копия 19 товаров из Firestore.
- `firebase.json` - конфигурация Firebase Hosting.
- `.firebaserc` - связь с проектом `annswishi`.

## Важно

Исходная история Git и Firestore Rules не входят в опубликованные файлы Hosting.
Текущий `app.js` обращается к коллекции `gifts` и автоматически добавляет встроенный набор подарков, если коллекция пуста.

## Локальный запуск

```powershell
node dev-server.mjs
```

После запуска сайт доступен по адресу `http://127.0.0.1:4173`.
