# Coy Discover — Backend

Express 5 / Sequelize 6 API for the Coy Discover demo. The React frontend in `frount-end/` consumes this service through `VITE_API_BASE_URL`.

There is **no authentication** in this assignment. A single logged-in user is identified by `CURRENT_USER_ID` on the server; client-supplied user ids are rejected.

## 1. Technology stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 24 LTS |
| HTTP | Express 5, cors, helmet, express-rate-limit |
| Database | MySQL 8.4 (existing Docker container), Sequelize 6 + Sequelize CLI |
| Validation | Joi |
| Config | dotenv |
| Tests | Jest + Supertest |

CommonJS is used throughout the backend for straightforward Sequelize CLI compatibility.

## 2. Folder structure

```
backend/
├── src/
│   ├── config/          environment, Sequelize connection, CORS policy
│   ├── models/          User, Swipe, Match + associations
│   ├── migrations/      table definitions (the only schema source of truth)
│   ├── seeders/         current user, 32 mock profiles, incoming likes
│   ├── data/            backend-only seed data (never imported by the frontend)
│   ├── repositories/    all Sequelize queries
│   ├── services/        feed, swipe and matching business rules
│   ├── controllers/     request/response translation
│   ├── routes/          HTTP endpoints
│   ├── middlewares/     validation, 404, centralized errors
│   ├── validators/      Joi schemas
│   ├── utils/           AppError, asyncHandler, presentation allowlists
│   ├── app.js           Express application
│   └── server.js        startup, DB check, graceful shutdown
├── config/              config.json defaults + env-aware CLI config
├── tests/               API integration tests and test-DB bootstrap
├── .env.example
├── .sequelizerc
└── package.json
```

Request flow: **routes → middlewares → controllers → services → repositories → models → MySQL**.

## 3. Prerequisites

- Node.js 24 (or newer 22 LTS) and npm.
- Docker with the existing `coy-discover-mysql` container (MySQL 8.4, host port `3307`).
- The frontend in `frount-end/` is optional for running the API; all seed data lives in `backend/src/data/seedProfiles.js`.

## 4. Environment configuration

```bash
cd backend
cp .env.example .env
npm install
```

`.env` is gitignored; never commit it. Values are loaded through `src/config/environment.js`, which validates them at startup.

| Variable | Purpose | Default |
| --- | --- | --- |
| `DB_HOST` | MySQL host | required |
| `DB_PORT` | MySQL port | required (`3307`) |
| `DB_NAME` | Development database | required (`coy_discover`) |
| `DB_USER` | MySQL user | required |
| `DB_PASSWORD` | MySQL password | required (may be empty) |
| `PORT` | API port | `5001` |
| `NODE_ENV` | `development`, `test`, `production` | `development` |
| `FRONTEND_URL` | Allowed CORS origin(s), comma separated | `http://localhost:5173` |
| `CURRENT_USER_ID` | The single logged-in user's id | `1` |
| `DB_NAME_TEST` | Optional override for the isolated test database | `coy_discover_test` |

`config/config.js` builds the Sequelize CLI configuration from the same variables, so credentials are not stored in `config/config.json` or source code.

For production, create a least-privilege user instead of `root`:

```sql
CREATE USER 'coy_app'@'%' IDENTIFIED BY '<strong-password>';
GRANT SELECT, INSERT, UPDATE, DELETE ON coy_discover.* TO 'coy_app'@'%';
FLUSH PRIVILEGES;
```

Then set `DB_USER=coy_app` and `DB_PASSWORD=<strong-password>`. Local MySQL 8.4 uses `caching_sha2_password`, so the config enables `allowPublicKeyRetrieval` for the local connection; use TLS for production instead of allowing public-key retrieval.

## 5. Docker MySQL setup

The existing container is reused; do **not** create another one and do not replace the volume.

```bash
docker start coy-discover-mysql
docker ps --filter name=coy-discover-mysql
```

