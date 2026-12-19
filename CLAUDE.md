# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the dev server with nodemon (entrypoint `src/index.js`).
- No build step, linter script, or test runner yet. `npm test` is a placeholder that exits 1. Formatting is governed by `.prettierrc` (single quotes, semicolons, 2-space tabs, 120 print width).
- Copy `.env.example` to `.env` before running. `PORT` falls back to `3000` if unset (`src/common/constants/config.js`); other config (secrets, app name) is read from env and is otherwise `undefined`.

## Project skills

Two skills live in `.agents/skills/` and should guide code changes here:
- **`modern-javascript-patterns`** — the house style: `const` by default, arrow functions, destructuring, async/await, optional chaining / nullish coalescing (`?.`, `??`) instead of defensive helpers, small single-purpose functions.
- **`javascript-testing-patterns`** — Jest/Vitest conventions (AAA, mock dependencies, fixtures) for when tests get added. The project currently has no tests.

## Architecture

### Layered modules

Each feature lives under `src/modules/<name>/` and follows a strict layering. `auth` is the reference module to copy:

```
modules/<name>/
  index.js                 # composition root: builds deps, defines routes, mounts the module's error handler
  controllers/             # thin: wrapped in asyncHandler, call service, pass result to responseBuilder
  services/                # business logic; throws ApplicationError built from this module's response catalog
  repositories/            # data access ONLY (returns promises, normalizes rows to a plain shape); one file per driver + a *.memory mock
  models/                  # Sequelize models / Mongoose schemas; models/index.js binds them to a connection & re-exports
  constants/               # <name>.response.js — this service's own SUCCESS/ERROR response catalog
  validations/             # Zod schemas, one per operation, exported named (e.g. LoginSchema)
```

Request flow: `router → validate → controller → service → repository → model`. Controller, service, and repository are exported as **classes** and wired together via **constructor injection** at the module's composition root (`modules/auth/index.js`): `new AuthController(new AuthService(new AuthRepository(), new ArgonService()))`. This is the only place concrete dependencies are chosen — services never `require` a concrete repository, so unit tests can inject fakes (no DB, no real hashing). Keep responsibilities strict: controllers are a thin HTTP layer (no business logic), services hold the business logic, repositories are pure data access (no business logic). Controllers use class-field arrow methods so `this` stays bound when passed as route handlers, and wrap bodies in `asyncHandler` (`src/common/utils/async-handler.js`) so errors flow to the error middleware without per-method try/catch.

The `auth` module is backed by Sequelize: `repositories/auth.repository.js` uses the `User` / `RefreshToken` models, and the service hashes/verifies passwords with the Argon hasher (`common/utils/argon.js`), storing `passwordHash` (never plaintext). Login/refresh issue **real JWTs** via `common/utils/jwt.js` (`signAccess`/`signRefresh`/`verifyAccess`/`verifyRefresh`, secrets/TTL from `CONFIG` with dev fallbacks); the refresh token is persisted and rotated on `/refresh`. There are no seeded users, so `login` requires registering first (or add a seeder).

`modules/auth/middlewares/authenticate.middleware.js` protects routes: it verifies the `Bearer` access token, sets `req.user = { id, role }`, and calls `requestContext.setUserId()` so the user shows in logs; failure throws the auth module's `UNAUTHORIZED`. `authorize.middleware.js` (`authorize(...roles)`) runs after it and gates by role, throwing `FORBIDDEN` otherwise. Both are reusable to protect any route. `GET /auth/me` (authenticated) and `GET /auth/admin` (`authorize('admin')`) are the examples.

Models are defined as factory functions `(sequelize) => Model` (see `models/user.model.js`); `models/index.js` is the single place that owns the sequelize instance — it initializes each model, declares associations, and exports the models (not `sequelize`). Model files never import the db config directly.

A new module is activated by importing its router in `src/index.js` and calling `app.use('/<name>', router)`.

### Validation

`src/common/validation/validate.js` exports `validate(schemas, moduleResponse)` — a middleware factory, where `schemas` is `{ body?, query?, params? }`. It uses `schema.safeParse()` (never throws), collects per-field errors as `string[]` (multiple messages per field are not overwritten), and on failure calls `next(new ApplicationError(moduleResponse.ERROR.VALIDATION_ERROR, { errors }))`. On success it stores the stripped/transformed data on `res.locals.validated[part]` — **not** on `req`, because Express 5 makes `req.query` read-only. Controllers read the validated input from `res.locals.validated.body` / `.params` / `.query`.

Usage at the router: `router.post('/', validate({ body: CreateSchema }, MODULE_RESPONSE), handler)`. Zod lives only in the schemas + this middleware — the error handler is Zod-free.

### Error + response envelope — per-service response catalogs (no shared/common catalog)

All responses use the singleton `src/common/utils/response-builder.js`. The envelope is bilingual (TH/EN) with a per-service numeric `code` (distinct from the HTTP status):

```json
{ "status": { "code": <int>, "message": { "TH": "...", "EN": "..." } },
  "result": { "data": ... }, "service": "<SERVICE>" }
```

