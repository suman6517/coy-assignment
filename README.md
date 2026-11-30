# Coy Discover

A standalone, mobile-first **swipe-based discovery** web application inspired by Coy. The app shows people one card at a time, lets you **Like** or **Pass**, and reveals a **mutual match** only when both people have liked each other.

The project is a small local demo, not a real Coy integration. There is no external authentication or production deployment yet. MySQL is the single source of truth; profile swipes and matches are not stored in browser `localStorage`.

- **Frontend:** React 19 + Vite + Tailwind CSS 4, in `frount-end/`
- **Backend:** Node.js + Express 5 + Sequelize 6, in `backend/`
- **Database:** MySQL 8.4 in Docker, with migrations and demo seed data
- **API:** simple JSON HTTP API; no `/api` prefix and no GraphQL

> The frontend folder is actually named **`frount-end`** (with an `r`) in this checkout. These instructions use that real name. Do not rename it unless you also update every reference to it.

## Table of contents

1. [Project overview](#project-overview)
2. [Implemented features](#implemented-features)
3. [Privacy and matching rules](#privacy-and-matching-rules)
4. [Technology stack](#technology-stack)
5. [Architecture](#architecture)
6. [Frontend folder structure](#frontend-folder-structure)
7. [Frontend details](#frontend-details)
8. [Backend folder structure](#backend-folder-structure)
9. [Backend layers](#backend-layers)
10. [Database design](#database-design)
11. [Matching logic, step by step](#matching-logic-step-by-step)
12. [API documentation](#api-documentation)
13. [Docker and MySQL setup](#docker-and-mysql-setup)
14. [Environment variables](#environment-variables)
15. [Installation and running instructions](#installation-and-running-instructions)
16. [Testing and verification](#testing-and-verification)
17. [Example user journey](#example-user-journey)
18. [Troubleshooting](#troubleshooting)
19. [Current limitations](#current-limitations)
20. [Future improvements](#future-improvements)
21. [Documentation links](#documentation-links)

---

## Project overview

### What Coy Discover is

**Coy Discover** is a standalone web app where a person browses a feed of profile cards. Each card shows a name, age, photo, city, college, short bio, and a few interests. The user can:

- **Like** someone by swiping right or pressing the heart button.
- **Pass** on someone by swiping left or pressing the X button.
- See a popup when the action creates a **mutual match**.
- Open a **Matches** page to see people who liked back and were liked back.
- Refresh or restart the app without losing swipes or matches because they are saved in MySQL.

The home page is intentionally a simple placeholder. The main experience is the **Discover** page, with **Matches** and **Home** available in the navigation.

### What problem it solves

A simple discovery app usually needs three separate pieces: a pleasant card interface, a safe place to remember choices, and a way to know when interest is mutual. Coy Discover keeps those pieces clear:

1. The frontend handles display, gestures, animations, loading, and error messages.
2. The backend handles validation and all matching decisions.
3. MySQL stores users, swipes, and mutual matches reliably.

This makes the demo useful for learning React hooks, API calls, Express routing, service/repository structure, Sequelize models, transactions, and MySQL relationships without needing to read production infrastructure.

### Main purpose

The app is a local demonstration of a **standalone swipe-based discovery application inspired by Coy**. It is not affiliated with or connected to Coy. It does not send messages, verify identities, or contact real people. The included profiles are demo data.

### How it works from a user's perspective

1. Open the app. It starts on **Discover**.
2. The app asks the backend for the current user, unswiped profiles, and existing matches.
3. The first available profile card appears; the next profile is shown dimmed behind it.
4. Swipe/drag right or press **Like** to record `LIKE`.
5. Swipe/drag left or press **Pass** to record `PASS`.
6. A card is saved in MySQL. A passed profile is not shown again in your feed.
7. If you like someone who already liked you, the backend creates one match and returns `isMatch: true`.
8. The frontend shows **It’s a Match!** and offers **Keep discovering** or **View matches**.
9. The **Matches** page lists mutual matches, newest first. A badge in the navbar shows the number of matches, with `9+` after nine.
10. Refreshing the browser does not reset anything. Swipes and matches are still in MySQL.
11. When no unswiped profiles remain, an empty state offers **View matches** and **Refresh feed**.

### Technologies and why they are used

- **React 19:** builds the user interface from reusable components and manages view state.
- **Vite:** provides a fast local development server, hot module replacement, and production builds.
- **Tailwind CSS 4:** styles the responsive, mobile-first interface with utility classes and a small custom theme.
- **Lucide React:** supplies simple icons used in navigation, buttons, banners, and empty states.
- **JavaScript/JSX:** keeps the frontend lightweight; there is no separate frontend type system.
- **Node.js:** runs the backend server and scripts. The backend package requires Node.js `>=22`; Vite also needs a supported modern Node version. Node.js 22.12+ is a safe whole-project baseline.
- **Express 5:** provides routes, JSON parsing, middleware, and HTTP responses. The project is CommonJS in `backend/`.
- **CORS:** allows configured browser origins to call the API.
- **helmet:** adds common security headers; `x-powered-by` is disabled.
- **express-rate-limit:** limits swipe spam on `POST /swipe`.
- **Joi 18:** validates query strings and request bodies before controllers run.
- **Sequelize 6:** provides models, relationships, transactions, and database-independent query building for this MySQL app.
- **MySQL 8.4:** stores relational data with keys, unique constraints, triggers, and transactions.
- **mysql2:** is the MySQL driver used by Sequelize.
- **Sequelize CLI:** runs migrations and seeders; the app itself does not call `sequelize.sync()`.
- **dotenv:** loads local `.env` values without committing secrets.
- **Docker:** runs MySQL reliably without installing MySQL manually. Only MySQL is in `docker-compose.yml`; the frontend and backend run with Node.js separately.
- **Node's built-in test runner:** runs frontend tests.
- **jsdom:** supplies a browser-like DOM for frontend hook tests.
- **Jest + Supertest:** run backend API integration tests.
- **cross-env:** sets test environment variables consistently on different operating systems.

The backend package uses **CommonJS**. The frontend package uses **ES modules** (`"type": "module"`). There is no separate authentication library, external API gateway, Redis instance, chat server, or production web server in this project.

---

## Implemented features

Only functionality that exists in the current code is listed here.

### Frontend features

#### Navigation and pages

- **Home:** intentionally blank placeholder page, still available as a tab.
- **Discover:** swipeable profile-card deck.
- **Matches:** responsive grid of mutual matches.
- Navigation works with React state; there is **no URL router** and no browser routes such as `/matches` in the address bar.
- The match count badge updates as matches load or are added; `0` is hidden and counts above `9` display as `9+`.
- Opening **Matches** refreshes matches.
- Desktop top navigation and mobile bottom navigation are both responsive.
- A production build is supported with `npm run build`; `npm run preview` serves that build locally.

#### Profile cards

- Name, age, photo, city, college, short bio, and interests.
- Up to **four** interests on the main discover card.
- Up to **three** interests on match cards.
- The next profile appears as a dimmed preview card behind the current card.
- A **LIKE** label fades in when dragging right; **PASS** fades in when dragging left.
- Smooth entry, rotation, exit, and match-popup animations; `280ms` card transitions/exit duration.
- Drag offset and small vertical movement are reflected in the card transform.
- Swiping interactions are disabled while saving, while rate-limited, while the match popup is open, or when no card is available.
- The next profile resets to a centered, undragged state.

#### Gestures and actions

- **Mouse drag** on desktop.
- **Touch drag** on phones/tablets.
- **Pen/pointer input** through browser Pointer Events.
- **Right swipe → Like**; **left swipe → Pass**.
- A drag must move horizontally by at least **100 pixels** to trigger an action; shorter drags return to center.
- **Like button** with a heart icon.
- **Pass button** with an X icon.
- Pointer capture is used where supported, with safe fallback if it is not.
- Buttons are disabled during saving or blocked states.
- **No keyboard swipe shortcut is implemented.**
- The match modal can be closed with **Escape**, the X button, **Keep discovering**, or **View matches**.

The frontend sends uppercase `LIKE` / `PASS` to the backend. Its internal swipe-animation hook uses lowercase `like` / `pass`, but the backend API action names are `LIKE` / `PASS`.

#### Data behavior

- `useAppData` calls `GET /me`, `GET /feed`, and `GET /matches`.
- Feed and matches load in pages of **50** and keep requesting consecutive pages until a short page is returned.
- On a fresh app load, profiles are sorted by backend id; incoming likes are never exposed.
- A swiped card is **optimistically removed** while the request is saved.
- If saving fails, the card is restored to its original position and a retry banner is shown.
- If the server says the profile was already swiped (`409`), feed and matches are refreshed and a notice is shown instead of treating it as a generic error.
- If rate-limited (`429`), swiping pauses for the server-provided retry delay or five seconds by default, and a notice is shown.
- A successful one-sided like does **not** create a match.
- On backend-confirmed `isMatch`, the UI immediately adds a temporary match and then refreshes `GET /matches`.
- **The frontend does not calculate mutual matching.** It only displays what the backend returns.
- Swipe and match data is not persisted in browser storage. Only the selected **demo user id** is remembered in `sessionStorage`, per tab/browser session. There is no “clear local data” reset feature.
- In development, a minimal demo user selector can choose an existing user per browser; production disables demo switching. There is no real login or `CURRENT_USER_ID` frontend setting.
- Requests use `cache: no-store`.
- In-flight requests are aborted when no longer needed; stale responses are ignored.
- Pending swipe state prevents duplicate requests for the same profile.
- Only one swipe at a time is managed per profile; backend duplicate protection remains authoritative.

#### Loading, empty, and error states

- Discover loading skeleton.
- Matches loading skeleton.
- “Finding people for you…” loading message.
- Empty feed state: **You're all caught up!**, **View matches**, and **Refresh feed**.
- Refresh notice when manual refresh finds no new profiles.
- Empty matches state with a link to Discover.
- Feed error state with **Try again**.
- Match loading error with **Try again**.
- Banner for feed, match-refresh, or swipe errors where relevant.
- Swipe retry with **Try again** when no request is pending and rate limiting has cleared.
- Dismissible notices/errors.
- Partial data remains visible when a background refresh fails, with a retry banner.
- **No mock profiles are used if the API fails.** The frontend does not silently fall back to browser demo data.

#### Profile images

- Images are loaded from the `image` URL stored in MySQL.
- `loading="lazy"` or `"eager"` is selected by context.
- A shimmer appears while an image loads.
- Broken, missing, or empty image URLs show a generated **initials avatar** based on the name, or `?`.
- Images are not draggable.
- There is no image upload, cropping, or profile-image editing.
- External image hosts must be reachable; offline image loading can show the fallback.

#### Current-user match popup

- Shows the configured current user's image/name where available.
- Shows the matched profile's image/name.
- Explains that both people liked each other.
- Offers **Keep discovering** and **View matches**.
- Uses accessible dialog markup and supports Escape.
- The current user falls back to `You` / `'Your match'` text if image data is unavailable; the match user's name falls back to `them`.

### Backend features

#### HTTP API

- `GET /health` — database connectivity check.
- `GET /me` — public profile of the selected current user.
- `GET /demo-users` — development/test-only list of safe demo users; not registered in production.
- `POST /demo-users/select` — development/test-only validated demo selection; not registered in production.
- `POST /demo-users/reset` — development/test-only, explicitly confirmed reset of selected user's outgoing swipes + matches involving them; no user deletion; not registered in production.
- `GET /feed` — unswiped profiles for the current user.
- `POST /swipe` — save `LIKE` or `PASS` and return whether a match was created.
- `GET /matches` — current user's mutual matches.

See [API documentation](#api-documentation) for exact request/response shapes.

#### Business rules

- `CURRENT_USER_ID` is the server-side default current user. In development, a validated `X-Demo-User-Id` header can select an existing `Users` row; production forbids that override.
- A `POST /swipe` body cannot include `currentUserId`; unknown fields are rejected.
- `targetUserId` must be a positive integer.
- `action` must be exactly `LIKE` or `PASS`.
- Self-swipes are rejected.
- A user can have only **one swipe per target**. A second swipe, even a different action, returns `409`.
- Only `LIKE` can create a match.
- A match is created only when a reverse `LIKE` already exists in `Swipes`.
- PASS never creates a match.
- One-sided likes remain hidden.
- Mutual matches are returned only to the current user.
- A match has only one row per unordered user pair; `userOneId < userTwoId`.
- Matches are newest first by `createdAt`, then id.
- There is no unmatch, match deletion, swipe reversal, or reset API.

#### Validation, security, and errors

- **Joi** validation on `POST /swipe` body.
- **Joi** pagination validation on `/feed` and `/matches`.
- `limit`: integer `1..50`, default `20`.
- `offset`: integer `>=0`, default `0`.
- Unknown query keys on paginated endpoints are rejected.
- Unknown body keys on `POST /swipe` are rejected.
- Content-Type `application/json` for `POST`.
- JSON body limit: **16 KB**.
- Invalid JSON → `400`.
- Oversized body → `413`.
- Invalid input → `400` with `details`.
- Missing user → `404`.
- Duplicate/conflict → `409`.
- Unknown route → `404`.
- Unexpected errors → `500`, with SQL, stack traces, and secrets kept out of responses.
- **CORS** allows configured origins; disallowed browser origins receive `403`.
- Only **GET** and **POST** methods are allowed by CORS configuration.
- Allowed custom browser headers include `Content-Type`, `Accept`, and development-only `X-Demo-User-Id`.
- Requests without an `Origin`, such as curl or health checks, are allowed.
- **helmet** adds security headers.
- `x-powered-by` is disabled.
- **Rate limit:** 30 `POST /swipe` requests per **60-second window per process**; `429` on excess.
- No real authentication or CSRF middleware is implemented. In development, anyone who can reach the API can choose any existing demo user; in production, clients cannot override `CURRENT_USER_ID`.
- `resolveCurrentUser` validates that the effective current user exists. It uses `CURRENT_USER_ID` plus a development-only, validated `X-Demo-User-Id`; production rejects client-selected user ids.

#### Database transactions and concurrency

- `POST /swipe` runs in a **Sequelize transaction**.
- Transaction isolation is **READ COMMITTED**.
- Both user rows are locked in ascending id order to avoid deadlocks for opposite-direction requests.
- The swipe insert and match insert commit together or roll back together.
- Reverse-like checking happens inside the transaction.
- Duplicate swipe checks are backed by a **unique `(swiperId, targetId)`** constraint.
- Duplicate match creation is backed by a **unique `(userOneId, userTwoId)`** constraint.
- Concurrent match creation handles unique conflicts and returns the existing match.
- Concurrent identical swipe requests produce one success and one `409`.
- Opposite-direction concurrent `LIKE`s can produce one match, not two.
- Self-swipes and non-canonical match rows are rejected in application code and by MySQL triggers.
- Feed/list reads do not use a transaction.
- No `sequelize.sync()` is used; migrations own the schema.

### Privacy features

- `POST /swipe` must target another user; `currentUserId` cannot be included in the body. Development-only `X-Demo-User-Id` selects a validated existing user; production rejects it.
- The current user comes from `CURRENT_USER_ID`, or in development from a validated `X-Demo-User-Id` request header. It is never accepted in a query or body. Production only uses `CURRENT_USER_ID`.
- Feed, current-user, and match responses use **explicit allowlists**, not raw database model serialization.
- No response exposes `likedYou`, incoming-like counts, who liked you, private swipe rows, `swiperId`, `targetId`, `likedYou` seed flags, `frontendId`, or matching internals.
- `GET /feed` does not reveal whether someone already liked you.
- One-sided `LIKE`s are not shown.
- `PASS` records are private to the app and never shown in the UI.
- `GET /matches` returns only mutual matches.
- Backend-only `Swipes` data is never imported by the frontend.
- Demo `likedYou` values exist only in `backend/src/data/seedProfiles.js`; they are **not a database column**. The seeder converts them into incoming `Swipes` rows.
- `frontendId` in seed data is not inserted into MySQL and is not returned by the API.
- No real identity verification or privacy-preserving encryption is added in this demo. “Private” here means the API does not expose these fields.
- No chat or message sharing is implemented, so no messages are created or exposed.

---

## Privacy and matching rules

### What is safe to show

| Data | Feed `/feed`, `/me` | `GET /matches` | `POST /swipe` match |
| --- | --- | --- | --- |
| User id | Yes | Yes | Yes |
| Name | Yes | Yes | Yes |
| Age | Yes | Yes | No |
| Image | Yes | Yes | Yes |
| Bio | Yes | Yes | No |
| City | Yes | Yes | No |
| College | Yes | No | No |
| Interests | Yes | Yes | No |
| Swipe action | No | No | No |
| Incoming like | No | No | Only implicit in `isMatch` after mutual `LIKE` |
| `likedYou` | No | No | No |
| Match id | No | Yes | Yes |
| Nullable fields | Nulls where allowed | Nulls where allowed | `image` may be null |

`POST /swipe` on a non-match returns only `{ "isMatch": false }`. It does not say whether the other person had already liked you. On a match it returns `match.user` with only `id`, `name`, and `image`.

### Matching in plain English

- **LIKE + reverse LIKE = match.**
- **LIKE without reverse LIKE = no match.**
- **PASS = no match**, even if the other person liked you.
- The reverse like can be an existing `Swipes` row with `swiperId = targetUserId`, `targetId = currentUserId`, `action = 'LIKE'`. The demo seeder creates such rows for 11 profiles.
- The current user's own like is inserted first, then the reverse like is checked.
- A match is never inferred on the frontend.
- A one-sided incoming like does not create a `Matches` row until the current user also chooses `LIKE`.
- The pair is stored once, canonically, regardless of who liked first.

---

## Technology stack

Versions below come from `package.json`, `package-lock.json`, and `docker-compose.yml`. `^` means npm may install a compatible newer version; the lockfiles pin the currently installed tree.

| Area | Technology | Why it is used | Version/source |
| --- | --- | --- | --- |
| Frontend runtime | React | Components, state, effects, reusable UI | `^19.3.1` in `frount-end/package.json` |
| Frontend build | Vite | Dev server, HMR, fast production builds | `^8.4.0`; Vite plugin `@vitejs/plugin-react` `^6.3.0` |
| Frontend styling | Tailwind CSS | Responsive utility-first styling and custom theme tokens | `^4.3.5`; `@tailwindcss/vite` `^4.3.5` |
| Frontend icons | Lucide React | Consistent icons | `^1.82.0` |
| Frontend language | JavaScript + JSX | Simple React app, ES modules | Native; no TypeScript |
| Frontend tests | Node test runner + jsdom | API/state hook tests without a browser test runner | `node --test`; `jsdom` `^29.1.1`; `npm test` |
| Backend runtime | Node.js | Runs Express and Sequelize CLI | Backend `engines.node >=22`; Vite baseline Node `^20.19.0 || >=22.12.0`; use Node 22.12+ |
| Backend framework | Express | Routes, middleware, JSON API | `^5.1.0` in `backend/package.json`; current lock has 5.3.0 |
| Backend language | JavaScript | CommonJS backend for simple CLI integration | Native; no TypeScript |
| ORM | Sequelize | Models, associations, transactions, queries | `^6.37.7`; current lock has 6.37.8 |
| Database | MySQL | Relational storage, keys, unique constraints, triggers | MySQL **8.4** in Docker |
| MySQL driver | mysql2 | Sequelize's MySQL connector | `^3.15.3` |
| Sequelize CLI | sequelize-cli | Migrations and seeders | `^6.6.4`, dev dependency |
| Validation | Joi | Schemas and safe type conversion | `^18.0.2` in package; current lock has 18.3.2 |
| Security | helmet | HTTP security headers | `^8.1.0` |
| CORS | cors | Browser origin allowlist | `^2.8.5` |
| Rate limiting | express-rate-limit | Swipe request throttling | `^8.2.1`; in-memory, per process |
| Environment | dotenv | Local `.env` loading | `^17.2.3`; `.env` ignored |
| Backend tests | Jest + Supertest | API integration tests and HTTP assertions | Jest `^30.2.0`; Supertest `^7.1.4`; `npm test` |
| Test environment | cross-env | `NODE_ENV=test`, `DB_NAME=...` consistently | `^10.1.0` |
| Containers | Docker Compose | Starts MySQL and its persistent volume | `mysql:8.4`; no frontend/backend services in compose |

There is **no Jest frontend setup**, no React Testing Library, no Cypress, no Playwright, no separate lint script, and no production `npm start` script for the frontend.

---

## Architecture

### High-level view

```mermaid
flowchart LR
    User[User in browser] --> FE[React Frontend<br/>frount-end/]
    FE --> API[API Service<br/>frount-end/src/services/api.js]
    API -->|HTTP JSON / CORS| Routes[Express Routes<br/>backend/src/routes]
    Routes --> MW[Middleware<br/>helmet, CORS, JSON, validation, rate limit]
    MW --> Controllers[Controllers<br/>backend/src/controllers]
    Controllers --> Services[Services<br/>backend/src/services]
    Services --> Repos[Repositories<br/>backend/src/repositories]
    Repos --> Models[Sequelize Models<br/>backend/src/models]
    Models --> DB[(MySQL 8.4<br/>Users, Swipes, Matches)]
    Services --> Utils[Utils<br/>presentation, errors, transactions helpers]
    Models --> Migrations[Sequelize CLI migrations<br/>schema source of truth]
    Models --> Seeds[Sequelize CLI seeders<br/>demo data]
```

The required architecture chain is:

```text
React Frontend
  → API Service
  → Express Routes
  → Controllers
  → Services
  → Repositories
  → Sequelize Models
  → MySQL Database
```

### What each layer does

| Layer | Responsibility | Actual location |
| --- | --- | --- |
| Browser UI | Render pages/components, handle gestures, show notices, call API | `frount-end/src/` |
| Frontend API service | Build HTTP requests, parse JSON, expose `ApiError`, no matching logic | `frount-end/src/services/api.js` |
| React state hook | Keep feed/matches/current user/pending/error state, refresh, optimistic UI | `frount-end/src/hooks/useAppData.js` |
| Swipe gesture hook | Convert Pointer Events into `like` / `pass`, manage drag/exit state | `frount-end/src/hooks/useSwipe.js` |
| Express app | Install middleware, mount routes, `notFound`, `errorHandler` | `backend/src/app.js` |
| Server | Load env, verify DB at startup, listen, graceful shutdown | `backend/src/server.js` |
| Routes | Map HTTP methods/paths, attach middleware, choose controller | `backend/src/routes/` |
| Middleware | JSON parsing, CORS, helmet, validation, rate limiting, 404, centralized errors | `backend/src/middlewares/` + `app.js` + `swipeRoutes.js` |
| Validators | Joi schemas; converted values are placed on `req.validated`, not overwriting `req` | `backend/src/validators/` |
| Controllers | Read validated request data, call service/repository, return status + JSON | `backend/src/controllers/` |
| Services | Business rules, transaction orchestration, matching, feed filtering, match shaping | `backend/src/services/` |
| Repositories | All Sequelize queries, pair lookup, canonical ordering, row locking | `backend/src/repositories/` |
| Models | Table definitions, validation, relationships/associations | `backend/src/models/` |
| Migrations | Create/alter tables, constraints, indexes, triggers; no automatic sync | `backend/src/migrations/` |
| Seeders | Insert demo users and incoming likes; idempotently ignore duplicates | `backend/src/seeders/` |
| Utils | `AppError`, async wrapper, unique-error detection, safe output allowlists | `backend/src/utils/` |
| Database config | MySQL connection, pooling, timestamps, `allowPublicKeyRetrieval` | `backend/src/config/database.js` |
| Environment config | Required env validation, ports, feed limits, rate limit, current user | `backend/src/config/environment.js` |
| CORS config | Origin allowlist and methods | `backend/src/config/cors.js` |

### Small practical notes

- The frontend and backend communicate **only over HTTP JSON**. The browser never opens a MySQL connection.
- `fetch` is used in `frount-end/src/services/api.js`; no axios dependency is used.
- API paths are root-level, not under `/api`.
- `VITE_API_BASE_URL` tells the frontend where the backend is; it is compiled into the frontend build.
- `CURRENT_USER_ID` tells the backend who “me” is; it is not a React prop or browser setting.
- Frontend `GET` requests do not mutate the database. `POST /swipe` is the only application API that writes.
- MySQL is started separately by Docker; the backend does not start MySQL itself.
- `app.js` is separate from `server.js`, which makes API tests possible with Supertest without opening a port.
- Controllers are intentionally thin. Feed/swipe/match business rules live in services.
- `GET /me` currently reads `UserRepository` directly from `UserController`; `/health` uses Sequelize directly in `routes/index.js`. These are small exceptions to the usual route → controller → service → repository flow.
- `/health` has no controller/service/repository layer and does not read profile data.
- `src/config` inside `backend/src` contains runtime config. `backend/config/` contains separate Sequelize CLI configuration; both use the same `backend/.env`.
- There is no `frount-end/src/api` folder, no `backend/src/api`, no GraphQL layer, and no separate API versioning.
- `backend/src/data/seedProfiles.js` is demo seed data for the backend, not frontend profile state.
- React components do not import MySQL, Sequelize, backend models, or seed data.

### Layered backend design benefits

A new reader can understand one layer at a time. Routes stay simple, controllers stay small, matching rules live in `SwipeService`, SQL stays in repositories, and model definitions stay in `models`. Tests can replace HTTP and inspect database state independently. Security and error behavior are centralized. New profile fields can be added carefully in migration + model + safe output allowlist, without exposing private fields accidentally.

---

## Frontend folder structure

This is the actual source structure (generated `dist/`, `node_modules/`, and local `.env` omitted for readability). The folder is named **`frount-end`**, not `front-end`.

```text
frount-end/
├── index.html                  # Vite HTML entry; /src/main.jsx; title; favicon; fonts
├── package.json                # scripts, React/Vite/Tailwind/Lucide deps, test script
├── package-lock.json           # locked npm dependency tree
├── vite.config.js              # @vitejs/plugin-react + @tailwindcss/vite
├── .gitignore                  # node_modules, dist, .env*, !.env.example, etc.
├── .env.example                # VITE_API_BASE_URL=http://localhost:5001
├── .env                        # optional local env; ignored; actual checkout has one
├── public/
│   └── favicon.svg             # served at /favicon.svg
├── dist/                       # generated production build; not source
├── tests/
│   └── useAppData.test.mjs     # Node test runner + jsdom tests for useAppData
└── src/
    ├── main.jsx                # createRoot(...).render(<StrictMode><App /></StrictMode>)
    ├── App.jsx                 # tab state, useAppData, Navbar, page switching
    ├── index.css               # Tailwind import, theme, fonts, animations, skeleton
    ├── components/
    │   ├── EmptyState.jsx      # reusable empty state + primary/secondary actions
    │   ├── MatchModal.jsx      # mutual-match dialog
    │   ├── Navbar.jsx          # Home / Discover / Matches + match badge
    │   ├── ProfileCard.jsx     # swipeable card + preview + LIKE/PASS overlays
    │   ├── ProfileImage.jsx    # image loading + initials fallback
    │   └── SwipeButtons.jsx    # Like / Pass buttons
    ├── hooks/
    │   ├── useAppData.js       # API-backed app state, refresh, swiping, errors
    │   └── useSwipe.js         # Pointer Events drag + swipe animation
    ├── pages/
    │   ├── Discover.jsx        # card deck, banners, loading, empty, retry, match modal
    │   ├── Home.jsx            # intentionally blank placeholder
    │   └── Matches.jsx         # match grid, skeleton, empty/error states
    └── services/
        └── api.js              # fetch wrapper + ApiError + backend API functions
```

### Important frontend files and folders

- `src/main.jsx`: creates the React root and enables `StrictMode`.
- `src/App.jsx`: defaults to `activeTab === 'discover'`; no router; refreshes matches when opening Matches.
- `src/pages/`: page-level screens. `Home` has no data.
- `src/components/`: presentational/reusable UI. Components do not perform matching logic.
- `src/hooks/`: application state and gesture behavior.
- `src/services/`: backend communication. Currently only `api.js`.
- `src/services/api.js`: not a generated SDK; a small hand-written fetch service.
- `src/index.css`: Tailwind 4 setup, brand colors, Plus Jakarta Sans, responsive base styles, `animate-card-in`, `animate-pop-in`, and skeleton shimmer.
- `tests/useAppData.test.mjs`: mocks `fetch`; does not need a running backend or MySQL.
- `public/favicon.svg`: static icon copied to `dist`.
- `index.html`: loads Google Fonts and `/src/main.jsx`; has `#root`.
- `.env.example`: committed template.
- `.env`: local overrides; ignored and not a template to commit.

### `src/data` and `src/utils` status

The requested names `frount-end/src/data` and `frount-end/src/utils` are **not present in the current frontend**.

- There are no frontend mock profile data files.
- There is no `frontendId`, `likedYou`, localStorage adapter, or matching utility in `src/utils`.
- Profile data comes from `GET /feed`, `GET /me`, `GET /matches`, and `POST /swipe`.
- Backend-only seed data is in `backend/src/data/seedProfiles.js`.
- If future code adds `src/data` or `src/utils`, it should not contain incoming-like/private matching data.

### `useAppData.js` — API state hook

`useAppData()` is called once in `App.jsx`. It owns shared app data and returns state plus callbacks; it does not render anything.

On mount it:

1. Starts `refreshFeed`, `refreshMatches`, and `refreshCurrentUser`.
2. Creates `AbortController`s and request ids to cancel/ignore stale work.
3. Uses `PAGE_SIZE = 50`.
4. `fetchAllPages(fetchPage, key, signal)` requests `limit=50&offset=N`, appends results, and stops when a page has fewer than 50 items.
5. Fetches all feed pages starting at offset `0`, then all match pages starting at offset `0`.
6. Loads current user separately and stores `null` on `/me` failure without failing the whole app.
7. On unmount, aborts requests and clears retry timers.

State returned to pages includes:

```text
feed, matches, currentUser, lastMatch,
feedStatus, matchesStatus, feedError, feedRefreshNotice, matchesError,
notice, swipeError, retryAfterMs, isSwiping, canRetrySwipe,
swipe, retrySwipe, refreshFeed, refreshMatches,
demoUsers, demoUsersStatus, demoUsersError, demoUserError, selectedUserId, isSwitchingUser, switchDemoUser,
dismissMatch, dismissNotice, dismissSwipeError
```

- `feedStatus` / `matchesStatus`: `loading`, `ready`, or `error`.
- `feed` is optimistic local UI state backed by server data; MySQL remains source of truth.
- `refreshFeed({ silent, manual })`: reloads from offset `0`, replaces stale data, clears old errors when not silent, handles empty-feed notice, and can show manual refresh notice.
- `refreshMatches({ silent })`: reloads all match pages and replaces match state.
- `refreshCurrentUser()`: reloads `GET /me`.
- `swipe(profile, action)`: only accepts `LIKE` or `PASS`, converts id to number, prevents duplicate pending swipes, optimistically removes card, calls `POST /swipe`, handles match/409/429/failure, and restores failed cards.
- On normal success the profile stays removed locally; no reset is performed.
- On `409`, it shows recovery notice, refreshes feed + matches, and does not restore the duplicate card.
- On `429`, it records `retryAfterMs`, clears it after the wait, and blocks retry until then.
- On other failure, it restores card, sets `swipeError`, stores `failedSwipe`, and allows `retrySwipe`.
- `dismissMatch`: closes match popup; `dismissNotice`; `dismissSwipeError`.
- No matching calculation is exported from the frontend.
- There is no `reset`, `availableProfiles`, or `likedYou` API. Only `switchDemoUser` changes the selected demo user; `sessionStorage` stores only that id.

### `api.js` — backend communication

`frount-end/src/services/api.js` is a small `fetch` wrapper.

- Base URL: `import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'`.
- Removes trailing slashes from the base URL.
- No `/api` prefix is appended.
- Sends `Accept: application/json`.
- Sends `Content-Type: application/json` only when a body exists.
- Sends no auth token or `currentUserId`. In development it sends `X-Demo-User-Id` from `sessionStorage` when a demo user is selected; production backend rejects it.
- Uses `cache: 'no-store'`.
- Supports `AbortSignal`.
- GET endpoints: `getFeed`, `getMatches`, `getCurrentUser`, `getDemoUsers`.
- Development-only POST: `selectDemoUser(userId)`.
- POST endpoint: `submitSwipe(targetUserId, action, { signal })`, body `{ targetUserId, action }`.
- `getFeed({ limit=50, offset=0, signal })` → `GET /feed?limit=...&offset=...`.
- `getMatches({ limit=50, offset=0, signal })` → `GET /matches?limit=...&offset=...`.
- `getCurrentUser({ signal })` → `GET /me`.
- Returns `payload.data`, not the full `{ success, message, data }` envelope.
- Rejects `success: false`, invalid JSON, non-OK status, and network failure with `ApiError`.
- `ApiError.status = 0` means network failure; `retryAfterMs` reads `Retry-After` seconds or a date if present.
- `isAbortError` identifies cancellation so cancelled requests do not show errors.
- `messageForStatus` provides fallback messages for 400/404/409/429/5xx; server `message` is preferred when present.
- No automatic retry loop for ordinary failed requests; retry is user-triggered or handled for `409`.
- No axios, no `XMLHttpRequest`, no WebSocket.

### Profile images

`ProfileImage.jsx`:

- Renders an `<img>` only when `src` is truthy.
- `alt` defaults to `<name>'s profile`.
- Uses `object-cover`.
- Uses `useLayoutEffect` to detect already-cached `image.complete` images before paint.
- Handles `onLoad`, `onError`, missing `src`, and `naturalWidth === 0`.
- Shows skeleton shimmer while loading and a brand-gradient background.
- On error/missing source, hides broken image content and shows up to two initials from the name.
- `ProfileCard` uses eager loading for current image and lazy loading for preview; match modal uses eager loading.
- No local image storage or upload endpoint.

---

## Backend folder structure

Actual `backend/` source layout (`node_modules`, `.env`, and `coverage` omitted):

```text
backend/
├── package.json                 # scripts, Express/Sequelize/Joi deps, Jest config, Node >=22
├── package-lock.json
├── .env.example                 # safe template; real .env is ignored
├── .env                         # optional local env; actual checkout has one; never commit
├── .gitignore
├── .sequelizerc                 # points Sequelize CLI to config + models + migrations + seeders
├── README.md                    # backend-specific guide: ../backend/README.md
├── config/
│   ├── config.js                # Sequelize CLI env-aware connection; reads backend/.env
│   └── config.json              # dialect/logging/pool defaults per environment
├── scripts/
│   └── update-profile-images.js # updates image URLs for seeded profiles 2..33 only
├── src/
│   ├── app.js                   # Express app, security, CORS, JSON, routes, 404/errors
│   ├── server.js                # startup, DB check, listen, graceful SIGINT/SIGTERM
│   ├── config/
│   │   ├── environment.js       # dotenv + required env + runtime validation
│   │   ├── database.js          # Sequelize MySQL connection
│   │   └── cors.js              # FRONTEND_URL allowlist
│   ├── controllers/
│   │   ├── FeedController.js
│   │   ├── MatchController.js
│   │   ├── SwipeController.js
│   │   └── UserController.js
│   ├── routes/
│   │   ├── index.js             # /health, /me, mounts /feed /swipe /matches
│   │   ├── feedRoutes.js
│   │   ├── swipeRoutes.js       # POST + rate limit + Joi + controller
│   │   └── matchRoutes.js
│   ├── middlewares/
│   │   ├── errorHandler.js      # centralized safe error responses
│   │   ├── notFound.js
│   │   └── validateRequest.js   # req.validated + AppError.badRequest
│   ├── validators/
│   │   ├── paginationValidator.js
│   │   └── swipeValidator.js
│   ├── services/
│   │   ├── FeedService.js       # excludes current + swiped, safe profiles
│   │   ├── SwipeService.js      # transaction + reverse-like + match creation
│   │   └── MatchService.js      # match list + de-duplication + safe output
│   ├── repositories/
│   │   ├── UserRepository.js    # find, pair lock, feed query
│   │   ├── SwipeRepository.js   # swipe query/create + reverse-like
│   │   └── MatchRepository.js   # canonical pair + create/find/list
│   ├── models/
│   │   ├── index.js             # auto-load models + associations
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
│   │   └── seedProfiles.js      # current user + 32 demo profiles; backend-only
│   └── utils/
│       ├── AppError.js          # operational error + 400/404/409 helpers
│       ├── asyncHandler.js      # forwards async errors to Express
│       ├── dbErrors.js          # Sequelize unique error detection
│       └── presentProfile.js    # safe feed/match field allowlists
└── tests/
    ├── env.js                   # force test DB before config loads
    ├── globalSetup.js           # create test DB + real migrations
    ├── setup.js                 # close Sequelize after tests
    ├── feed.test.js
    ├── matches.test.js
    ├── me.test.js
    ├── swipe.test.js
    └── helpers/
        └── database.js          # reset DB + insert test profiles/swipes/matches
```

### Backend layers explained

1. **Routes** (`src/routes`): define URLs and HTTP methods, attach CORS-independent middleware such as pagination validation and swipe rate limiting, and call controllers. There is no automatic route scanner.
2. **Middlewares** (`src/middlewares` + `src/app.js`): `helmet`, `cors`, `express.json`, `validateRequest`, `swipeLimiter`, `notFound`, `errorHandler`. `asyncHandler` forwards rejected async handlers. No authentication middleware exists.
3. **Controllers** (`src/controllers`): read `req.validated`, use `environment.currentUserId`, call service/repository, return proper status and stable envelope. They do not write SQL. `GET /me` calls repository directly.
4. **Services** (`src/services`): implement business rules. `FeedService`, `MatchService`, `SwipeService`. No service exists for `/health`.
5. **Repositories** (`src/repositories`): encapsulate Sequelize queries, safe fields, canonical match order, and `FOR UPDATE` pair locking. Services do not scatter SQL strings.
6. **Models** (`src/models`): define `User`, `Swipe`, `Match`, table names, fields, validations, indexes, and associations. `models/index.js` auto-loads `.js` files except `index.js`.
7. **Migrations** (`src/migrations`): create schema and constraints. Must be run explicitly. Not run automatically at server startup.
8. **Seeders** (`src/seeders`): insert local demo data; `INSERT IGNORE`; not required for an empty production schema but intended for this demo. `src/data/seedProfiles.js` is not a migration.
9. **Config** (`src/config` + `backend/config`): runtime env vs Sequelize CLI env. `dotenv` reads `backend/.env`.
10. **Utils** (`src/utils`): errors, async wrapper, DB error detection, safe presentation.
11. **Scripts** (`scripts`): `update-profile-images.js`, independent maintenance task `npm run update:images`.
12. **Tests** (`tests`): Supertest API tests against a real isolated MySQL test database, not mocked SQL.

**Not present in backend:** no authentication system, no separate `UserService`, no `MatchService` transaction duplicate beyond described logic, no email service, no payment code, no uploaded files, no production Dockerfile, no PM2 config, no GraphQL, no TypeScript, no Redis, no migration auto-sync. `UserController` is not paired with a `UserService`; `MatchRepository` has no separate chat functionality.

---

## Database design

### Overview

Three application tables in MySQL 8.4: **`Users`**, **`Swipes`**, **`Matches`**. Names are case-sensitive in SQL but Sequelize uses exact table names. Sequelize CLI also creates/maintains a **`SequelizeMeta`** table.

`SequelizeMeta.name VARCHAR(255) PRIMARY KEY` records applied migration filenames. It is created by Sequelize CLI, not by one of the three custom migration files.

```mermaid
erDiagram
    USERS ||--o{ SWIPES : swiper
    USERS ||--o{ SWIPES : target
    USERS ||--o{ MATCHES : user_one
    USERS ||--o{ MATCHES : user_two

    USERS {
        int id PK
        string name
        int age
        string image
        text bio
        string city
        string college
        json interests
        datetime createdAt
        datetime updatedAt
    }

    SWIPES {
        int id PK
        int swiperId FK
        int targetId FK
        enum action
        datetime createdAt
        datetime updatedAt
    }

    MATCHES {
        int id PK
        int userOneId FK
        int userTwoId FK
        datetime createdAt
        datetime updatedAt
    }
```

### `Users`

Created by `20260101000001-create-users.js`. Sequelize model `User`. Table name `Users`. One row per person.

| Column | MySQL type | Null? | Key/constraint | Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | No | **PK, AUTO_INCREMENT** | Internal numeric id; `CURRENT_USER_ID` points here |
| `name` | `VARCHAR(120)` | No | — | Sequelize `notEmpty`; no full-name structure |
| `age` | `INT` | No | — | Sequelize min 18, max 120; no DB `CHECK` in migration |
| `image` | `VARCHAR(500)` | Yes | — | Image URL or `NULL`; no upload |
| `bio` | `TEXT` | Yes | — | Short bio; `NULL` allowed; API may return `null` |
| `city` | `VARCHAR(150)` | Yes | — | City; `NULL` allowed |
| `college` | `VARCHAR(150)` | Yes | — | College; `NULL` allowed; seed uses `NULL` when absent |
| `interests` | `JSON` | No | — | Expected array of strings; seeders insert JSON; no database element constraints |
| `createdAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; Sequelize timestamp |
| `updatedAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; Sequelize maintains on updates |

There is no `email`, `password`, `username`, `gender`, `preferences`, `likedYou`, `frontendId`, `role`, `isVerified`, or `lastSeen` column.

Sequelize model validations do not automatically create equivalent MySQL `CHECK` constraints. The schema source of truth is still migrations; application validation adds safeguards.

### `Swipes`

Created by `20260101000002-create-swipes.js`. Sequelize model `Swipe`. Table name `Swipes`. One row per swiper/target pair.

| Column | MySQL type | Null? | Key/constraint | Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | No | **PK, AUTO_INCREMENT** | Internal swipe id; not exposed publicly |
| `swiperId` | `INT` | No | **FK → `Users.id`**, unique pair, `ON UPDATE CASCADE`, `ON DELETE CASCADE` | Person making choice; also covered by unique pair index |
| `targetId` | `INT` | No | **FK → `Users.id`**, `swipes_target_idx`, unique pair, `ON UPDATE CASCADE`, `ON DELETE CASCADE` | Person being chosen; no self-swipe |
| `action` | `ENUM('LIKE','PASS')` | No | — | Exactly `LIKE` or `PASS` |
| `createdAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; Sequelize timestamp |
| `updatedAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; Sequelize timestamp |

**Unique constraint:** `swipes_swiper_target_unique` on `(swiperId, targetId)`. The same user cannot have both `LIKE` and `PASS` on the same target; second action returns `409`.

**Indexes:** `swipes_target_idx` on `(targetId)`, needed for reverse-like checks; unique `(swiperId, targetId)` supports “has this user swiped?”; MySQL also indexes foreign keys. No separate index on `action`.

**Database triggers:** `swipes_no_self_insert` and `swipes_no_self_update` reject `swiperId = targetId`. Sequelize also validates `notSelfSwipe`, and `SwipeService` rejects self-swipes before the transaction.

**Foreign key names in MySQL:** generated names such as `Swipes_ibfk_1` / `Swipes_ibfk_2`; the logical relationships are the two `Users.id` references above. There is no `matchId` in `Swipes`.

### `Matches`

Created by `20260101000003-create-matches.js`. Sequelize model `Match`. Table name `Matches`. One row per mutual pair.

| Column | MySQL type | Null? | Key/constraint | Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | No | **PK, AUTO_INCREMENT** | Match id returned by API; not user id |
| `userOneId` | `INT` | No | **FK → `Users.id`, unique pair, `ON UPDATE CASCADE`, `ON DELETE CASCADE`** | Smaller numeric user id |
| `userTwoId` | `INT` | No | **FK → `Users.id`, `matches_user_two_idx`, unique pair, `ON UPDATE CASCADE`, `ON DELETE CASCADE`** | Larger numeric user id |
| `createdAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; used for newest-first ordering |
| `updatedAt` | `DATETIME` | No | — | Default `CURRENT_TIMESTAMP`; Sequelize timestamp |

**Unique constraint:** `matches_user_one_two_unique` on `(userOneId, userTwoId)`.

**Indexes:** unique `(userOneId, userTwoId)`; `matches_user_two_idx` on `(userTwoId)`. The `userOneId` foreign key also has MySQL indexing.

**Database triggers:** `matches_canonical_insert` and `matches_canonical_update` require `userOneId < userTwoId`; equal ids and reverse order are rejected. Sequelize validates `differentUsers`, and `MatchRepository.canonicalPair` orders ids. MySQL 8.4 rejects some `CHECK` constraints on foreign-key columns, hence triggers.

**Foreign key names:** generated `Matches_ibfk_1` / `Matches_ibfk_2`. No separate `swiperId` or `targetId`; no chat fields.

### Relationships

```text
Users 1 ────< Swipes >──── 1 Users
       swiperId     targetId

Users 1 ────< Matches >──── 1 Users
       userOneId    userTwoId
```

- One user can have many outgoing swipes and many incoming swipes.
- One user can belong to many matches on either side.
- A swipe references exactly two users.
- A match references exactly two different users.
- A pair has at most one swipe per direction, but can have one `LIKE` in each direction.
- A pair has at most one match row, regardless of which user liked first.
- No match row is created for `PASS`.
- No explicit `matched` column on `Users`.
- No `likedYou` column.
- No separate `IncomingLikes` table; incoming likes are `Swipes` with `action='LIKE'` and `targetId=currentUserId`.
- Association aliases in Sequelize:
  - `User.outgoingSwipes` / `Swipe.swiper`
  - `User.incomingSwipes` / `Swipe.target`
  - `User.matchesAsFirst` / `Match.userOne`
  - `User.matchesAsSecond` / `Match.userTwo`
  - `Match.userOne` / `Match.userTwo`
  - `Match` user has `userOneId` / `userTwoId`; no `Match.user` association.

### Why migrations are used

Migrations make schema changes repeatable, reviewable, ordered, and reversible. Everyone gets the same `Users`, `Swipes`, `Matches`, indexes, and triggers. The app never calls `sequelize.sync()`, which could accidentally alter a real database. Run `npm run db:migrate` on a fresh database. Undo commands are for development; test inspect behavior first.

Migration names are timestamps plus description:

- `20260101000001-create-users.js`
- `20260101000002-create-swipes.js`
- `20260101000003-create-matches.js`

`SequelizeMeta` prevents already-applied migrations from running again. `db:migrate:undo` removes the last applied migration; `db:migrate:undo:all` removes all. `migration.down` drops tables; be careful. The test commands operate on `coy_discover_test`, not `coy_discover`.

### Why seeders are used

Seeders provide a working local demo without manually inserting rows. They run after migrations and insert **33 users total**:

- `currentUser`: id **1**, `Suman`, age 25, Kathmandu/Nepal, `CURRENT_USER_ID=1`, image from `i.pravatar.cc`, backend-only `frontendId='current-user'` in seed source (not DB).
- **32 profiles**, ids **2–33**, stable source ids `p-01` … `p-32`. Rahul `p-01` is database id **2**. `frontendId` is not inserted. `likedYou` is not inserted as a column.
- Empty college is stored as `NULL`.
- `interests` is inserted as JSON.
- Photos are remote URLs, mostly Unsplash, plus current-user `i.pravatar.cc`. No image binary is stored in MySQL.
- Seeders use `INSERT IGNORE`, stable ids, and do not rewrite existing swipes or matches.
- Running `npm run db:seed` repeatedly does not duplicate users or incoming likes.
- Second seeder inserts **11 incoming `LIKE` rows** from profiles with `likedYou: true` in `seedProfiles.js`, targeting user id 1. Current seeded profiles include Rahul, Kabir, Priya, Vikram, Aisha, Siddharth, Diya, Karan, Riya, Yash, and Naina. These rows are not exposed to the frontend.
- Those profiles still appear in feed until user 1 swipes; incoming like does not itself create a match.
- `npm run db:seed:undo` removes seeded data/interactions carefully in reverse order. Review before using on any non-test data.
- `npm run update:images` only updates `image` for seeded ids 2–33; it does not update current user or rewrite source seed data.

### Transactions and duplicate prevention

A transaction means a group of database writes either all commit or all roll back. In `POST /swipe`:

1. Start `READ COMMITTED` transaction.
2. Lock both user rows (`FOR UPDATE`, ascending id).
3. Check existing swipe inside transaction.
4. Insert swipe.
5. If `LIKE`, check reverse like inside transaction.
6. Insert canonical match if needed.
7. Commit both writes together; roll back on error.

The transaction reduces races. Unique constraints are still the final safeguard. Duplicate swipe → `409`. Duplicate match insert is caught if another request won, then existing match is read. Unique and foreign-key errors from Sequelize are mapped safely. Self-swipe and canonical-order triggers add database defense. No `PASS` match is created.

---

## Matching logic, step by step

### Names in the example

- **Current user / User 1:** id `1`, Suman. Configured with `CURRENT_USER_ID=1`.
- **Rahul / User 2:** id `2`, target. On a fresh seeded database, Rahul is first in feed.
- `LIKE` and `PASS` are uppercase in API records.
- `swiperId` = person making the choice.
- `targetId` = person being swiped on.
- `userOneId` = smaller id in a match.
- `userTwoId` = larger id in a match.

### Scenario 1 — one-sided LIKE

**User 1 likes Rahul, but Rahul has not liked User 1.**

1. Frontend sends `POST /swipe` with `{ "targetUserId": 2, "action": "LIKE" }`.
2. Backend rejects self-swipe (`1 === 2` is false here) and invalid target ids.
3. Backend checks no existing swipe `(swiperId=1,targetId=2)`.
4. Backend inserts:

```sql
-- Other columns (id, createdAt, updatedAt) omitted for readability
INSERT INTO Swipes (swiperId, targetId, action)
VALUES (1, 2, 'LIKE');
```

5. Backend checks for reverse like:

```sql
SELECT *
FROM Swipes
WHERE swiperId = 2
  AND targetId = 1
  AND action = 'LIKE';
```

6. No reverse row exists, so no `Matches` row is inserted.
7. Response is `201` `{ "success": true, "message": "Swipe recorded successfully", "data": { "isMatch": false } }`.
8. Rahul is removed from User 1's feed because User 1 has swiped on him. Nothing about the one-sided like is shown to User 1 except that their own action was saved; nothing is shown to Rahul by this app.
9. No match popup appears; no match badge increment occurs.

**Example `Swipes` rows after this scenario:**

| swiperId | targetId | action |
| ---: | ---: | --- |
| 1 | 2 | LIKE |

**`Matches`:** empty for this pair.

### Scenario 2 — mutual LIKE

**Rahul has already liked User 1; User 1 now likes Rahul.**

1. A reverse-like row already exists. This can be a seeded row or a real previous action:

```sql
INSERT INTO Swipes (swiperId, targetId, action)
VALUES (2, 1, 'LIKE');
```

2. User 1 sends `POST /swipe` `{ "targetUserId": 2, "action": "LIKE" }`.
3. Backend inserts `(swiperId=1,targetId=2,action='LIKE')`.
4. Backend finds `(swiperId=2,targetId=1,action='LIKE')`.
5. Backend canonicalizes `(1,2)` because `1 < 2` and inserts one `Matches` row. If `(2,1)` were supplied internally, it would still become `(1,2)`; actual service uses numeric ids.
6. Both writes commit.
7. Response is `201`, message `It's a match!`, `data.isMatch=true`, plus `data.match`.
8. Frontend opens `MatchModal`, immediately adds a temporary match, refreshes `GET /matches`, updates count, and offers **Keep discovering** / **View matches**.
9. `GET /matches` returns one match for User 1 with Rahul as `user`.

**Example `Swipes` rows:**

| swiperId | targetId | action |
| ---: | ---: | --- |
| 2 | 1 | LIKE |
| 1 | 2 | LIKE |

**Example `Matches` row:**

| id | userOneId | userTwoId | createdAt | updatedAt |
| ---: | ---: | ---: | --- | --- |
| 1 | 1 | 2 | current timestamp | current timestamp |

### What PASS does

- `POST /swipe` with `action: "PASS"` inserts `(swiperId=1,targetId=2,action='PASS')`.
- No reverse-like check is performed.
- No `Matches` row is inserted.
- Response is `201`, `isMatch:false`.
- Profile is excluded from future feed pages because any swipe, `LIKE` or `PASS`, is excluded.
- A previous incoming like does not make PASS a match.
- PASS never exposes the previous incoming like.
- A PASS swipe itself cannot later be changed to LIKE through the API; a second swipe returns `409`.
- If a match already exists for a pair, no API endpoint removes it.

### What happens on duplicate swipe

- If `(swiperId,targetId)` already exists in `Swipes`, response `409` `You have already swiped on this profile`.
- Original action is not overwritten.
- No second match is created.
- No second swipe row is inserted.
- Frontend refreshes state and shows notice.

### Matching flowchart

```mermaid
flowchart TD
    Start[User swipes profile] --> Kind{Action?}
    Kind -- PASS --> SavePass[Insert Swipes action=PASS<br/>no match check]
    SavePass --> PassResult[201 isMatch=false<br/>no popup]
    Kind -- LIKE --> CheckDup{Existing swipe<br/>for same pair?}
    CheckDup -- Yes --> Conflict[409 duplicate<br/>nothing changed]
    CheckDup -- No --> SaveLike[Insert Swipes action=LIKE<br/>in transaction]
    SaveLike --> Reverse{Reverse row exists?<br/>target liked current user}
    Reverse -- No --> OneSided[201 isMatch=false<br/>no Matches row<br/>no popup]
    Reverse -- Yes --> CreateMatch[Canonicalize userOneId smaller than userTwoId<br/>insert one Matches row<br/>or use existing on unique conflict]
    CreateMatch --> Commit[Commit swipe + match<br/>201 isMatch=true]
    Commit --> Popup[Frontend opens match popup<br/>refresh GET /matches]
```

### Feed exclusion

`FeedService` always excludes the current user and every `targetId` already swiped on by current user. Both `LIKE` and `PASS` remove a profile from feed. Incoming likes by others do not remove a profile. Feed order is `Users.id ASC`. Pagination is applied after exclusions. The frontend reloads from offset `0`, then pages through all remaining results, avoiding skips after swiping.

---

## API documentation

All application API routes are root-level. There is no `/api`, `/api/v1`, or `/v1` prefix. Content-Type for `POST` is `application/json`; responses are JSON. CORS allows only configured origins for browser requests. There is no authentication token; only development-only `X-Demo-User-Id` demo selection is supported.

### Common response shape

Successful feed/current-user/swipe/match responses generally use:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

The actual `data` differs per endpoint. `GET /health` is a smaller exception and has no `message`. Errors use `success:false`, `message`, optional `details`, and no `data`. `429` uses a minimal error body. SQL, stack traces, and secrets are never returned.

### Common status codes

| Status | Meaning in this project |
| ---: | --- |
| `200` | Successful GET / non-created response; `GET /health` when DB connected; current user; feed; matches |
| `201` | `POST /swipe` created a swipe; `data.isMatch` says whether a match was created |
| `204` | CORS preflight `optionsSuccessStatus`; no API endpoint itself returns 204 for data |
| `400` | Invalid JSON; invalid Joi input; self-swipe; invalid/missing target; Sequelize validation; foreign-key reference problem mapped by `errorHandler` |
| `403` | Disallowed CORS `Origin` (`Origin not allowed by CORS`) |
| `404` | Unknown endpoint; `Current user not found`; `Target user not found`; current user missing for feed/matches |
| `409` | Duplicate swipe; duplicate/conflicting database operation |
| `413` | JSON body larger than `16kb` |
| `429` | `POST /swipe` rate limit exceeded (30 per 60 seconds per process) |
| `500` | Unexpected server error; no internal details returned |
| `503` | `GET /health` when database connectivity check fails |

`GET /me` on a missing configured current user returns `404`. `POST /swipe` on missing target returns `404`. There is no explicit `405` middleware; an unsupported route/method falls through to `notFound`. `400` messages can vary; examples below show actual common messages. `409` does not expose original action.

### `GET /health`

Checks server and live MySQL connectivity.

```http
GET /health
```

Successful `200` response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "connected"
  }
}
```

Database unavailable `503` response:

```json
{
  "success": false,
  "data": {
    "status": "unavailable",
    "database": "disconnected"
  }
}
```

No `message`, no `CURRENT_USER_ID`, no SQL details. No `Origin` is needed for curl; if an `Origin` is sent it must be allowed.

Example:

```bash
curl http://localhost:5001/health
```

### `GET /me`

Returns public profile of configured current user. No request body. No user id parameter is used. Extra query params are not used to choose identity; tested `userId=2` / `x-user-id` attempts still return configured user. There is no `unknown(false)` on `/me`, but nothing reads extra query fields.

```http
GET /me
```

Successful `200` response shape:

```json
{
  "success": true,
  "message": "Current user retrieved successfully",
  "data": {
    "id": 1,
    "name": "Suman",
    "age": 25,
    "image": null,
    "bio": null,
    "city": null,
    "college": null,
    "interests": []
  }
}
```

Actual seeded current user has `image`, `bio`, `city`, `college`, and interests. `image`, `bio`, `city`, `college` may be `null`; `interests` is an array. `college` is included for `/me` and `/feed`. No `likedYou`, no `frontendId`, no swipe data. If `CURRENT_USER_ID` does not exist, `404` `Current user not found`.

### `GET /feed`

Returns profiles current user has **not swiped on**, excluding current user.

```http
GET /feed
GET /feed?limit=20&offset=0
GET /feed?limit=3&offset=6
```

Query parameters:

| Parameter | Type | Required | Default | Validation |
| --- | --- | --- | --- | --- |
| `limit` | integer | No | `20` | `1..50`; Joi converts numeric strings; unknown query keys rejected |
| `offset` | integer | No | `0` | `>=0`; Joi converts numeric strings; unknown query keys rejected |

Ordering: `Users.id ASC`. Exclusions: current user id + all `targetId`s in current user's `Swipes`, regardless `LIKE`/`PASS`. Filtering happens before pagination. No total count. `pagination` echoes requested `limit` and `offset`. No `likedYou` or swipe fields. No incoming-like privacy leak.

Successful `200` response shape:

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
        "image": null,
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

`profiles` can be `[]`. Actual image is a string when stored. Empty/unknown image becomes `null`. `bio`, `city`, `college` may be `null`. Invalid `limit`, invalid `offset`, or extra query keys return `400 Invalid request` with `details`. If configured current user is missing, `404 Current user not found`.

Frontend always starts at `offset=0`; `useAppData` requests consecutive pages `0,50,100,...` until a short page. It does not expose server pagination controls.

### `POST /swipe`

Records current user's choice. **No `currentUserId` in body.**

```http
POST /swipe
Content-Type: application/json
```

Request body:

```json
{
  "targetUserId": 2,
  "action": "LIKE"
}
```

or:

```json
{
  "targetUserId": 2,
  "action": "PASS"
}
```

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| `targetUserId` | integer | Yes | Positive; not self; target must exist; no `currentUserId`; unknown fields rejected |
| `action` | string | Yes | Exactly `LIKE` or `PASS`; lowercase rejected |

No query/body way to select `swiperId`; `CURRENT_USER_ID` is server-only. `currentUserId`, `swiperId`, `targetId`, `isMatch`, `match`, `id`, `unknown`, etc. in body cause `400`. JSON limit `16kb`. Rate limit applies before validation.

Successful `201` without match:

```json
{
  "success": true,
  "message": "Swipe recorded successfully",
  "data": {
    "isMatch": false
  }
}
```

Successful `201` with mutual match:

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
        "image": null
      }
    }
  }
}
```

`match.user` has **only** `id`, `name`, `image`. `match.user.image` can be `null`. No age/college/interests in `match.user`. No incoming-like reveal for non-matches. No `Match` record is returned separately on PASS.

Errors:

| Case | Status | Body essence |
| --- | ---: | --- |
| Missing/invalid JSON body | `400` | `Invalid JSON body` or `Invalid request` |
| `targetUserId` missing / non-positive / non-integer | `400` | `Invalid request` + `details` |
| `action` missing / not `LIKE` / not `PASS` | `400` | `Invalid request` + `details` |
| Unknown body field / supplied `currentUserId` | `400` | `Invalid request` + `details` |
| Self-swipe `targetUserId=CURRENT_USER_ID` | `400` | `You cannot swipe on yourself` |
| Target not found | `404` | `Target user not found` |
| Duplicate swipe same pair | `409` | `You have already swiped on this profile` |
| Database unique/foreign-key conflict | `409` / `400` | Safe generic message; no SQL |
| Body >16 KB | `413` | `Request body is too large` |
| Too many swipes | `429` | `Too many swipe requests. Please try again later.` |
| Unexpected | `500` | `Unexpected server error` |

Validation `details` is an array like `{ "path": ["targetUserId"], "message": "..." }`. Exact Joi text may vary by input, but field names and status are stable from code.

Rate limit response headers use express-rate-limit `standardHeaders: 'draft-7'`, `legacyHeaders:false`. No `X-RateLimit-*` legacy headers. The frontend reads `Retry-After` if present; it does not rely on a custom field.

### `GET /matches`

Returns only current user's mutual matches. No request body. No one-sided likes. No `PASS`. No duplicates. No match creation on this GET.

```http
GET /matches
GET /matches?limit=20&offset=0
```

Query parameters same as `/feed`: `limit` `1..50` default `20`; `offset>=0` default `0`; unknown keys rejected; `503` is not used here. Ordering `createdAt DESC`, `id DESC`. `pagination` echoes requested values; no total. No `college` in match user. Current user must exist. No `POST /matches`, `DELETE /matches`, or `/matches/:id`.

Successful `200` response shape:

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
          "image": null,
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

`matches` can be `[]`. Match `user` has no `college`, no `likedYou`, no swipe rows. `id` is match id, not user id. The other user is selected by checking `userOneId === currentUserId`. No duplicate rows are returned. If `matchesStatus` is error in frontend, that is client state, not API output.

### No other endpoints

There is no `POST /me`, no `PUT` / `PATCH`, no `DELETE`, no `GET /profiles`, no `GET /users`, no `POST /matches`, no `GET /swipes`, no `POST /auth`, no `GET /me/feed`, no `GET /matches/:id`, no `/api` alias, no realtime event stream. Unknown routes return `404 Endpoint not found`. Backend source of truth is `backend/src/routes/`.

---

## Docker and MySQL setup

### What Docker is used for

Docker runs **MySQL 8.4** in a container so you do not need to install MySQL manually. It keeps database files in a named volume, exposes MySQL on host port `3307`, and creates the `coy_discover` database on first initialization.

Docker Compose **does not run** the React app or Express API. Run backend and frontend separately with npm. There is no production app container in `docker-compose.yml`.

### Actual `docker-compose.yml`

Located at repository root as `docker-compose.yml` (not `docker-compose.yaml`, not `compose.yml`):

```yaml
services:
  mysql:
    image: mysql:8.4
    container_name: coy-discover-mysql
    restart: unless-stopped
    ports:
      - "3307:3306"
    environment:
      MYSQL_ROOT_PASSWORD: <local-only-value-from-compose>
      MYSQL_DATABASE: coy_discover
    volumes:
      - coydiscoverdata:/var/lib/mysql
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-p<local-only-value-from-compose>"] # password value redacted in docs
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 20s

volumes:
  coydiscoverdata:
    driver: local
```

Actual Compose service key is `mysql`, container name `coy-discover-mysql`. Secret values in this illustration are redacted; inspect `docker-compose.yml` for the current local-only values. `restart: unless-stopped`. Host **3307 → container 3306**. MySQL root password is configured in `docker-compose.yml`; do not copy production secrets into documentation. `DB_USER` must match MySQL user; local template uses root access; production should use a least-privilege user. `MYSQL_ROOT_PASSWORD` and `MYSQL_DATABASE` are Docker variables, not backend `.env` variables read by Express. There are no `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_PORT`, or app service variables in compose. `DB_NAME` must match `MYSQL_DATABASE`; `DB_PORT=3307`; `DB_HOST=localhost` when backend runs on host. `DB_PASSWORD` must match the MySQL user's password. Healthcheck string in file uses local Docker-internal check; it is not a command to run on host. No `docker-compose.override` is included.

### Persistent volume and initialization SQL

- `coydiscoverdata` named volume mounted at `/var/lib/mysql`; data survives `docker compose down` / `up`.
- `./init.sql` mounted read-only at `/docker-entrypoint-initdb.d/init.sql`.
- `init.sql` contains exactly `CREATE DATABASE IF NOT EXISTS coy_discover;`.
- It does **not** create tables, users, migrations, or seed data.
- MySQL runs `init.sql` only on first initialization of an empty container volume, not every start.
- Run migrations and seeders separately.
- Stopping/removing container without `-v` keeps data.

### Commands

From repository root (where `docker-compose.yml` is):

```bash
# Start MySQL in background
docker compose up -d

# Check container/service status and health
docker ps
docker compose ps
docker ps --filter name=coy-discover-mysql

# View logs
docker logs coy-discover-mysql
docker logs -f coy-discover-mysql

# Open a MySQL shell; it will prompt for password
docker exec -it coy-discover-mysql mysql -uroot -p

# Stop containers but keep data volume
docker compose down

# Stop a manually started existing container
docker stop coy-discover-mysql

# Start existing container without recreating it
docker start coy-discover-mysql
```

**Optional MySQL shell inspection after connecting:**

```sql
SHOW DATABASES;
USE coy_discover;
SHOW TABLES;
DESCRIBE Users;
DESCRIBE Swipes;
DESCRIBE Matches;
```

### Warning: `docker compose down -v`

```bash
docker compose down -v
```

Deletes the named volume **`coydiscoverdata`**, permanently removing local MySQL data. Do **not** run it casually. Use `docker compose down` when you want to stop but preserve data. There is no database backup command in the project.

### Production database note

For production, use a private least-privilege MySQL user rather than local root and enable appropriate TLS; local `allowPublicKeyRetrieval` is for local MySQL 8.4 `caching_sha2_password`. Migrations need schema privileges; runtime should have only needed `SELECT`/`INSERT`/`UPDATE`/`DELETE`. The provided compose file is for local development, not hardened production. No production deployment is included.

---

## Environment variables

No real secrets are documented. `.env` files are gitignored. `.env.example` files are templates, not secrets. Do not commit `.env`. If you accidentally commit a secret, rotate it; deleting from Git history alone is not enough. No external API keys are used in this app.

### Backend `backend/.env`

`src/config/environment.js` loads `backend/.env`. Sequelize CLI `config/config.js` also loads `backend/.env`. Required runtime values:

| Variable | Required? | Type/default | Purpose |
| --- | --- | --- | --- |
| `DB_HOST` | **Yes** | string | MySQL host. Local host-run backend usually `localhost`. No default in `environment.js`. |
| `DB_PORT` | **Yes** | integer `>=1` | MySQL port. Provided Docker uses `3307`. No default in `environment.js`. |
| `DB_NAME` | **Yes** | non-empty string | Development database, `coy_discover`. |
| `DB_USER` | **Yes** | non-empty string | MySQL username, e.g. local root or dedicated app user. |
| `DB_PASSWORD` | **Yes key** | string; **may be empty** | MySQL password; variable must be present, can be `DB_PASSWORD=`. Must match MySQL. |
| `CURRENT_USER_ID` | **Yes** | integer `>=1`, no `0` | Id of user in `Users` treated as current. Not accepted from clients. |
| `PORT` | No | integer `>=1`; **code default `5000`**; template uses `5001` | Express port. `PORT=` falls back to default because `process.env.PORT || 5000`. Keep `VITE_API_BASE_URL` in sync. |
| `NODE_ENV` | No | string; default `development` | `development`, `test`, or `production`; app does not reject other strings. `isProduction` is set for `production`. |
| `FRONTEND_URL` | No | comma-separated origin list; default `http://localhost:5173` | CORS allowed origins. Trim spaces, no empty items, exact origin match. |
| `DB_NAME_TEST` | No | default `coy_discover_test` | Test database name for Sequelize CLI test config and Jest global setup; not a production runtime requirement. |
| `DB_PASSWORD` test | — | inherits backend env | Tests use same DB credentials; tests set test `DB_NAME`. |

**Hardcoded, not environment-configurable:** JSON limit `16kb`; Sequelize pool `max=10,min=0,idle=10000,acquire=30000`; `timezone='+00:00'`; `allowPublicKeyRetrieval=true`; `logging=false`; feed default `20`; feed max `50`; swipe rate `30` per `60000ms`; MySQL dialect; `CURRENT_USER_ID` cannot be `0`. There is no `DB_SSL`, `DATABASE_URL`, `DB_DIALECT`, `REDIS_URL`, `JWT_SECRET`, `SESSION_SECRET`, `MYSQL_ROOT_PASSWORD` backend read, `API_KEY`, or auth secret in code.

### Frontend `frount-end/.env`

```env
VITE_API_BASE_URL=http://localhost:5001
```

| Variable | Required? | Default | Purpose |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | No | `http://localhost:5001` | Backend origin for `GET /me`, `GET /feed`, `GET /matches`, `POST /swipe`. Trailing `/`s removed. Built-time value; rebuild after changing for production. |

Only `VITE_*` values are exposed by Vite. No `VITE_CURRENT_USER_ID`, `VITE_TOKEN`, `VITE_JWT`, `CURRENT_USER_ID`, `FRONTEND_URL`, or `DATABASE_URL` frontend variable is implemented. Never put secrets in `frount-end/.env` or `VITE_*` variables because frontend env values are public in the browser build. `.env.example` actual template is `frount-end/.env.example`; local `.env` is ignored.

### Docker environment

Current compose values are hardcoded in `docker-compose.yml`, not read from `.env` by this file:

- `MYSQL_ROOT_PASSWORD`: local MySQL root password.
- `MYSQL_DATABASE`: `coy_discover`.
- `container_name`: `coy-discover-mysql`.
- host port `3307`, container port `3306`.
- volume `coydiscoverdata`, driver `local`.

The backend reads separate `backend/.env`; it does not automatically read Docker's `.env`. No root `.env.example` is included.

### Safe placeholder examples

These are **not** secrets and are not necessarily drop-in local credentials. Use actual `.env.example` templates and match your MySQL user. Place backend values in `backend/.env`, frontend value in `frount-end/.env`. Never commit real `.env`.

`backend/.env` placeholders:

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
# Optional test override:
# DB_NAME_TEST=coy_discover_test
```

`frount-end/.env` placeholder:

```env
VITE_API_BASE_URL=http://localhost:5001
```

For a quick local run, `cp backend/.env.example backend/.env` and `cp frount-end/.env.example frount-end/.env`, then adjust values to match your database. The actual committed `backend/.env.example` contains local-development template values; this README intentionally does not duplicate any secret. `CURRENT_USER_ID=1` works after migration + seeding; without a user row id 1, create one first.

---

## Installation and running instructions

This guide assumes **Node.js 22.12+**, **npm**, **Docker Desktop / Docker Engine with Docker Compose**, and Git. The backend package itself declares Node `>=22`; Vite declares `^20.19.0 || >=22.12.0`. Node.js 24 also satisfies both. No database needs to be installed manually. No real external accounts or API keys are needed.

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd YOUR_PROJECT_DIRECTORY
```

The repository folder in this checkout is `Final-Assignment`, but any clone directory name works. Replace `YOUR_GITHUB_REPOSITORY_URL`; `cd` into repo root. `frount-end` spelling is intentional.

### Step 2: Start MySQL

From **repository root**:

```bash
docker compose up -d
docker compose ps
```

Wait until `coy-discover-mysql` is healthy. Only MySQL starts. `init.sql` creates `coy_discover` on first volume initialization. MySQL is available at `localhost:3307`. If using an existing container:

```bash
docker start coy-discover-mysql
```

### Step 3: Configure backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`, especially `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`, `FRONTEND_URL`, and `CURRENT_USER_ID`. Required values are listed above. Never commit `.env`. Keep `DB_NAME=coy_discover`, `DB_PORT=3307`, `DB_HOST=localhost`, `DB_PASSWORD` matching MySQL, `PORT=5001`, `FRONTEND_URL=http://localhost:5173`, `CURRENT_USER_ID=1` for local demo. On Windows use `copy .env.example .env`.

### Step 4: Install backend dependencies

```bash
npm install
```

Run inside `backend/`. `npm ci` is also possible when you want exactly the lockfile tree. No global Sequelize install is needed; `sequelize-cli` is a dev dependency.

### Step 5: Run migrations

```bash
npm run db:migrate
```

Actual script: `sequelize-cli db:migrate`. `.sequelizerc` uses `backend/config/config.js`, `src/models`, `src/migrations`, `src/seeders`. Requires MySQL running. No `sequelize.sync()`. To undo, use `npm run db:migrate:undo` or `npm run db:migrate:undo:all`, but do not run undo on data you want to keep. Test-only commands are listed in Testing.

### Step 6: Run seeders

```bash
npm run db:seed
```

Actual script: `sequelize-cli db:seed:all`. Requires migrations first. Inserts current user + 32 profiles, then 11 incoming likes. `INSERT IGNORE` makes it safe to repeat. It does not create chat messages or frontend data. On a fresh demo, `CURRENT_USER_ID=1` works. `npm run db:seed:undo` undoes seeders; use carefully.

Optional maintenance, not required after seeding:

```bash
npm run update:images
```

### Step 7: Start backend

```bash
npm start
```

Actual `npm start`: `node src/server.js`. Development watch mode: `npm run dev` → `node --watch src/server.js`. Startup verifies MySQL `sequelize.authenticate()`, prints `MySQL connection established`, listens on `PORT` (`5001` in template), prints `Coy Discover API listening on port ...`. If DB connection fails, backend exits with code 1. Stop with `Ctrl+C`; graceful shutdown handles SIGINT/SIGTERM. Health check in another terminal:

```bash
curl http://localhost:5001/health
```

Open `http://localhost:5001/me` in browser or use curl to verify current user after seeding.

### Step 8: Configure frontend

In a **separate terminal**, from repository root:

```bash
cd frount-end
cp .env.example .env
```

`frount-end/.env.example` contains `VITE_API_BASE_URL=http://localhost:5001`. Match backend `PORT`; CORS `FRONTEND_URL` must allow `http://localhost:5173`. If backend is on another host/port, set `VITE_API_BASE_URL` accordingly. On Windows use `copy .env.example .env`. Never put `CURRENT_USER_ID` here. If no `.env` exists, `api.js` defaults to `http://localhost:5001`.

### Step 9: Install frontend dependencies

```bash
npm install
```

Run inside `frount-end/`. `npm ci` is possible with lockfile. No API keys. Build-time `VITE_*` values are not secrets.

### Step 10: Start frontend

```bash
npm run dev
```

Vite prints **`http://localhost:5173/`**. Open it in browser. Actual script `vite`. Keep backend terminal running. Default active tab is Discover. Home is placeholder; Matches uses API. No router means address stays at `/`. Stop with `Ctrl+C`.

Optional production checks:

```bash
npm run build
npm run preview
```

`dist/` is generated; no backend is started by these commands. Frontend production serving is not configured; `vite preview` only previews local build and still needs reachable backend/CORS. `FRONTEND_URL` may need the preview origin. No production deployment scripts are included.

### Typical two-terminal summary

**Terminal 1 (MySQL one-time):**

```bash
docker compose up -d
cd backend
npm install
npm run db:migrate
npm run db:seed
```

**Terminal 2 backend:**

```bash
cd backend
npm start
```

**Terminal 3 frontend:**

```bash
cd frount-end
npm install
npm run dev
```

**URLs:** frontend `http://localhost:5173`, backend `http://localhost:5001`, health `http://localhost:5001/health`, MySQL `localhost:3307`. No `/api` prefix. On macOS/Linux, `cp`; Windows `copy`; Docker commands same.

### Shutdown

```bash
# Ctrl+C in backend/frontend terminals
docker compose down  # from repo root; preserves MySQL data
```

Do not use `docker compose down -v` unless you intend to erase the database volume.

---

## Testing and verification

### Backend: Jest + Supertest

Run from `backend/` with MySQL running:

```bash
npm test
npm run test:watch
```

Actual `npm test`: `cross-env NODE_ENV=test DB_NAME=coy_discover_test jest --runInBand`. `npm run test:watch` same but `--watch`. **No separate test script starts Docker/MySQL.** Backend `.env` still supplies DB host/port/user/password; `tests/env.js` sets `NODE_ENV=test`, `DB_NAME` and `DB_NAME_TEST`, and `CURRENT_USER_ID=1`. Test DB name `coy_discover_test`; `DB_NAME_TEST` can override. `NODE_ENV=test` is set by script. `CURRENT_USER_ID` existing value is preserved by tests if already set; test database uses id 1 normally.

Jest config in `backend/package.json`: node environment; `globalSetup=tests/globalSetup.js`; `setupFiles=tests/env.js`; `setupFilesAfterEnv=tests/setup.js`; `testMatch=tests/**/*.test.js`; `clearMocks=true`; serial `--runInBand`.

**Test database lifecycle:** global setup creates test DB if needed; runs real Sequelize CLI `db:migrate:undo:all` (ignore if none) then `db:migrate`; each test resets data; after all tests Sequelize closes. It never uses `coy_discover` development data. There is no seeder run in global setup; tests insert fixtures manually. No mocked SQL in backend API tests. Supertest calls `app` directly; no port is opened.

Manual test DB scripts:

```bash
npm run db:migrate:test
npm run db:migrate:undo:all:test
```

These set `NODE_ENV=test`, `DB_NAME=coy_discover_test`, and invoke Sequelize CLI. They do not run tests.

### Existing backend test suites

- `tests/feed.test.js`: feed filtering, current-user exclusion, swiped exclusion, privacy allowlist, empty feed, no mock resurrection, CORS, pagination, newly added profile.
- `tests/me.test.js`: safe fields, ignores client ids, missing user.
- `tests/swipe.test.js`: LIKE, PASS, invalid input, self-swipe, duplicates, unknown current-user rejection, mutual match, one-sided like, PASS no match, duplicate match prevention, concurrency, canonical constraints, DB uniqueness.
- `tests/matches.test.js`: safe fields, hides one-sided, empty, no duplicates, pagination.
- `tests/helpers/database.js`: fixtures.
- `tests/globalSetup.js`, `tests/env.js`, `tests/setup.js`: test DB bootstrap.
- **No `GET /health` test file is present.**

### Frontend tests and checks

```bash
cd frount-end
npm test
npm run build
npm run preview
```

Actual `npm test`: `node --test tests/*.test.mjs`. Uses Node test runner + jsdom; no Jest. `tests/useAppData.test.mjs` mocks `fetch`, tests page refresh, replacing stale feed, one-sided like, optimistic match update before `GET /matches`, `409`, feed retry, swipe retry, match refresh retry. It does **not** require MySQL or a running backend. `npm run build` verifies Vite compilation. `npm run preview` serves `dist/`. **No separate frontend lint script, no React component test suite beyond `useAppData`, no frontend matching unit tests because matching is backend.**

### Verification in this checkout

I ran the following in this checkout for documentation accuracy; results below are from actual runs, not guesses. No source code was changed to write these docs.

```text
backend: npm test
  → 4 test suites passed, 29 tests passed, 0 failed

frount-end: npm test
  → 8 tests passed, 0 failed

frount-end: npm run build
  → Vite production build passed
```

MySQL was already running in Docker as `coy-discover-mysql`. Results can vary if your database is not running or migrations are not applied. Re-run tests after changes. No production security audit or load test is claimed.

### Suggested manual verification on fresh seeded data

1. Start MySQL, migrate, seed, backend, frontend.
2. Open `http://localhost:5173`; first feed profile should be Rahul (`id=2`) on a fresh database.
3. On Discover, click **Like** on Rahul. Since Rahul has incoming seeded `LIKE`, match popup should appear.
4. Click **View matches**; Rahul should appear; navbar count should update.
5. Refresh browser; match persists from MySQL.
6. Pass on another profile; refresh; it should not return in feed.
7. Stop/restart backend; feed/matches reflect stored records.
8. Clear browser storage; data still persists because no browser storage is used.
9. Stop backend; Discover should show retryable error rather than mock profiles.

---

## Example user journey

This is the full intended flow. Names/ids use fresh seeded data; actual database ids for matches vary.

1. User opens Coy Discover at `http://localhost:5173`; default tab is **Discover**.
2. `useAppData` calls `GET /me`, `GET /feed`, and `GET /matches`.
3. Discover requests feed profiles; all pages are loaded; first card on fresh seed is Rahul `id=2`.
4. User sees profile image, name/age, city/college, bio, interests, and next-card preview.
5. User swipes right or presses **Like**; `useSwipe` finishes animation; `Discover` maps `like` to `LIKE`.
6. Frontend calls `POST /swipe` with `{ "targetUserId": 2, "action": "LIKE" }`.
7. Backend validates body, uses `CURRENT_USER_ID=1`, starts transaction, checks target + duplicate.
8. Backend inserts `Swipes(swiperId=1,targetId=2,action='LIKE')`.
9. Backend checks for `Swipes(swiperId=2,targetId=1,action='LIKE')`. On fresh seed, Rahul has it.
10. Backend inserts `Matches(userOneId=1,userTwoId=2)` and commits.
11. Response `201 isMatch=true` includes match id/user `id`,`name`,`image`.
12. Frontend shows **It’s a Match!**, adds temporary match, refreshes `GET /matches`, updates navbar count.
13. User clicks **Keep discovering** or **View matches**. If no matches, empty state; no chat is opened because no chat exists.
14. `GET /matches` returns mutual matches only, safe fields, newest first.
15. Refreshing browser reloads from MySQL; swipes/matches persist. Browser local storage is irrelevant. Restarting backend also preserves data. Restarting MySQL container preserves data in `coydiscoverdata`; `down -v` erases it.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as React Frontend
    participant API as api.js
    participant BE as Express Backend
    participant SVC as SwipeService
    participant DB as MySQL

    User->>FE: Open app / Discover
    FE->>API: initialize
    API->>BE: GET /me
    API->>BE: GET /feed?limit=50&offset=0
    API->>BE: GET /matches?limit=50&offset=0
    BE->>DB: read public profiles / swipes / matches
    BE-->>API: safe JSON
    API-->>FE: current user / feed / matches

    User->>FE: Swipe right or Like Rahul
    FE->>FE: animation + optimistic card removal
    FE->>API: submitSwipe(2, LIKE)
    API->>BE: POST /swipe targetUserId=2 action=LIKE
    BE->>SVC: recordSwipe(currentUserId=1,...)
    SVC->>DB: BEGIN READ COMMITTED
    SVC->>DB: lock Users 1 and 2
    SVC->>DB: check existing swipe
    SVC->>DB: INSERT Swipes current LIKE
    SVC->>DB: SELECT reverse LIKE
    opt Reverse LIKE exists
        SVC->>DB: INSERT canonical Matches row
    end
    SVC->>DB: COMMIT
    BE-->>API: 201 isMatch + optional match
    API-->>FE: backend result
    FE->>FE: show match modal if isMatch
    FE->>BE: GET /matches
    BE->>DB: read mutual matches
    BE-->>FE: updated matches
    User->>FE: Refresh page
    FE->>BE: GET /me + GET /feed + GET /matches
    BE->>DB: read persisted data
    BE-->>FE: persisted state
```

If the request fails, no client-only match is invented; card restoration/notices depend on `useAppData`. If `PASS`, no match branch runs. If duplicate `409`, state refreshes. If `429`, retry is delayed. No localStorage restore is needed.

---

## Troubleshooting

### MySQL connection refused

Symptoms: backend says `Could not connect to MySQL`, exits; `GET /health` returns `503`, or migrations fail.

Checklist:

1. Docker is running: `docker info`.
2. MySQL container is running: `docker compose up -d`; `docker compose ps`; `docker ps --filter name=coy-discover-mysql`.
3. Container healthy; inspect `docker logs coy-discover-mysql`.
4. `DB_HOST=localhost` when backend runs on host; not `mysql` unless backend is also inside the compose network (it is not here).
5. `DB_PORT=3307`, matching `3307:3306`.
6. `DB_NAME=coy_discover`, matching `MYSQL_DATABASE`.
7. `DB_USER` / `DB_PASSWORD` match MySQL. `DB_PASSWORD=` is allowed only if MySQL user has empty password; key itself must exist.
8. Port `3307` is not blocked. `lsof -nP -iTCP:3307 -sTCP:LISTEN` on macOS/Linux.
9. Backend `.env` is `backend/.env`, loaded from `backend`, not repo root.
10. Wait for container health before backend; backend does not retry DB at startup.

No need to restart MySQL with `down -v`; that erases data.

### Docker container not running

```bash
docker compose up -d
docker compose ps
docker logs coy-discover-mysql
```

Docker Compose runs only MySQL. Start backend/frontend separately. If an old container exists, `docker start coy-discover-mysql`. Docker socket/permission issues are outside app code.

### Port already in use

- Frontend `5173`, backend `5001`, MySQL host `3307`.
- `Ctrl+C` previous npm process; do not start duplicate servers.
- macOS/Linux check: `lsof -nP -iTCP:5001 -sTCP:LISTEN` (change port).
- Windows check: `netstat -ano | findstr :5001`.
- Change backend `PORT`, update `VITE_API_BASE_URL`, restart backend/frontend.
- Change `FRONTEND_URL` if frontend origin changes.
- MySQL port conflict requires editing compose ports and `DB_PORT`; currently `3307:3306`.
- `npm run preview` may conflict with Vite default preview port; choose another if prompted.

### Backend not starting

- Node version satisfies `>=22`; Vite whole-project baseline Node `22.12+`; run `node --version`.
- `cd backend`; `npm install`; no global package needed.
- `backend/.env` exists; required `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `CURRENT_USER_ID`, `DB_PASSWORD` key; `PORT` optional.
- `CURRENT_USER_ID` integer `>=1`, not `0`, not empty.
- `DB_PORT` integer, not empty; `PORT` integer `>=1`.
- MySQL reachable; `npm run db:migrate` before using API.
- `CURRENT_USER_ID=1` requires seeded/created user id 1; missing user leads API 404 even if server starts.
- Read actual error output; `console.error` includes server-side details, responses hide them.
- `npm run dev` watch mode; `npm start` no watch.

### Frontend unable to connect to backend

- Backend running on `http://localhost:5001`; `curl http://localhost:5001/health`.
- `frount-end/.env` `VITE_API_BASE_URL=http://localhost:5001`; no `/api`, no trailing path.
- Restart Vite after editing `.env`; rebuild for production because Vite env is compile-time.
- Backend `FRONTEND_URL=http://localhost:5173`; exact scheme/host/port; no trailing slash needed but origin matching matters.
- No `VITE_CURRENT_USER_ID`; current user is backend `CURRENT_USER_ID`.
- If API is on another machine, use its reachable origin; `localhost` means frontend browser's machine/server context as appropriate.
- Browser Network tab: API calls to `/me`, `/feed`, `/matches`, `/swipe`; no localStorage fallback.

### CORS errors

- Set `FRONTEND_URL` to frontend origin, e.g. `http://localhost:5173`.
- Multiple origins: comma-separated list; trim spaces.
- Restart backend.
- Do not use `*`; code uses explicit allowlist.
- Only GET/POST + `Content-Type`; no custom `x-user-id`, no auth token header.
- Requests without Origin work for curl, but browser sends Origin.
- `VITE_API_BASE_URL` must point to backend; CORS does not fix wrong port.
- `Origin not allowed by CORS` → `403`.
- Disallowed preflight/method/header will fail; no custom method support.

### Database does not exist

- `MYSQL_DATABASE=coy_discover`; `DB_NAME=coy_discover`.
- `init.sql` creates DB only on first empty-volume init. Existing volume won't rerun it.
- Create manually in MySQL if needed: `CREATE DATABASE IF NOT EXISTS coy_discover;`.
- Then `npm run db:migrate`; then `npm run db:seed`.
- Check `docker exec -it coy-discover-mysql mysql -uroot -p` then `SHOW DATABASES;`.
- Test DB `coy_discover_test` is separate and created by Jest global setup.
- `docker compose down` preserves; `down -v` erases. Reinitialize fresh only intentionally.

### Migrations failing

- MySQL healthy; correct env; run from `backend`.
- `npm run db:migrate` after `docker compose up -d`.
- Inspect `SequelizeMeta`, existing tables, and MySQL logs.
- Don't run undo on valuable data. `npm run db:migrate:undo:all` drops tables. No built-in backup.
- MySQL8.4 trigger creation requires sufficient privileges. Local root works; dedicated production user needs appropriate privileges.
- Schema mismatch can happen if tables were created manually; use clean DB + migrations, not `sequelize.sync()`.
- Test-only undo uses test DB; verify `DB_NAME_TEST` before running.

### Seeders failing

- Run migrations first.
- `npm run db:seed`, not before MySQL ready.
- Check stable ids and existing conflicting rows; `INSERT IGNORE` won't overwrite, but incompatible existing data can still fail.
- No duplicate seed rows expected; repeated seeding safe.
- `npm run db:seed:undo` removes seeded data and related swipes/matches; not a general production cleanup.
- `npm run update:images` requires migrated `Users`; it updates only seeded profile image URLs.
- Seeded incoming likes are `Swipes`, not `Matches`; no match until user likes back.

### Profile images not loading

- Check `image` URL is reachable; actual seeds use Unsplash and `i.pravatar.cc`.
- No local image upload; no image processing; no offline image bundle.
- `NULL`/missing/broken image shows initials.
- Browser may block mixed-content images in production; use HTTPS.
- `alt`, loading, shimmer, `onLoad`, `onError`, cached image handling are implemented; image host network availability is not.
- `npm run update:images` refreshes seeded URLs in DB only.

### API returning 404

- `GET /health`, `GET /me`, `GET /feed`, `POST /swipe`, `GET /matches` only.
- No `/api` prefix; no `/profiles`, `/users`, `/swipes`, `POST /matches`, `DELETE`, `PUT`.
- `/feed` GET, `/swipe` POST, `/matches` GET.
- Unknown route → `404 Endpoint not found`.
- `Current user not found` if `CURRENT_USER_ID` invalid; `Target user not found` if target id invalid; target id `0` is `400`, not `404`.
- Check backend port and `VITE_API_BASE_URL`.
- `GET /me?userId=2` does not switch user; `POST /swipe` with `currentUserId` returns `400`.
- Feed invalid query keys return `400`, not `404`.

### API returning 500

- Read backend console `[backend error]`; no details are returned to client.
- MySQL up + migrations + seeds + valid env; `GET /health`.
- `CURRENT_USER_ID` points to existing user.
- Target user exists; no self-swipe; action uppercase.
- Database trigger/unique conflicts can be `400`/`409`; inspect DB if `500`.
- No unexpected output promises; retry after fixing cause. No production monitoring configured.
- A `503` `/health` means DB disconnected, distinct from `500`.

### Swipe problems

- Body exactly `targetUserId` number + `action` `"LIKE"`/`"PASS"`.
- No `currentUserId`; no lowercase `like`/`pass`.
- `targetUserId` cannot equal `CURRENT_USER_ID`.
- Already swiped → `409`; no action change. Refresh feed.
- Rate limit → `429`; wait 60 seconds or retry-after.
- Not a match → no popup. Check reverse `LIKE`, own `LIKE`, no `PASS`, no duplicate.
- Backend not frontend decides match. Check network response `isMatch`.
- Failed swipe restores card; retry offered. `429` temporarily disables.

---

## Current limitations

Completed functionality and known limitations are separated. Nothing below implies a hidden feature.

### Confirmed current behavior

- Single configured current user (`CURRENT_USER_ID`, default template `1`).
- Demo data, not a real social network.
- Backend matching; no frontend mock matching.
- MySQL persistence.
- No localStorage persistence.
- No realtime.
- No chat.
- No external Coy service.

### Limitations

- **No authentication, login, registration, sessions, authorization, or per-user security.** `CURRENT_USER_ID` is trusted server config. Anyone who can call API can act as that user. No CSRF token needed because no session, but no production auth either.
- **Single-user demo identity**, not multi-user support for selecting `me`. No way to change current user per request.
- **Demo/seed profiles**, 32 seeded + one seeded current user; no real people.
- **No profile management:** cannot edit name/age/bio/college/interests, add profile, delete account, or upload image. Only demo image-refresh script/DB changes outside API.
- **No unmatch / match deletion**, no swipe reversal, no reset endpoint. Only `npm run db:seed:undo`, migration undo, or direct DB admin can remove data; not app features.
- **No external identity verification**, age verification, safe-dating features, blocking, reporting, or moderation.
- **No real-time chat**, no messages table, no notifications push, no WebSocket. Match popup is immediate after response but no chat.
- **No real-time updates** across browser tabs/devices; refresh reloads from DB.
- **No production deployment**: Docker only MySQL; no app Dockerfile, no production web server config, no HTTPS, no process manager, no backup job. `npm run preview` is not production hosting.
- **No external Coy integration**.
- **No incoming-like reveal**. A one-sided like remains secret; this is intentional, not a bug.
- **Home is placeholder**.
- **Pagination has no total count** and no UI page controls; frontend loads all pages itself. `pagination` echoes requested values. Feed order simple id order.
- **Rate limiter is process-local**, no Redis; restarts clear it; multiple processes each have own counters.
- **No persistent server-side notification queue**.
- **No localStorage migration**: old browser localStorage from previous frontend versions is ignored; data source is MySQL.
- **No frontend test runner beyond Node/jsdom `useAppData` tests**; no lint script. No backend `/health` test in current suite.
- **No `GET /matches/:id`, no `POST /matches`, no `/swipes` API, no current-user update API**.
- **No unknown-field tolerance on `/swipe` or paginated routes**; `/me` extra query fields are ignored. No explicit `405`.
- **No automatic backend retry for DB startup**; no automatic migration at startup. No automatic frontend retry for all errors; user retry/409 handling as implemented.
- **No production `npm start` frontend**; use `npm run build` + separate static server/production setup not included. `npm run preview` is Vite local preview.
- **No generated TypeScript types or API client package**; hand-written `api.js`.
- **No backup/restore commands**.
- **No real email/password reset**.

---

## Future improvements

Suggestions only; **not currently implemented**. Add and document separately when built.

- Real authentication/authorization, sessions or tokens, per-request secure current-user identity.
- User registration and profile editing.
- Image upload/storage with validation; currently image URLs only.
- Blocking/reporting/moderation and safe-dating features.
- Unmatch, swipe history UI, or reset demo data (not currently available).
- Real-time notifications and realtime feed updates.
- Chat between mutual matches; no messages table today.
- Pagination UI and total counts; frontend currently fetches all pages.
- Search/filter/sort controls.
- Production deployment, HTTPS, app Dockerfiles, reverse proxy, process manager, static frontend hosting, backups.
- Redis-backed rate limiting for multi-process production.
- Additional tests: `/health`, profile image, CORS preflight, rate limiting, frontend component tests, accessibility tests.
- Production logging/monitoring and security audit.
- Keyboard gesture shortcuts (not currently implemented).

---

## Documentation links

- Root README: [`README.md`](README.md)
- Backend-specific README: [`backend/README.md`](backend/README.md)
- Docker Compose: [`docker-compose.yml`](docker-compose.yml)
- DB initialization: [`init.sql`](init.sql)
- Frontend package: [`frount-end/package.json`](frount-end/package.json)
- Frontend env template: [`frount-end/.env.example`](frount-end/.env.example)
- Frontend API service: [`frount-end/src/services/api.js`](frount-end/src/services/api.js)
- App state hook: [`frount-end/src/hooks/useAppData.js`](frount-end/src/hooks/useAppData.js)
- Swipe hook: [`frount-end/src/hooks/useSwipe.js`](frount-end/src/hooks/useSwipe.js)
- Backend package: [`backend/package.json`](backend/package.json)
- Backend env template: [`backend/.env.example`](backend/.env.example)
- Runtime environment: [`backend/src/config/environment.js`](backend/src/config/environment.js)
- Express app: [`backend/src/app.js`](backend/src/app.js)
- Server startup: [`backend/src/server.js`](backend/src/server.js)
- Routes: [`backend/src/routes/`](backend/src/routes/)
- Controllers: [`backend/src/controllers/`](backend/src/controllers/)
- Services: [`backend/src/services/`](backend/src/services/)
- Repositories: [`backend/src/repositories/`](backend/src/repositories/)
- Models: [`backend/src/models/`](backend/src/models/)
- Migrations: [`backend/src/migrations/`](backend/src/migrations/)
- Seeders: [`backend/src/seeders/`](backend/src/seeders/)
- Seed data: [`backend/src/data/seedProfiles.js`](backend/src/data/seedProfiles.js)
- Safe output allowlists: [`backend/src/utils/presentProfile.js`](backend/src/utils/presentProfile.js)
- Swipe matching: [`backend/src/services/SwipeService.js`](backend/src/services/SwipeService.js)
- Sequelize CLI config: [`backend/.sequelizerc`](backend/.sequelizerc), [`backend/config/config.js`](backend/config/config.js), [`backend/config/config.json`](backend/config/config.json)
- Backend tests: [`backend/tests/`](backend/tests/)
- Frontend tests: [`frount-end/tests/useAppData.test.mjs`](frount-end/tests/useAppData.test.mjs)

No application source code was modified in order to write this documentation.
