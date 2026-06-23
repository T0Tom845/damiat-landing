# DAMIAT — локальный запуск

Стек для разработки продукта DAMIAT: лендинг, кейсы, личный кабинет, админка и API с авторизацией.

| Компонент | Путь | Порт |
|-----------|------|------|
| PostgreSQL | `services/damiat-api/docker-compose.yml` | `5432` |
| API (Fastify + Prisma + Better Auth) | `services/damiat-api/` | `3001` |
| Frontend (Vite + React) | `templates/damiat-consumer-app/` | `5175` |

Vite проксирует `/api` → `http://127.0.0.1:3001`, поэтому в браузере всё открывается через **http://127.0.0.1:5175**.

---

## Требования

- **Node.js** 20+
- **Docker Desktop** (или другой Docker) — для PostgreSQL
- **npm**

---

## Первый запуск

Из корня репозитория:

```bash
# 1. Зависимости
npm ci
npm ci --prefix services/damiat-api
npm ci --prefix templates/damiat-consumer-app

# 2. PostgreSQL
cd services/damiat-api
docker compose up -d
cd ../..

# 3. Переменные окружения API
cp services/damiat-api/.env.example services/damiat-api/.env

# 4. (Опционально) переменные фронта — дефолты уже подходят для dev
cp templates/damiat-consumer-app/.env.example templates/damiat-consumer-app/.env

# 5. Миграции и seed (пользователи + кейсы)
npm run damiat:api:db:migrate
npm run damiat:api:db:seed
```

---

## Ежедневный запуск

Нужны **два терминала** (PostgreSQL должен быть запущен):

**Терминал 1 — API:**

```bash
npm run damiat:api:dev
```

**Терминал 2 — фронт:**

```bash
npm run damiat:dev
```

Откройте **http://127.0.0.1:5175**

Проверка API: **http://127.0.0.1:5175/api/health** (через прокси Vite) или **http://127.0.0.1:3001/api/health** напрямую.

---

## Маршруты приложения

| URL | Описание | Доступ |
|-----|----------|--------|
| `/` | Лендинг | публичный |
| `/cases/:slug` | Страница кейса | публичный |
| `/login` | Вход | публичный |
| `/cabinet` | Личный кабинет | `user`, `admin` |
| `/admin` | Редактор кейсов | только `admin` |
| `/logout` | Выход | авторизованные |

---

## Тестовые пользователи

Создаются командой `npm run damiat:api:db:seed` (пароль админа — из `DAMIAT_SEED_ADMIN_PASSWORD` в `services/damiat-api/.env`):

| Email | Пароль | Роль |
|-------|--------|------|
| `admin@damiat.ru` | см. `DAMIAT_SEED_ADMIN_PASSWORD` в `.env` (по умолчанию в `.env.example`) | admin |
| `user@damiat.ru` | `user1234` | user |

На **production** задайте свой `DAMIAT_SEED_ADMIN_PASSWORD` (≥12 символов, верхний/нижний регистр, цифра, символ) и не используйте dev-дефолт.

---

## Полезные команды

Из корня репозитория:

```bash
# API
npm run damiat:api:dev          # dev-сервер с hot reload
npm run damiat:api:build        # сборка TypeScript
npm run damiat:api:test         # тесты API

# База данных
npm run damiat:api:db:migrate   # prisma migrate dev
npm run damiat:api:db:seed      # пользователи + кейсы
npm run db:studio --prefix services/damiat-api   # Prisma Studio

# Frontend
npm run damiat:dev              # Vite dev server
npm run damiat:build            # production build

# Тесты отображения кейсов (blocks)
npm run damiat:display:test
```

---

## Переменные окружения

### API — `services/damiat-api/.env`

Скопируйте из `.env.example`. Ключевые значения для локальной разработки:

```env
DATABASE_URL="postgresql://damiat:damiat@localhost:5432/damiat?schema=public"
PORT=3001
CORS_ORIGIN=http://127.0.0.1:5175,http://localhost:5175
BETTER_AUTH_URL="http://127.0.0.1:5175"
BETTER_AUTH_TRUSTED_ORIGINS="http://127.0.0.1:5175,http://localhost:5175"
```

`BETTER_AUTH_URL` — это URL **фронта** (Vite), не API. Cookie и сессии привязаны к origin `5175`.

### Frontend — `templates/damiat-consumer-app/.env`

```env
VITE_DAMIAT_API_BASE=/api
VITE_DAMIAT_APP_ORIGIN=http://127.0.0.1:5175
VITE_DAMIAT_PRICE_API_URL=/api/prices/potato
```

---

## Архитектура dev-окружения

```
Браузер  →  http://127.0.0.1:5175  (Vite)
              │
              ├─ /*           → React SPA
              └─ /api/*       → proxy → http://127.0.0.1:3001  (Fastify)
                                              │
                                              └─ PostgreSQL :5432
```

UI-блоки (`DamiatLandingPage`, `DamiatAdminPage` и т.д.) живут в `@ai-ds/core/blocks/*`. Consumer-приложение подключает их через alias `@core` и прокидывает данные с API.

---

## Частые проблемы

**API падает с ошибкой подключения к БД**

- Убедитесь, что Docker запущен: `docker compose ps` в `services/damiat-api/`
- Поднимите Postgres: `docker compose up -d`

**401 / не работает вход**

- Открывайте сайт только через `http://127.0.0.1:5175`, не через `localhost:5175` и не напрямую `:3001`
- Проверьте, что `BETTER_AUTH_URL` в `.env` API совпадает с origin фронта

**Порт 5175 или 3001 занят**

- Vite настроен с `strictPort: true` — освободите порт или измените его в `vite.config.ts` и синхронизируйте CORS / Better Auth origins

**Нет кейсов на лендинге**

- Запустите seed: `npm run damiat:api:db:seed`

---

## Storybook (блоки без API)

Чтобы смотреть экраны DAMIAT изолированно, без backend:

```bash
npm ci
cd playground && npm ci && cd ..
npm run storybook
```

Раздел **Screens / DAMIAT Product Landing** и связанные stories в `blocks/marketing/Damiat*`.

Подробнее: [DAMIAT-landing-handoff.md](./DAMIAT-landing-handoff.md)