The `service` field is each module's own `SERVICE` constant from its catalog (e.g. `AUTH-SERVICE`), set per request via `res.locals.service` by a one-line middleware in the module router — no per-request string work. Validation schemas strip unknown keys (no `.strict()`), so extra fields are ignored rather than rejected.

Each service owns its **entire** response catalog (bank-style) — there is NO shared/common catalog:
- `modules/<name>/constants/<name>.response.js` exports `<NAME>_RESPONSE = { SUCCESS: {...}, ERROR: {...} }`. `ERROR` includes the service's own `VALIDATION_ERROR` and `INTERNAL_ERROR` as well as domain errors. Each entry is `{ HTTP, CODE, MESSAGE_TH, MESSAGE_EN }`, `CODE` prefixed per service (auth `11xxx`, products `12xxx`, orders `13xxx`, inventory `14xxx`).
- Controllers pass the success entry to `ResponseSuccessWithData(res, data, <NAME>_RESPONSE.SUCCESS.X)`. Services `throw new ApplicationError(<NAME>_RESPONSE.ERROR.X)`.
- `src/common/errors/error-handler.js` is a **factory** `createErrorHandler(moduleResponse)`. Each module mounts its own at the END of its router: `router.use(createErrorHandler(<NAME>_RESPONSE))`. It is **Zod-free** — it serializes an `ApplicationError` as-is, and treats anything else as genuinely unexpected: it logs the source error (stack) via the logger and returns the module's `INTERNAL_ERROR` (500). Request validation is already handled upfront by the validation middleware. There is no global error middleware in `src/index.js`.
- Logging uses a shared `winston` logger (`src/common/utils/logger.js`) — pretty/colorized in dev, JSON in prod, level via `LOG_LEVEL`. HTTP access logs go through `morgan` piped into the logger; DB/bootstrap logs use it directly.
- **Request context** (`src/common/utils/request-context.js`) uses Node's `AsyncLocalStorage` (no external package). The `request-context.middleware.js` is mounted **first** in `src/index.js`: it reads/generates `x-request-id` (echoed on the response) and runs the request inside `als.run({ requestId, userId })`. The logger auto-injects `requestId`/`userId` into every line; `getRequestId()`/`getUserId()`/`setUserId()` are null-safe outside a request. Call `setUserId()` from an auth middleware after verifying a token. Keep passing `userId` into service methods explicitly — context is for logging/tracing/audit only, not a substitute for parameters.
- `ApplicationError` (`src/common/errors/application-error.js`) is built from a catalog entry + optional `detail`; carries `http`, `code`, `message_th`, `message_en`, `detail`. `ResponseBuilder` is catalog-agnostic — callers always supply the message entry.
- `CONFIG` (`src/common/constants/config.js`) is the single mapping from `process.env` to app config — add new env vars here, not scattered `process.env` reads.

### Persistence — multiple data stores, one per module

Different modules intentionally use different databases to demonstrate swappable persistence behind the repository seam:

| Module | Store | Driver | Connection config |
|--------|-------|--------|-------------------|
| `auth`, `inventory` | SQLite | Sequelize | `configs/db.js` (shared instance, `syncDB()`) |
| `orders` | MySQL | Sequelize | `configs/mysql.js` (`syncMySQL()`) |
| `products` | MongoDB | Mongoose | `configs/mongo.js` (`connectMongo()`) |

Each module selects its repository at its composition root via a per-module env var read from `configs/drivers.js` (`AUTH_DRIVER`, `TOKEN_DRIVER`, `PRODUCTS_DRIVER`, `ORDERS_DRIVER`, `INVENTORY_DRIVER`). Every module ships interchangeable repository implementations (flat under `repositories/`, named `*.<driver>.repository.js`) with the **same method contract**:
- real adapters: `*.sequelize.repository.js` / `*.mongo.repository.js` (each owns its model/schema), and
- a `*.memory.repository.js` **mock** that holds no connection and seeds JSON fixtures (for tests / DB-less dev). Set the driver to `mock`.

`auth` splits its data into two independently-chosen stores: a **user store** (`AUTH_DRIVER` = `sqlite` | `mock`; the mock seeds `user@example.com`/`password123` and `admin@example.com`/`admin123` with real Argon hashes so login works with no DB) and a **refresh-token store** (`TOKEN_DRIVER` = `sqlite` | `mock` | `redis`). The Redis adapter (`configs/redis.js`, env `REDIS_URL`) stores each token with a TTL derived from the refresh JWT's `exp`. Refresh tokens carry a unique `jti` so each issuance is distinct and rotation works. The refresh-token store keeps `userId` as a plain column (no FK to users), so the two stores stay independent.

**Adapter rule:** every repository normalizes its output to a plain, store-agnostic shape (e.g. Mongo's `_id` → `id`) so the service never sees DB-specific fields. Composition roots use **lazy `require`** inside the driver map so an unused driver's dependency/connection is never loaded (run entirely on `mock` with no DB installed).

`src/index.js` connects only the stores actually in use (based on the drivers) and treats a failed optional connection as non-fatal — the app still boots. Sequelize models register on their instance when the module's composition root is required (at app load), before `sync()` runs.
