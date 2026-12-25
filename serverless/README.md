# Свой API для «Что в холодильнике?»

Функция-прокси к TheMealDB с CORS и кэшем на 5 минут. Нужна, если преподаватель требует
собственный опубликованный endpoint, а не только внешний сервис.

## Vercel
1. Создайте отдельный репозиторий, положите файл `vercel/api/recipes.js` в `api/recipes.js`.
2. `npx vercel deploy --prod`
3. Адрес: `https://ИМЯ-ПРОЕКТА.vercel.app/api/recipes`

## Netlify
1. Создайте репозиторий, положите `netlify/functions/recipes.js` в `netlify/functions/recipes.js`.
2. Добавьте `netlify.toml`:

```toml
[build]
  functions = "netlify/functions"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200