It maps `localhost:3307` to container port `3306`, uses the `coydiscoverdata` volume, and `init.sql` creates `coy_discover` on first initialization.

The default port is `5001`; override `PORT` in `.env` if that port is already in use, and keep the frontend's `VITE_API_BASE_URL` in sync.

## 6. Migrations

Migrations create `Users`, `Swipes` and `Matches`. There is no `sequelize.sync()`.

```bash
npm run db:migrate          # apply all migrations
npm run db:migrate:undo     # undo the most recent migration
npm run db:migrate:undo:all # drop all three tables
```

MySQL 8.4 rejects `CHECK` constraints on columns used by foreign keys, so two small triggers enforce the database-level invariants: no self-swipes and canonical ordering in `Matches`. Unique indexes provide the final protection against duplicate swipes and duplicate matches.

## 7. Seeders

```bash
npm run db:seed       # insert current user, 32 profiles and incoming likes
npm run db:seed:undo  # undo seeders in reverse order
```

Seed data lives only in `src/data/seedProfiles.js` with stable integer ids: user `1` is Suman (`current-user`), profiles `2–33` are `p-01`–`p-32`.

The 11 profiles whose mock data had `likedYou: true` (Rahul, Kabir, Priya, Vikram, …) get an incoming `LIKE` row in `Swipes` pointing at user `1`. Aman (`p-23`) has no incoming like. Liking Rahul, Kabir or Priya from the current user therefore produces a match; liking Aman does not.

Seeders use `INSERT IGNORE` and stable ids, so running `npm run db:seed` repeatedly creates no duplicates and never rewrites existing swipes or matches. Undoing them removes only seeded rows and interactions involving those profiles.

## 8. Starting the backend

```bash
npm start          # node src/server.js
npm run dev        # node --watch src/server.js
curl http://localhost:5001/health
```

Startup checks the database connection and fails fast if it is unavailable. `GET /health` also reports live connectivity:

```json
{ "success": true, "data": { "status": "ok", "database": "connected" } }
```

If the database goes away while the process is running, `/health` returns HTTP `503` with `database: "disconnected"`. `SIGTERM`/`SIGINT` close the HTTP server and the Sequelize pool before exit.

## 9. API

All responses use `{ success, message, data }`. Pagination defaults to `limit=20` (maximum `50`) and `offset=0`.

### `GET /me`

Returns the server-configured current user's public profile. Client-supplied user ids are ignored.

```json
{
  "success": true,
  "message": "Current user retrieved successfully",
  "data": {
    "id": 1,
    "name": "Suman",
    "age": 25,
    "image": "https://i.pravatar.cc/512?img=1",
    "bio": "Building things on the internet...",
    "city": "Kathmandu, Nepal",
    "college": "Tribhuvan University",
    "interests": ["Coffee", "Travel", "Music", "Photography", "Tech"]
  }
}
```

### `GET /feed`

Returns profiles the current user has not swiped on. Incoming likes are not exposed.

```json
{
  "success": true,
  "message": "Feed retrieved successfully",
  "data": {
    "profiles": [
      {
        "id": 2,
        "name": "Rahul",
        "age": 27,
        "image": "https://images.unsplash.com/photo-1757620765404-a1ee66df5e27?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
        "bio": "Software engineer by day...",
        "city": "Bengaluru, India",
        "college": "IIT Madras",
        "interests": ["Coding", "Cricket", "Foodie", "Live music"]
      }
    ],
    "pagination": { "limit": 20, "offset": 0 }
  }
}
```

`GET /feed?limit=3&offset=6` applies pagination.

### `POST /swipe`

```json
{ "targetUserId": 2, "action": "LIKE" }
```

`action` must be `LIKE` or `PASS`. Successful creation returns HTTP `201`:

```json
{
  "success": true,
  "message": "Swipe recorded successfully",
  "data": { "isMatch": false }
}
```

