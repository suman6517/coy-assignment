# Coy Discover

A mobile-first React dating demo with an Express/Sequelize API backed by MySQL. The frontend consumes the API exclusively; there are no mock profiles, client-side matching rules, or localStorage persistence left in the browser app.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, Lucide React |
| Backend | Node.js, Express 5, Sequelize 6, Joi |
| Database | MySQL 8.4 in Docker (`coy-discover-mysql`) |
| Tests | Jest + Supertest (backend) |

## Layout

- `frount-end/` — React frontend (`http://localhost:5173`)
- `backend/` — Express API (`http://localhost:5001`)
- `docker-compose.yml` — MySQL service on host port `3307`

## 1. Start MySQL

```bash
cd /path/to/Final-Assignment
docker start coy-discover-mysql      # or: docker compose up -d
docker ps --filter name=coy-discover-mysql
```

The existing `coydiscoverdata` volume is reused. The database is `coy_discover`.

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env` (defaults are already correct for local development):

```env
DB_HOST=localhost
DB_PORT=3307
DB_NAME=coy_discover
DB_USER=root
DB_PASSWORD=root
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CURRENT_USER_ID=1
```

`CURRENT_USER_ID` is server-configured. The frontend cannot select or override the logged-in user.

Run migrations and seeders once on a fresh database:

```bash
npm run db:migrate
npm run db:seed
```

Seeding inserts the current user, 32 profiles and 11 incoming `LIKE` swipes. Seeders are idempotent and do not rewrite existing swipes or matches. Demo profile photos use free Unsplash images under the Unsplash License.

To refresh only the 32 demo profile image URLs to verified 900×1200 Unsplash portraits (current user and all other data are untouched):

```bash
npm run update:images
```

Start the API:

```bash
npm start          # or npm run dev for watch mode
curl http://localhost:5001/health
```

## 3. Frontend setup

```bash
cd frount-end
npm install
cp .env.example .env
```

```env
VITE_API_BASE_URL=http://localhost:5001
```

Start the app:

```bash
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```

## 4. API

All responses use `{ success, message, data }`.

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Database connectivity check |
| `GET /me` | Public profile of the server-configured current user |
| `GET /feed?limit=50&offset=0` | Profiles not yet swiped on by the current user |
| `POST /swipe` | Record `{ "targetUserId": 2, "action": "LIKE" }` or `PASS` |
| `GET /matches?limit=50&offset=0` | Mutual matches, newest first |

The frontend always reloads `/feed` from `offset=0`. The backend excludes already-swiped profiles before applying pagination, so incrementing the offset after each swipe would skip people. For larger datasets the client requests consecutive pages only within a single refresh.

### Matching and privacy

- A match is created **only in `POST /swipe`**, inside a database transaction, when the current user sends `LIKE` and a reverse `LIKE` from the target already exists.
- The API response contains `data.isMatch` and, on a match, `data.match.user`. The UI shows the match popup only for `isMatch: true`.
- API responses use explicit field allowlists in `backend/src/utils/presentProfile.js`. No swipe, incoming-like, or `likedYou` data is returned.
- All incoming-like data lives in MySQL and backend-only seed files. The frontend bundle contains none of it.

## 5. Tests

Backend tests run against an isolated `coy_discover_test` database created and migrated by Jest's global setup. They never touch development data.

```bash
cd backend
npm test
```

Frontend has no separate test runner configured; verify it with `npm run build` and the manual checks below.

## 6. Manual verification

1. Open `http://localhost:5173` and confirm the first card is Rahul.
2. Click **Like** — a match popup should appear because Rahul already liked user 1.
3. Click **View matches** — Rahul should be listed, and the navbar count should update.
4. Refresh the page — the match should still be listed.
5. Go back to Discover and **Pass** on someone, then refresh — that profile should not return.
6. Clear browser localStorage and refresh — swipes and matches remain because they live in MySQL.
7. Stop and restart the backend — feed and matches still reflect the stored records.
8. With the browser dev tools offline, Discover should show a retryable error instead of mock profiles.

## 7. Git ignores

`.env` files, `node_modules/` and `dist/` are ignored in both services. `.env.example` files are committed as templates.
