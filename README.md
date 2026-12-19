# Nodejs Express Base Code API

A layered (MVC + service) Express 5 base API demonstrating dependency injection,
swappable data stores per module (SQLite / MySQL / MongoDB / Redis / in-memory),
per-service bilingual response catalogs, JWT auth, structured logging, and tests.

## Features

- **Layered modules** (`router → controller → service → repository → model`) wired with **dependency injection** at each module's composition root.
- **Swappable persistence per module** via env — each module ships a real adapter plus an in-memory **mock** (seeded fixtures) so you can run/test with no database.
- **JWT auth** (access + rotating refresh tokens) with an `authenticate` middleware; refresh-token store is pluggable (`sqlite` / `mock` / `redis` with TTL).
- **Per-service response catalogs** (bank-style) — bilingual TH/EN messages + per-service codes; no shared/common catalog.
- **Structured logging** with winston + a per-request context (`x-request-id`, `userId`) via `AsyncLocalStorage`.
- **Tests** with Vitest (unit, DI with fakes) + supertest (integration, no DB).

## Requirements

- Node.js 18+ (uses `node:async_hooks`, `crypto.randomUUID`)
- Optional, only for the real drivers you enable: MySQL, MongoDB, Redis

## Getting started

```bash
npm install
cp .env.example .env     # then edit as needed
npm run dev              # http://localhost:3000
```

Run everything **without any database** (seeded in-memory mocks):

```bash
AUTH_DRIVER=mock TOKEN_DRIVER=mock PRODUCTS_DRIVER=mock ORDERS_DRIVER=mock INVENTORY_DRIVER=mock npm run dev
```

Seeded demo users (mock user store): `user@example.com` / `password123`, `admin@example.com` / `admin123`.

## Configuration

| Env | Default | Notes |
|-----|---------|-------|
| `PORT` | `3000` | |
| `NODE_ENV` | `development` | `production` → JSON logs |
| `LOG_LEVEL` | `debug` (dev) | winston level |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | dev fallback | set real secrets in prod |
| `ACCESS_TOKEN_TTL` / `JWT_REFRESH_TTL` | `15m` / `7d` | |
| `AUTH_DRIVER` | `sqlite` | user store: `sqlite` \| `mock` |
| `TOKEN_DRIVER` | `sqlite` | refresh-token store: `sqlite` \| `mock` \| `redis` |
| `PRODUCTS_DRIVER` | `mongo` | `mongo` \| `mock` |
| `ORDERS_DRIVER` | `mock` | `mysql` \| `mock` |
| `INVENTORY_DRIVER` | `sqlite` | `sqlite` \| `mock` |
| `MYSQL_*` | localhost/root/orders | create the database first |
| `MONGO_URI` | — | required when `PRODUCTS_DRIVER=mongo` |
| `REDIS_URL` | `redis://localhost:6379` | used when `TOKEN_DRIVER=redis` |

Each module uses a different store to showcase the pattern: `auth`+`inventory` → SQLite, `orders` → MySQL, `products` → MongoDB, refresh tokens optionally → Redis.

## API

Base URL: `http://localhost:3000`. Request/response bodies are JSON.

### Auth — `/auth`

| Method | Path | Body | Auth |
|--------|------|------|------|
| POST | `/auth/register` | `{ email, password, name }` | — |
| POST | `/auth/login` | `{ email, password }` | — |
| GET | `/auth/me` | — | `Authorization: Bearer <accessToken>` |
| GET | `/auth/admin` | — | Bearer, **admin** role only |
| POST | `/auth/refresh` | `{ refreshToken }` | — |
| POST | `/auth/logout` | `{ refreshToken }` | — |

Role-based access: the `authenticate` middleware verifies the token and sets `req.user`; `authorize(...roles)` then gates by role (403 `Forbidden` otherwise). `GET /auth/admin` is the example (admin only). Both middlewares are reusable to protect any route.

```bash
# login -> accessToken + refreshToken
curl -X POST localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"password123"}'

# protected route (access token in the Authorization header)
curl localhost:3000/auth/me -H "Authorization: Bearer <accessToken>"

# refresh (refreshToken in the BODY, not the header) -> new pair; old one is revoked
curl -X POST localhost:3000/auth/refresh -H 'Content-Type: application/json' \
  -d '{"refreshToken":"<refreshToken>"}'
```

### Products `/products` · Orders `/orders` · Inventory `/inventory`

Each exposes the same CRUD subset:

| Method | Path | Body |
|--------|------|------|
| POST | `/` | create (see fields below) |
| GET | `/` | list |
| GET | `/:id` | get one (404 if missing) |

- Product: `{ name, price, description? }`
- Order: `{ productSku, quantity, total?, status? }`
- Inventory: `{ sku, quantity?, location? }`

```bash
curl -X POST localhost:3000/products -H 'Content-Type: application/json' -d '{"name":"Desk","price":120}'
curl 'localhost:3000/products?page=1&limit=20'
curl localhost:3000/products/<id>
```

**Pagination:** list endpoints accept `?page=` and `?limit=` (defaults `page=1`, `limit=20`, max `100`; invalid values → 400). The response `result` carries the page in `data` plus `pagination: { page, limit, total, totalPages }`:

```json
{
  "status": { "code": 14000, "message": { "TH": "สำเร็จ", "EN": "Success" } },
  "result": { "data": [], "pagination": { "page": 1, "limit": 20, "total": 5, "totalPages": 1 } },
  "service": "INVENTORY-SERVICE"
}
```

## Response format

Success:

```json
{
  "status": { "code": 11000, "message": { "TH": "เข้าสู่ระบบสำเร็จ", "EN": "Login successful" } },
  "result": { "data": { } },
  "service": "AUTH-SERVICE"
}
```

Error (unknown request fields are stripped; only real field errors are returned):

```json
{
  "status": {
    "code": 11422,
    "message": { "TH": "ข้อมูลไม่ถูกต้อง", "EN": "Validation failed" },
    "errors": { "email": ["Invalid email address"] }
  }
}
```

`code` is a per-service number (`auth 11xxx`, `products 12xxx`, `orders 13xxx`, `inventory 14xxx`); the HTTP status is separate. `service` identifies the responding module.

## Auth flow (client)

1. `POST /auth/login` → keep `accessToken` (short-lived) and `refreshToken` (long-lived).
2. Send `Authorization: Bearer <accessToken>` on protected routes.
3. On expiry, `POST /auth/refresh` with the refresh token → store the **new** pair (the old refresh token is rotated/revoked).
4. `POST /auth/logout` to revoke the refresh token.

## Testing

```bash
npm test          # run once
npm run test:watch
```

Vitest unit tests inject fakes via DI (no DB); supertest integration tests run the app with mock drivers (no DB). GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci && npm test` on push/PR to `main`.

## Docker (optional, for the real drivers)

Spin up MySQL, MongoDB and Redis locally:

```bash
docker compose up -d
```

Then point the drivers at them in `.env` (e.g. `ORDERS_DRIVER=mysql`, `PRODUCTS_DRIVER=mongo`, `TOKEN_DRIVER=redis`). The `orders` database is created automatically.

## Project structure

```
src/
  app.js                 # express app (middleware + routers)
  index.js               # dotenv + DB bootstrap + listen
  common/                # errors, validation, utils (logger, jwt, env, request-context), constants
  configs/               # db (sqlite), mysql, mongo, redis, drivers
  modules/<name>/        # index (composition root) + controllers/ services/ repositories/ models/ constants/ validations/
```

See `CLAUDE.md` for the architecture in depth.