On a mutual like:

```json
{
  "success": true,
  "message": "It's a match!",
  "data": {
    "isMatch": true,
    "match": {
      "id": 1,
      "user": {
        "id": 2,
        "name": "Rahul",
        "image": "https://images.unsplash.com/photo-1757620765404-a1ee66df5e27?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85"
      }
    }
  }
}
```

The swipe and the match are written in one `READ COMMITTED` transaction. A second swipe on the same profile returns `409`; a one-sided like never reveals that the other person liked first.

### `GET /matches`

Returns only mutual matches, newest first:

```json
{
  "success": true,
  "message": "Matches retrieved successfully",
  "data": {
    "matches": [
      {
        "id": 1,
        "user": {
          "id": 2,
          "name": "Rahul",
          "age": 27,
          "image": "https://images.unsplash.com/photo-1757620765404-a1ee66df5e27?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
          "city": "Bengaluru, India",
          "bio": "Software engineer by day...",
          "interests": ["Coding", "Cricket", "Foodie", "Live music"]
        }
      }
    ],
    "pagination": { "limit": 20, "offset": 0 }
  }
}
```

### Errors

```json
{ "success": false, "message": "You have already swiped on this profile" }
```

Validation failures add a `details` array. Status codes: `200` GET success, `201` swipe created, `400` invalid input, `403` disallowed CORS origin, `404` missing user/route, `409` duplicate swipe/conflict, `413` oversized body, `429` rate limit (30 swipes per minute), `500` unexpected errors. SQL statements, stack traces and credentials are never included in responses.

Only `http://localhost:5173` (or the configured `FRONTEND_URL`) is allowed to call the API from a browser; helmet adds security headers and request bodies are limited to 16 KB.

## 10. Tests

```bash
npm test         # isolated test DB, run serially
npm run test:watch
```

The suite covers feed filtering and privacy, swipe validation, self-swipes, duplicates, one-sided likes, passes, mutual matching, concurrent duplicate requests, database constraints, match visibility and pagination. The global setup creates `coy_discover_test` if needed, undoes existing migrations and applies the real migrations; each test resets only that database. The development database is never used by tests.

## 11. Privacy and matching rules

- Incoming likes live only in `Swipes`. No feed, match or swipe response exposes them.
- The identity of another user is revealed only after the current user likes them and the reverse like already exists.
- Feed and match payloads use explicit field allowlists; `likedYou`, swipe rows and internal flags cannot leak.
- `targetUserId` identifies the *other* person. The logged-in user always comes from `CURRENT_USER_ID`; sending `currentUserId` in a body/query is rejected.
- Matches are stored canonically (`userOneId < userTwoId`) with a unique pair index, so duplicates are impossible.

## 12. Connecting the existing React frontend later

The frontend currently reads/writes `localStorage` in `src/hooks/useAppData.js`. To integrate:

1. Replace the data calls in that hook with `GET /feed`, `POST /swipe` and `GET /matches`, unwrapping `response.data.data`.
2. Map the frontend mock ids to database ids (`p-01` → `2`, …, `p-32` → `33`) or keep database ids in the UI after switching to API data.
3. Convert lowercase UI actions (`like`/`pass`) to uppercase `LIKE`/`PASS`.
4. Use the `isMatch` response flag to show `MatchModal` instead of computing matches locally.

No frontend files were modified as part of this backend implementation.

## 13. Known limitations

- By design there is no authentication, session or multi-user support; `CURRENT_USER_ID` is server-wide.
- Rate-limit counters are process-local (no Redis) and reset on restart.
- Pagination reports the requested limit/offset, not a total count.
- Local development uses the Docker `root` user; production should use the least-privilege user described above.
- `npm audit` reports a moderate advisory in Sequelize 6's transitive `uuid` dependency. The suggested forced fix downgrades Sequelize to v3, so it is deliberately not applied.
