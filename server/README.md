# Backend «Что в холодильнике?» — День 7

## 1. База данных (Supabase)
1. Создайте проект на https://supabase.com (бесплатный тариф).
2. SQL Editor → вставьте `schema.sql` целиком → Run.
3. Project Settings → API → скопируйте `Project URL` и ключ `service_role` (секретный).

## 2. Деплой на Vercel
1. Создайте отдельный репозиторий и положите в него содержимое папки `server/`:
   `api/[...route].js`, `package.json`, `vercel.json`.
2. `npm i -g vercel` → `vercel login` → `vercel deploy --prod`
3. В панели Vercel → Project → Settings → Environment Variables добавьте:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
   - `SESSION_TTL_MS` = `60000`
   - `ALLOW_FORCE_LOGIN` = `true`
4. Redeploy. Проверка: `https://ИМЯ.vercel.app/api/health` → `{"ok":true,"db":"up"}`.

## 3. Правило одной сессии
- У пользователя может быть **только одна активная сессия** (частичный уникальный индекс).
- Приложение шлёт heartbeat каждые 20 секунд и обновляет `last_seen_at`.
- Вход с другого устройства, пока сессия жива (моложе `SESSION_TTL_MS`), отклоняется: `409 ACCOUNT_BUSY`.
- Пользователь может нажать «Завершить другую сессию» — старая сессия помечается неактивной,
  и то устройство получает `409 SESSION_REVOKED` на ближайшем heartbeat и разлогинивается.
- Если устройство пропало из сети дольше TTL, сессия считается протухшей и вход разрешается.

## 4. Маршруты
| Метод | Путь | Назначение |
|---|---|---|
| GET | `/api/health` | проверка сервера и БД |
| POST | `/api/auth/register` | регистрация + сид данных + сессия |
| POST | `/api/auth/login` | вход с проверкой занятого аккаунта |
| POST | `/api/auth/heartbeat` | продление сессии / проверка отзыва |
| GET | `/api/auth/session` | текущая сессия и история входов |
| POST | `/api/auth/logout` | завершение сессии |
| GET/POST | `/api/recipes` | список / создание |
| PATCH/DELETE | `/api/recipes/:id` | изменение / удаление |
| POST | `/api/recipes/reorder` | порядок карточек |
| GET/POST | `/api/notes` | список / создание |
| PATCH/DELETE | `/api/notes/:id` | изменение / удаление |
| GET/PUT | `/api/fridge` | продукты холодильника |

Все защищённые маршруты требуют заголовок `Authorization: Bearer <token>`.