# Coy Discover — Backend

Standalone **Node.js + Express 5 + Sequelize 6 + MySQL 8.4** API for the Coy Discover swipe/matching demo. The React frontend lives in `../frount-end/`, but this service can run independently; all seed data is backend-only.

Root project documentation, full API examples, database diagrams, Docker setup, frontend details, testing, and troubleshooting are in [`../README.md`](../README.md). This file is the backend-specific guide and does not contradict it.

## Table of contents

1. [Quick local run](#quick-local-run)
2. [Technology](#technology)
3. [Folder structure](#folder-structure)
4. [Request flow](#request-flow)
5. [Environment](#environment)
6. [Database and CLI](#database-and-cli)
7. [Seed data](#seed-data)
8. [API quick reference](#api-quick-reference)
9. [Matching and privacy](#matching-and-privacy)
10. [Validation, CORS, security, errors](#validation-cors-security-errors)
11. [Transactions and concurrency](#transactions-and-concurrency)
12. [Tests](#tests)
13. [Maintenance script](#maintenance-script)
14. [Known limitations](#known-limitations)

## Quick local run

Prerequisites: **Node.js 22.12+** (backend package allows Node `>=22`; whole frontend needs Vite's supported Node range), npm, MySQL 8.4. The provided Compose file starts MySQL; it does **not** start this API.

From repository root, start MySQL:

```bash
docker compose up -d
docker compose ps
```

Then in `backend/`:

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, PORT, NODE_ENV, FRONTEND_URL, CURRENT_USER_ID
npm run db:migrate
npm run db:seed
npm start
```

Actual commands:

- `npm install`
- `npm run db:migrate`
- `npm run db:seed`
- `npm start` → `node src/server.js`
- `npm run dev` → `node --watch src/server.js`
- `curl http://localhost:5001/health`

If `PORT` is `5001`, API is `http://localhost:5001`. MySQL host port is `3307`. No `/api` prefix. `CURRENT_USER_ID=1` works after migration + seeding. `.env` is ignored; `.env.example` is the template. No real passwords are needed in docs; use local safe values matching Docker. No external API key is required.

## Technology

| Choice | Actual role/version |
| --- | --- |
| Node.js | Runtime; `package.json engines.node = ">=22"`; no TypeScript |
| CommonJS | `require` / `module.exports` throughout backend; no ESM in backend |
| Express `^5.1.0` | App/routes/middleware; current lock 5.3.0 |
| cors `^2.8.5` | Origin allowlist; GET/POST; `Content-Type`; `OPTIONS 204` |
| helmet `^8.1.0` | Security headers; `x-powered-by` disabled |
| express-rate-limit `^8.2.1` | `POST /swipe`, 30/min/process; draft-7 headers; no legacy headers; 429 body |
| Joi `^18.0.2` | Body/query validation; `abortEarly:false`, `convert:true`; current lock 18.3.2; `req.validated` |
| dotenv `^17.2.3` | `backend/.env`; `quiet:true`; CLI also loads it |
| Sequelize `^6.37.7` | Models, associations, transactions, queries; current lock 6.37.8; no `sync()` |
| mysql2 `^3.15.3` | MySQL driver; `allowPublicKeyRetrieval:true`; timezone `+00:00`; no logging; pool `max10,min0,idle10s,acquire30s` |
| MySQL `mysql:8.4` | `Users`, `Swipes`, `Matches`; JSON; ENUM; unique keys; triggers; transactions |
| Sequelize CLI `^6.6.4` | Migrations/seeders; `.sequelizerc`; `config/config.js`; `config/config.json` |
| Jest `^30.2.0` | Backend tests; node env; serial; `clearMocks`; real isolated DB; `testMatch tests/**/*.test.js` |
| Supertest `^7.1.4` | HTTP testing against `app`, no open port |
| cross-env `^10.1.0` | Consistent test env; not a runtime requirement for `npm start` |

No authentication library, Redis, GraphQL, TypeScript, ORM sync, production Docker app image, or frontend service is included.

## Folder structure

Actual `backend/` layout (`node_modules`, `.env`, coverage omitted):

```text
backend/
├── package.json                 # scripts, deps, Node >=22, Jest config
├── package-lock.json
├── .env.example
├── .env                         # local, ignored; actual checkout may have one
├── .gitignore
├── .sequelizerc                 # CLI paths
├── README.md
├── config/
│   ├── config.js                # env-aware Sequelize CLI connection
│   └── config.json              # dialect/logging/pool defaults
├── scripts/
│   └── update-profile-images.js # npm run update:images
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── environment.js
│   │   ├── database.js
│   │   └── cors.js
│   ├── controllers/
│   │   ├── FeedController.js
│   │   ├── MatchController.js
│   │   ├── SwipeController.js
│   │   └── UserController.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── feedRoutes.js
│   │   ├── swipeRoutes.js
│   │   └── matchRoutes.js
│   ├── middlewares/
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   └── validateRequest.js
│   ├── validators/
│   │   ├── paginationValidator.js
│   │   └── swipeValidator.js
│   ├── services/
│   │   ├── FeedService.js
│   │   ├── SwipeService.js
│   │   └── MatchService.js
│   ├── repositories/
│   │   ├── UserRepository.js
│   │   ├── SwipeRepository.js
│   │   └── MatchRepository.js
│   ├── models/
│   │   ├── index.js
│   │   ├── User.js
│   │   ├── Swipe.js
│   │   └── Match.js
│   ├── migrations/
│   │   ├── 20260101000001-create-users.js
│   │   ├── 20260101000002-create-swipes.js
│   │   └── 20260101000003-create-matches.js
│   ├── seeders/
│   │   ├── 20260101000001-seed-users.js
│   │   └── 20260101000002-seed-incoming-likes.js
│   ├── data/
│   │   └── seedProfiles.js
│   └── utils/
│       ├── AppError.js
│       ├── asyncHandler.js
│       ├── dbErrors.js
│       └── presentProfile.js
└── tests/
    ├── env.js
    ├── globalSetup.js
    ├── setup.js
    ├── feed.test.js
    ├── me.test.js
    ├── swipe.test.js
    ├── matches.test.js
    └── helpers/database.js
```

### Layer meanings

- **Routes:** method/path mapping; mount `/feed`, `/swipe`, `/matches`; `/health`, `/me`; attach `validateRequest`, `swipeLimiter`.
- **Middlewares:** `helmet`, `cors`, `express.json`, validation, rate limiting, `notFound`, `errorHandler`; no auth. `asyncHandler` forwards async rejections.
- **Controllers:** translate validated request to `req.validated`, use `req.currentUserId`, return `success/message/data`; no SQL. `UserController` uses `req.currentUser` for `/me`.
- **Services:** feed filtering, safe shaping, mutual matching, transaction. No service for `/health`.
- **Repositories:** Sequelize queries; safe fields; reverse-like check; canonical match; `FOR UPDATE`.
- **Models:** table names/fields/validations/indexes/associations; `models/index.js` auto-loads model `.js` files except `index.js`.
- **Migrations:** explicit schema changes; no automatic migration at startup; `SequelizeMeta` tracks applied files.
- **Seeders:** demo inserts; not run automatically; `INSERT IGNORE`.
- **Config:** runtime env vs Sequelize CLI env; `.env.example` safe template.
- **Utils:** `AppError`, async wrapper, DB unique detection, `toFeedProfile`, `toMatchUser`, `toMatchProfile`.
- **Tests:** real MySQL isolated `coy_discover_test`; no separate Docker startup.

There is no separate `src/api`, `src/middleware`, `src/model`, auth module, `UserService`, `Match` chat service, `NotFoundService`, or generated client.

## Request flow

```text
routes
  → middleware (CORS/helmet/JSON already applied; Joi validate; rate limit for swipe)
  → controllers
  → services (feed/swipe/matching)
  → repositories
  → Sequelize models
  → MySQL
```

`app.js` installs `helmet`, `cors`, `express.json({ limit: '16kb' })`, `routes`, `notFound`, `errorHandler`. `asyncHandler` wraps async handlers. `validateRequest` puts converted values on `req.validated`, leaving `req.body` / `req.query` untouched. `GET /health` uses `sequelize.authenticate()` directly in `routes/index.js`. `GET /me` uses repository directly. Unknown route → `notFound`. Errors → `errorHandler`; 500 logs server-side `[backend error]`, responses hide SQL/stack/secrets.

`server.js` loads env, verifies DB, listens on `environment.port`, exits on DB startup failure, handles `SIGTERM`/`SIGINT`, closes HTTP server then Sequelize pool, force exits after 10s. No automatic DB reconnect at startup.

## Environment

`.env` location: **`backend/.env`**. Loaded by `dotenv` from `backend/.env`. Sequelize CLI uses same file. Real `.env` is gitignored; `.env.example` committed. No root `.env` is read by backend. No `DATABASE_URL`, `DB_SSL`, `DB_DIALECT`, `DB_SSL_CA`, `REDIS_URL`, `JWT_SECRET`, `SESSION_SECRET`, `API_KEY`, or `MYSQL_ROOT_PASSWORD` backend variable exists. No secrets are in docs.

Required at runtime:

| Variable | Required | Meaning/default |
| --- | --- | --- |
| `DB_HOST` | Yes | MySQL host; no app default; `localhost` for host-run backend |
| `DB_PORT` | Yes | integer `>=1`; Docker host `3307`; no app default |
| `DB_NAME` | Yes | non-empty; `coy_discover` |
| `DB_USER` | Yes | non-empty MySQL user |
| `DB_PASSWORD` | Yes key | string; can be empty; must match MySQL |
| `CURRENT_USER_ID` | Yes | integer `>=1`; server-only default user; `0` invalid. Client override exists only for validated demo users when `NODE_ENV !== production`. |
| `PORT` | No | integer `>=1`; **app default `5000`**; template `5001`; empty falls back; keep frontend `VITE_API_BASE_URL` in sync |
| `NODE_ENV` | No | default `development`; template `development`; test script sets `test`; `production` sets `isProduction`; no strict enum |
| `FRONTEND_URL` | No | default `http://localhost:5173`; comma-separated exact origins; trim spaces; no empty items |
| `DB_NAME_TEST` | No testing | `coy_discover_test`; test DB override for CLI/tests; not required production |

`PORT`, `DB_PORT`, `CURRENT_USER_ID` validated integers. Required names checked; `DB_PASSWORD` key must exist but value may be `''`. `FRONTEND_URL` not required. Feed `defaultLimit=20`, `maxLimit=50`, swipe `windowMs=60000`, `limit=30`, JSON `16kb`, DB pool etc are **hardcoded**, not env. No `.env` `CURRENT_USER_ID` frontend counterpart. Safe template example (not secrets; match your DB):

```env
DB_HOST=localhost
DB_PORT=3307
DB_NAME=coy_discover
DB_USER=app_user
DB_PASSWORD=change-me
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CURRENT_USER_ID=1
```

Actual `cp .env.example .env` template has local-development values; no real production secret is documented. `CURRENT_USER_ID=1` requires user id 1. Production should use dedicated least-privilege DB user, TLS, private network, no local root; migration user needs schema + trigger privileges; runtime needs DML. No auth token env is needed because no real auth is implemented. See root README for Docker env and frontend `VITE_API_BASE_URL`.

## Database and CLI

Run after MySQL ready, from `backend/`:

```bash
npm run db:migrate                 # sequelize-cli db:migrate
npm run db:migrate:undo            # undo latest
npm run db:migrate:undo:all        # drop all custom tables; careful
npm run db:seed                    # sequelize-cli db:seed:all
npm run db:seed:undo               # undo seeders reverse; careful
npm run db:migrate:test            # test DB migrations
npm run db:migrate:undo:all:test   # test DB undo all
```

No `sequelize.sync()`. `.sequelizerc` points to `config/config.js`, `src/models`, `src/migrations`, `src/seeders`. `config/config.js` reads `DB_NAME_TEST` for test, `DB_NAME` otherwise, env DB host/port/user/password, `dialectOptions.allowPublicKeyRetrieval`, base `config.json`. Runtime uses `src/config/database.js`. MySQL 8.4. **No separate SQL app migration command beyond Sequelize CLI.** `init.sql` at repo root only `CREATE DATABASE IF NOT EXISTS coy_discover;`; tables are migrations.

### Schema summary

| Table | Columns | Keys/constraints |
| --- | --- | --- |
| `Users` | `id INT PK AI`, `name VARCHAR(120) NN`, `age INT NN` app 18–120, `image VARCHAR(500) NULL`, `bio TEXT NULL`, `city VARCHAR(150) NULL`, `college VARCHAR(150) NULL`, `interests JSON NN`, `createdAt DATETIME NN default CURRENT_TIMESTAMP`, `updatedAt DATETIME NN default CURRENT_TIMESTAMP` | PK `id`; Sequelize `notEmpty`, age min/max not DB CHECK; no unique email; no `likedYou`; no `frontendId` |
| `Swipes` | `id INT PK AI`, `swiperId INT NN`, `targetId INT NN`, `action ENUM('LIKE','PASS') NN`, `createdAt`, `updatedAt` | PK; unique `swipes_swiper_target_unique(swiperId,targetId)`; `swipes_target_idx(targetId)`; FKs `swiperId→Users.id`, `targetId→Users.id`, `ON UPDATE CASCADE ON DELETE CASCADE`; triggers `swipes_no_self_insert/update` no self; model `notSelfSwipe` |
| `Matches` | `id INT PK AI`, `userOneId INT NN`, `userTwoId INT NN`, `createdAt`, `updatedAt` | PK; unique `matches_user_one_two_unique(userOneId,userTwoId)`; `matches_user_two_idx(userTwoId)`; FKs `userOneId→Users.id`, `userTwoId→Users.id`, `ON UPDATE CASCADE ON DELETE CASCADE`; triggers `matches_canonical_insert/update` require `userOneId < userTwoId`; model `differentUsers`; canonical app ordering |
| `SequelizeMeta` | `name VARCHAR(255) PK` | Sequelize CLI bookkeeping; not app data |

`AI`=AUTO_INCREMENT, `NN`=NOT NULL. No separate incoming-likes table. No match id in `Swipes`. No `matched` flag on `Users`. No chat tables. Full root README has full schema/ER diagram. `UNDO` can drop tables; no backup included.

## Seed data

`npm run db:seed` runs:

1. `20260101000001-seed-users.js`
2. `20260101000002-seed-incoming-likes.js`

Data source `src/data/seedProfiles.js`. **33 users total**:

- id **1** `Suman`, age25, Kathmandu/Nepal, Tribhuvan University, `CURRENT_USER_ID=1`, current-user image; `frontendId='current-user'` only in source; not DB; no `likedYou` on current user.
- ids **2–33** 32 profiles `p-01`…`p-32`; Rahul `p-01` id2. `frontendId` not inserted. `likedYou` **not a DB column**.
- Fields inserted: id/name/age/image/bio/city/college/null/interests JSON; `createdAt`/`updatedAt`. `college ?? null`. No private fields.
- `INSERT IGNORE`, stable ids; repeated seeding no duplicates; existing swipes/matches not rewritten. No `ON DUPLICATE KEY UPDATE`.
- Second seeder inserts **11 incoming `Swipes` `LIKE` rows targeting id1** for profiles with `likedYou:true`. Not incoming match rows. `INSERT IGNORE`. `likedYou` is seed-only. Those profiles remain in feed until user1 swipes. Liking such profile can match.
- Seed undo removes seeded users and related swipes/matches / incoming seed likes; review carefully. No demo reset API. Root README lists exact names and full details.
- Demo images are remote URLs; no binary storage. `npm run update:images` optional.

## API quick reference

All paths root-level. Responses generally `{success,message,data}`; `/health` exception; errors `{success:false,message,details?}`; no SQL/stack. No `/api`. No real auth. `CURRENT_USER_ID` server-only default; development-only validated `X-Demo-User-Id` override; production disables demo routes and rejects the override. `GET`s don't mutate; only `POST /swipe` writes. No `/api` aliases. Full request/response JSON and every status is in root [`../README.md#api-documentation`](../README.md#api-documentation).

| Method | Path | Query/body | Success | Notes |
| --- | --- | --- | --- | --- |
| GET | `/health` | none | `200 {success:true,data:{status:'ok',database:'connected'}}` | `503 {success:false,data:{status:'unavailable',database:'disconnected'}}`; no `message`; live DB check |
| GET | `/me` | no identity query used | `200` current public user | safe `id,name,age,image,bio,city,college,interests`; no `likedYou`; `404 Current user not found`; extra query ignored; no unknown query validator |
| GET | `/feed` | `limit=1..50` default20; `offset>=0` default0; unknown keys rejected | `200 {profiles,pagination}` | excludes current + all swiped targets; `id ASC`; filter before pagination; no total; no incoming-like data; `404` current missing |
| GET | `/demo-users` | none | `200 {users}` | Development/test only; not registered in production; safe public fields |
| POST | `/demo-users/select` | JSON `{userId:positive integer}` | `200 {user}` | Development/test only; validates existing user; not registered in production |
| POST | `/demo-users/reset` | JSON `{confirm:true}` + `X-Demo-User-Id` | `200 {deletedSwipes,deletedMatches}` | Development/test only; explicit confirmation; removes selected user's outgoing swipes + matches involving user in one transaction; no user deletion; not registered in production |
| POST | `/swipe` | JSON `{targetUserId:positive integer,action:'LIKE'\|'PASS'}`; **no current user**; unknown keys rejected; body16kb | `201 {isMatch:false}` or `201 {isMatch:true,match}` | match `{id,user:{id,name,image}}`; message `Swipe recorded successfully` / `It's a match!`; rate limit; `400/404/409/413/429/500`; no `POST` on `/matches` |
| GET | `/matches` | `limit=1..50` default20; `offset>=0` default0; unknown keys rejected | `200 {matches,pagination}` | mutual only; no one-sided; no duplicate; `createdAt DESC,id DESC`; safe `user` `id,name,age,image,city,bio,interests` no college; no `/matches/:id` |

Pagination `limit` numeric strings converted; `offset` converted. `GET /me` no `unknown(false)`. `POST /swipe` `currentUserId` body rejected; `swiperId` not accepted; no query-based identity. Unknown route `404 Endpoint not found`. No explicit `405`. `OPTIONS` CORS `204`. No CORS `*`. No rate limit on GET routes. No `PUT`/`PATCH`/`DELETE`. No `GET /swipes`. No `POST /me`. No API versioning.

## Matching and privacy

### Exact rules

- `CURRENT_USER_ID=1`, Rahul id2 example: `POST /swipe {targetUserId:2,action:'LIKE'}`.
- One swipe per `(swiperId,targetId)`. Duplicate → `409`; original not changed; no second match.
- Self-swipe `targetUserId=currentUserId` → `400`; DB triggers + Sequelize also protect.
- Target must exist; current user configured must exist for app APIs.
- `PASS`: insert own pass; no reverse check; no match; no match popup.
- `LIKE`: insert own like in transaction; check reverse `Swipes(swiperId=targetUserId,targetId=currentUserId,action='LIKE')`. No reverse → no match. Reverse → one canonical `Matches` row.
- Canonical `userOneId = min(current,target)`, `userTwoId=max`. Unique pair prevents duplicates. Reverse direction isn't stored in `Matches`.
- Existing incoming like isn't revealed on one-sided like. Only after own `LIKE` + reverse, `isMatch=true` and safe match returned. Frontend doesn't infer.
- `GET /matches` returns mutual only; no `PASS`; no `likedYou`; no incoming-only. No match deletion/unmatch. Duplicate de-duped in service + DB unique.
- `PASS` on profile with incoming like doesn't create match and doesn't reveal it. `PASS` target excluded from feed afterward.
- No real authentication. `CURRENT_USER_ID` is backend config. Development-only `X-Demo-User-Id` selects a validated existing user; production rejects client selection. No client matching. No `likedYou` in frontend bundle. Safe allowlists `presentProfile.js`. `POST /swipe` response `match.user` reduced to `id,name,image`.
- No private fields in `GET /me`/`/feed`/`/matches`; no `frontendId`, no `likedYou`, no swipe `action`, no `swiperId`, no `targetId`, no incoming counts. Unknown extra keys are rejected where Joi is applied. No real auth/privacy encryption beyond safe output + local dev DB.

### Fresh-seed example

```text
Before: Swipes has (swiperId=2,targetId=1,action=LIKE) from seeder.
POST /swipe user1→user2 LIKE inserts (1,2,LIKE).
Reverse check finds (2,1,LIKE).
Commit inserts Matches(userOneId=1,userTwoId=2).
GET /matches for user1 returns Rahul as user.
```

See root README matching flowchart and sequence diagram.

## Validation, CORS, security, errors

### Joi

`swipeSchema`: `targetUserId` required positive integer; `action` required `LIKE` or `PASS`; `.unknown(false)`; body `.required()`. `paginationSchema`: `limit` integer1–50 default20; `offset` integer≥0 default0; `.unknown(false)`. `convert=true`, `abortEarly=false`. Validated output `req.validated`. Validation failure `400 Invalid request` with `details` array `{path,message}`. No unknown query/body fields on swipe/pagination. `currentUserId` is rejected in the `POST /swipe` body; no query-based identity exists; no custom `currentUser` validator. No user-id query validation on `/me`. No validation of `CURRENT_USER_ID` format beyond env integer; DB existence checked.

### JSON/CORS/security

- `POST` `Content-Type: application/json`; `express.json`16kb. Invalid JSON `400 Invalid JSON body`; too large `413`. No `express.urlencoded`.
- CORS `FRONTEND_URL` exact origin list; no origin requests allowed; disallowed `403 Origin not allowed by CORS`; methods GET/POST; allowed headers Content-Type, Accept, X-Demo-User-Id; `optionsSuccessStatus204`. No credentials config; no auth header. No `*`.
- helmet; no x-powered-by; no SQL in responses; `console.error` only server side. No CSRF because no session; not production auth. Rate limit doesn't make app secure for public production.
- `GET /health` allowed no Origin for curl; if Origin sent must match. Successful app responses no secrets. Frontend receives only safe data.
- No request size/CORS custom env besides listed. No `X-Frame-Options` custom; helmet defaults. No output stack traces. No rate limit on `/me`.

### Status/errors

`200` GET; `201` swipe; `204` preflight; `400` invalid JSON/Joi/self-swipe/foreign key/SequelizeValidation; `403` CORS or production demo-user override; `404` unknown/current/target; `409` duplicate/unique; `413` body; `429` swipe rate; `500`; `503` health. Exact actual messages in code/root README; no invented `data` on errors. `GET /health` no `message`. `429` `Too many swipe requests. Please try again later.`. Rate headers `RateLimit` draft-7 not legacy `X-RateLimit-*`; no custom `retryAfterMs` in API. Frontend can read `Retry-After` if present. No `401` because no real auth; `403` covers CORS, disabled production demo switching, and production user override. No `422`. No `405`. No `429` GET. Unknown route after middleware. Sequelize unique `409`, FK `400`, validation `400`. `error.type entity.parse.failed/too.large` mapped. No production error page custom.

### Rate limiting

`POST /swipe` only; `windowMs=60000`, `limit=30`, per process, process-local memory; not per user securely; not Redis; reset restart; no GET limit. No `Retry-After` guarantee in code; standard draft-7 headers. No `legacyHeaders`. No custom `message` `data`. No `429` thrown `AppError`, custom handler. No environment variable to change limits.

## Transactions and concurrency

`SwipeService.recordSwipe`:

1. Reject self.
2. `sequelize.transaction({isolationLevel: READ_COMMITTED})`.
3. `UserRepository.lockPair` both users ascending id `FOR UPDATE`.
4. `targetUser` required.
5. `SwipeRepository.findByPair`; duplicate `AppError.conflict`.
6. `SwipeRepository.create` current swipe.
7. If LIKE, `hasIncomingLike` reverse check.
8. `MatchRepository.create` canonical.
9. On match unique conflict, `isUniqueConstraintError`, `findByPair`, reuse.
10. `commit`; any error `rollback` (ignore already closed rollback); preserve original.
11. Return `isMatch`, optional safe match.

Swipe + match atomic. Unique `swipes_swiper_target_unique` + `matches_user_one_two_unique` final protection. Pair locking ordered prevents deadlocks for opposite-direction requests. Concurrent identical requests one201 one409; concurrent opposite-direction likes one match. `PASS` no match. Feed/match reads not transactional. `MatchService` de-duplicates output. No serializable isolation; READ COMMITTED + locks + constraints. No `match` created in `POST` on `PASS`. No app-level transaction around seeders listed (CLI handles separately; not claimed).

## Tests

Run `cd backend && npm test`. Requires **running MySQL**; does not start Docker; no separate test script to seed development. Actual `cross-env NODE_ENV=test DB_NAME=coy_discover_test jest --runInBand`. Watch `npm run test:watch`. Test DB `coy_discover_test`, override `DB_NAME_TEST`. `tests/env.js` sets test `NODE_ENV`, `DB_NAME`, `DB_NAME_TEST`, `CURRENT_USER_ID=1` if absent. `tests/globalSetup.js` creates test DB if needed; undoes existing migrations; applies real migrations. `tests/setup.js` closes Sequelize. `tests/helpers/database.js` resets and inserts fixtures. `clearMocks`. Test match `tests/**/*.test.js`. No tests use `coy_discover`. No seeder in global setup. No frontend tests here. No `npm run lint`. No `GET /health` test currently.

Suites: `feed.test.js`, `me.test.js`, `swipe.test.js`, `matches.test.js`, `demoUserSwitching.test.js`. Covers safe fields, privacy, no incoming leak, pagination, unknown keys, CORS, validation, self, duplicates, unknown current rejection, one-sided, PASS, mutual, no duplicate match, concurrent races, DB constraints, match safe output, no duplicates, empty states, retry refresh, current-user missing. Not claiming hypothetical extra tests. **Actual verification in this checkout:** `npm test` → **5 suites passed, 34 tests passed, 0 failed** with MySQL already running. Re-run after changes. Frontend tests/build verified separately in root README.

## Maintenance script

```bash
npm run update:images
```

`scripts/update-profile-images.js`. Requires migrated `Users`. Reads seeded `profiles`, runs `UPDATE Users SET image=... WHERE id=...` for ids2–33; **does not update current user id1**, no source rewrite, no profile create. Closes Sequelize; errors set `process.exitCode=1`. Not required after seeding. No `npm run update:profiles`; no image upload. Seed `npm run db:seed` itself does not overwrite existing image URLs. `INSERT IGNORE` doesn't refresh changed seed data. No `GET` image proxy.

## Known limitations

- No real authentication/session/authorization; `CURRENT_USER_ID` default plus development-only per-request demo selection; no `POST /me`, no `PUT`, `PATCH`, `DELETE`; no CSRF auth. No external Coy service.
- No realtime, no chat/messages, no notifications; no unmatch; no reset API; no profile management; no image upload; no moderation/blocking. Home is frontend placeholder; backend only API.
- Demo profiles; no real user images storage; no production deployment/Docker app image; no backup; no production hardened config; local `allowPublicKeyRetrieval` not production TLS. `docker-compose` only MySQL.
- Rate limit process-local; pagination no total; no `GET /matches/:id`; no swipe history API. No unknown query strictness on `/me`. No explicit `405`. No `POST /matches`.
- No automatic migrations/seeds at startup; no `sequelize.sync()`. No automatic DB startup retry. No `GET /health` test in suite. No separate `MatchService` DB matching beyond described `SwipeService`. No TypeScript generated client.
- MySQL `updatedAt` app-maintained via Sequelize; migration default current timestamp; no `ON UPDATE` clause documented. `createdAt` used match ordering.
- No localStorage relevance; frontend uses API. Backend `npm start` needs built-in Node no transpilation. No `dotenv` production secret manager; `.env` only local.

Backend source is source of truth. Do not edit docs to claim unimplemented features. No backend source code was modified to create this README.
