# coy. — Discover & Mutual Matching App

**Live Demo:** https://coy-j6k7.onrender.com

Standalone mobile-first swipe discovery and mutual matching application built with **React 19 + TypeScript (Vite 6)**, **Node.js + Express**, and **SQLite (`better-sqlite3`)** — featuring an **iOS Liquid Glass + Neo-Pop Pastel** UI, press-and-hold constellation previews, desktop 3D drag-to-envelope/trash physics, side-by-side **Explore** cards (Moments + Pin Location), and a procedural Web Audio API sound engine.

> **Core Privacy Promise:** Coy **never** reveals who has liked the user unless it is a mutual match. `liked_current_user` is stored strictly server-side in SQLite and is never selected or serialized in `GET /feed`.

---

## Table of Contents

- [Assignment Requirements & Fulfillment](#assignment-requirements--fulfillment)
  - [1. Tab Layout & Tech Stack](#1-tab-layout--tech-stack)
  - [2. Profile Data & Seeding](#2-profile-data--seeding)
  - [3. Swipe Experience](#3-swipe-experience)
  - [4. Matching & Privacy Rule](#4-matching--privacy-rule)
  - [5. Backend APIs & Persistence](#5-backend-apis--persistence)
- [Visual Walkthrough](#visual-walkthrough)
- [Architecture & Database Schema](#architecture--database-schema)
- [Project Structure](#project-structure)
- [Setup, Verification & Deployment](#setup-verification--deployment)

---

## Assignment Requirements & Fulfillment

### 1. Tab Layout & Tech Stack

| Requirement | Implementation |
| --- | --- |
| **Tab bar with blank "Home" tab & "Discover" tab** | [`BottomNav.tsx`](frontend/src/components/BottomNav.tsx) renders the floating glass primary tab bar (`Home` and `Discover` with an animated sliding pill indicator). [`HomeView.tsx`](frontend/src/components/HomeView.tsx) is intentionally blank (`<section aria-label="Home" className="home-blank" />`), while discovery and matching live in [`DiscoverView.tsx`](frontend/src/components/DiscoverView.tsx) via an iOS glass segmented control (`Discover` / `Matches`). |
| **Mobile-first React.js frontend** | Built with **React 19**, **TypeScript 5.7**, and **Vite 6** ([`frontend/package.json`](frontend/package.json)), styled in [`coy.css`](frontend/src/styles/coy.css) with iOS Liquid Glass `backdrop-filter` surfaces, CSS custom property design tokens (`--coy-pink`, `--coy-lilac`, `--coy-yellow`, `--coy-sky`), progressive `oklab`/`oklch` gradients, and `lucide-react` icons. |
| **Node.js + Express backend** | ESM Express 4 server in [`server.js`](backend/src/server.js) and [`coyRoutes.js`](backend/src/routes/coyRoutes.js) with CORS, JSON parsing, strictly the 3 required REST endpoints (`GET /feed`, `POST /swipe`, `GET /matches`), and single-service production static serving of `frontend/dist`. |
| **SQLite database, single logged-in user** | Uses `better-sqlite3` ([`sqlite.js`](backend/src/db/sqlite.js)) backed by [`backend/data/coy.db`](backend/data/coy.db) (overridable via `SQLITE_DB_PATH`). All `coy_swipes` and `coy_matches` records belong to the single logged-in demo user without external authentication. |

### 2. Profile Data & Seeding

- **32 seeded profiles** (exceeding the minimum of 30) defined in [`seedData.js`](backend/src/db/seedData.js), each with `name`, `age`, `photo_url`, a 4-image `photos` gallery, `bio`, `location` (city or university), `work_position`, `interests`, `hobbies`, and `choices`.
- **Pre-seeded incoming likes:** 12 of the 32 profiles (including `Riya Kapoor` at position 2, `Zara Vance` at position 4, `Sana Al-Mansoor` at position 6, and `Meera Nair` at position 8) have `liked_current_user: true` so mutual matches can be demonstrated immediately.
- **Automatic idempotent seeding:** `seedProfiles({ force: false })` in [`seed.js`](backend/src/db/seed.js) runs during `bootstrap()` in [`server.js`](backend/src/server.js) whenever `coy_profiles` is empty (`COUNT(*) === 0`). Running `npm run seed` (`seedProfiles({ force: true })`) clears and re-seeds all 32 profiles atomically in a SQLite transaction followed by `PRAGMA wal_checkpoint(TRUNCATE)`.

### 3. Swipe Experience

- **Stacked card deck:** [`DiscoverView.tsx`](frontend/src/components/DiscoverView.tsx) renders up to 3 queued cards (`visibleStack = profiles.slice(0, 3)`), scaling and offsetting background cards (`1 - stackIndex * 0.045`) and smoothly lifting the next card forward as the top card is dragged.
- **Mobile touch drag & desktop 3D drop-zone physics:** [`SwipeCard.tsx`](frontend/src/components/SwipeCard.tsx) uses unified Pointer Events (`onPointerDown`, `setPointerCapture`, and window `pointermove`/`pointerup`/`pointercancel` listeners):
  - **Mobile (`< 768px`):** Horizontal drag with rotational tilt (`rz`), tilted `LIKE` / `NOPE` stamps proportional to offset, spring-back when released below thresholds (`MOBILE_SWIPE_THRESHOLD = 105px` and `MOBILE_VELOCITY_THRESHOLD = 0.52 px/ms`), and off-screen fly-off on commit.
  - **Desktop (`>= 768px`):** Free-play 1:1 dragging with velocity-driven 3D `perspective(900px)` tilt (`rotateX`, `rotateY`, `rotateZ`), real-time `clip-path` square squeeze, and edge drop-zone detection (`detectLaptopDropZone`) targeting the translucent **COY.** envelope (right / `like`) and trash bin (left / `pass`) in [`LaptopReceptacleLayer.tsx`](frontend/src/components/LaptopReceptacleLayer.tsx).
  - **Buttons, keyboard & audio:** Circular Pass (`X`) and Like (`Heart`) dock buttons, `ArrowLeft` / `ArrowRight` keyboard shortcuts (`Escape` closes Explore), particle bursts, and muteable Web Audio API sound effects in [`sounds.ts`](frontend/src/utils/sounds.ts).
- **Press-and-hold & Explore side cards:**
  - **Hold for Preview (`420ms`):** [`NetworkFlowOverlay.tsx`](frontend/src/components/NetworkFlowOverlay.tsx) slides away surrounding chrome and radiates cubic Bézier SVG connectors (`buildCurvePath`) with `<animateMotion>` pulse dots to photo, work, hobbies, and choices nodes, retracting smoothly on release.
  - **Explore Trio:** Tapping **Explore** expands [`ExploreReelsCard.tsx`](frontend/src/components/ExploreReelsCard.tsx) (vertically snap-scrolling photo moments) and [`ExploreDetailsCard.tsx`](frontend/src/components/ExploreDetailsCard.tsx) (full bio, hobbies, choices, and a clickable Google Maps pin card backed by [`mapLocations.ts`](frontend/src/utils/mapLocations.ts)).
- **Never reappear & empty state:** Swiped profiles are persisted with a `UNIQUE` constraint on `coy_swipes.profile_id` and excluded from `GET /feed`. When `visibleStack.length === 0`, [`DiscoverView.tsx`](frontend/src/components/DiscoverView.tsx) renders a caught-up empty state with a direct **View Matches** action.

### 4. Matching & Privacy Rule

- **Mutual-only matching:** Inside `POST /swipe` in [`coyRoutes.js`](backend/src/routes/coyRoutes.js), a `db.transaction` records the swipe in `coy_swipes` and inserts a row into `coy_matches` **only** when `direction === 'like' && profile.liked_current_user === 1`.
- **"It's a match!" modal:** When `isMatch` is `true`, [`MatchDialog.tsx`](frontend/src/components/MatchDialog.tsx) opens a native `<dialog>` via `showModal()` (with `closedby="any"` and a pointer-outside fallback), confetti animation, paired avatar cards, and actions to **View Matches** or **Keep Swiping**.
- **Matches view:** [`MatchesView.tsx`](frontend/src/components/MatchesView.tsx) renders all mutual matches returned by `GET /matches`, displays match timestamps, and opens a profile detail `<dialog>` when a match row is selected.
- **Never reveal incoming likes unless mutual:** The `GET /feed` query explicitly selects only public columns (`id`, `name`, `age`, `photo_url`, `photos_json`, `bio`, `location`, `work_position`, `interests_json`, `hobbies_json`, `choices_json`), and `serializePublicProfile` omits `liked_current_user` from all API responses.

### 5. Backend APIs & Persistence

| Endpoint | Requirement | Implementation |
| --- | --- | --- |
| `GET /feed` | Return profiles not yet swiped on | [`coyRoutes.js`](backend/src/routes/coyRoutes.js) queries `coy_profiles p LEFT JOIN coy_swipes s ON s.profile_id = p.id WHERE s.id IS NULL ORDER BY p.id ASC`, returning `{ profiles, remaining }` without `liked_current_user`. |
| `POST /swipe` | Record like/pass and return match status | Validates `{ profileId, direction }` (`400` on invalid input, `404` on unknown profile, `409` if already swiped via `INSERT OR IGNORE` change check), runs inside `db.transaction`, and returns `201` with `{ swiped, profileId, direction, isMatch, match }`. |
| `GET /matches` | Return mutual matches | Joins `coy_matches` with `coy_profiles` ordered by `m.matched_at DESC, m.id DESC`, returning `{ matches, count }`. |
| **Reload persistence** | Swipes & matches survive reloads | Persisted in SQLite (`data/coy.db`) configured in [`sqlite.js`](backend/src/db/sqlite.js) with `journal_mode = WAL` and `foreign_keys = ON`. |

---

## Visual Walkthrough

### 1. Discover Card & Swipe Gestures
![Discover Swipe Deck](docs/screenshots/01-discover-card.jpg)

### 2. Hold for Preview (In-Place Constellation Network)
Press and hold any profile card for `420ms` to slide surrounding navigation away and radiate curved SVG connectors to the profile's photos, work position, hobbies, and choices.
![Hold for Preview Network](docs/screenshots/02-hold-preview-network.jpg)

### 3. Desktop Drag-to-Envelope (`COY.`) & Trash Drop Zones
Dragging a card on desktop (`>= 768px`) compresses it into a 3D-tilted square tile you can move across the viewport and release into the translucent **COY.** envelope (right) or trash bin (left).
![Drag to COY Envelope](docs/screenshots/03-drag-coy-envelope.jpg)

### 4. Explore View (Moments + Pin Location)
Tap **Explore** to expand two side cards from behind the active profile: a vertically snap-scrolling **Moments** photo feed on the left and full details + a Google Maps pin card on the right.
![Explore Moments and Pin Location](docs/screenshots/05-explore-moments-maps.jpg)

### 5. Mutual Matches
![Mutual Matches](docs/screenshots/04-mutual-matches.jpg)

---

## Architecture & Database Schema

### System Architecture

```mermaid
flowchart LR
  UI["React 19 + TS SPA<br/>(App, DiscoverView, SwipeCard, MatchesView)"] -->|"/feed, /swipe, /matches"| API["client.ts + Vite Dev Proxy<br/>(:5173 -> :5050)"]
  API -->|"REST JSON"| Express["Express Server<br/>(server.js + coyRoutes.js)"]
  Express -->|"better-sqlite3 (WAL, FK ON)"| DB[("SQLite<br/>backend/data/coy.db")]
  Express -.->|"Production static fallback"| Dist["frontend/dist"]
```

### SQLite Schema ([`backend/src/db/schema.js`](backend/src/db/schema.js))

```mermaid
erDiagram
  coy_profiles ||--o| coy_swipes : "profile_id (UNIQUE, CASCADE)"
  coy_profiles ||--o| coy_matches : "profile_id (UNIQUE, CASCADE)"

  coy_profiles {
    INTEGER id PK
    TEXT name
    INTEGER age "CHECK (age >= 18)"
    TEXT photo_url
    TEXT photos_json
    TEXT bio
    TEXT location
    TEXT work_position
    TEXT interests_json
    TEXT hobbies_json
    TEXT choices_json
    INTEGER liked_current_user "Server-only (0 or 1)"
    TEXT created_at
  }

  coy_swipes {
    INTEGER id PK
    INTEGER profile_id FK "UNIQUE"
    TEXT direction "CHECK ('like' | 'pass')"
    TEXT created_at
  }

  coy_matches {
    INTEGER id PK
    INTEGER profile_id FK "UNIQUE"
    TEXT matched_at
  }
```

---

## Project Structure

```text
Coy/
├── Dockerfile                        # All-in-one container build (Node 22 + frontend dist)
├── package.json                      # Monorepo scripts (install:all, dev, seed, build, start)
├── render.yaml                       # Render Blueprint deployment config
├── README.md
├── docs/
│   └── screenshots/                  # Visual walkthrough screenshots
├── backend/
│   ├── package.json                  # Express 4, better-sqlite3, cors, dotenv
│   ├── data/
│   │   └── coy.db                    # Pre-seeded SQLite database (WAL mode)
│   └── src/
│       ├── server.js                 # Express bootstrap, CORS, SPA static serving
│       ├── db/
│       │   ├── sqlite.js             # better-sqlite3 connection (WAL + foreign_keys)
│       │   ├── schema.js             # DDL for coy_profiles, coy_swipes, coy_matches
│       │   ├── seed.js               # Idempotent auto-seeder & CLI reset script
│       │   └── seedData.js           # 32 mock profiles (12 with liked_current_user: true)
│       └── routes/
│           └── coyRoutes.js          # GET /feed, POST /swipe, GET /matches
└── frontend/
    ├── index.html
    ├── package.json                  # React 19, TypeScript 5.7, Vite 6, lucide-react
    ├── tsconfig.json
    ├── vite.config.ts                # Proxies /feed, /swipe, /matches -> :5050
    └── src/
        ├── App.tsx                   # Top-level state, feed/matches loading, MatchDialog trigger
        ├── main.tsx
        ├── types.ts                  # Shared TypeScript interfaces
        ├── api/
        │   └── client.ts             # Typed fetch wrapper for backend endpoints
        ├── styles/
        │   └── coy.css               # iOS Liquid Glass + Neo-Pop Pastel CSS design system
        ├── utils/
        │   ├── mapLocations.ts       # Location coordinates & Google Maps URL resolver
        │   └── sounds.ts             # Procedural Web Audio API sound effects
        └── components/
            ├── BottomNav.tsx         # Primary Home / Discover bottom glass nav bar
            ├── TopBar.tsx            # Coy wordmark & sound mute toggle
            ├── HomeView.tsx          # Intentionally blank Home tab
            ├── DiscoverView.tsx      # Segmented Discover/Matches host, card stack & empty state
            ├── SwipeCard.tsx         # Unified Pointer Events drag, 3D tilt, stamps & hold timer
            ├── LaptopReceptacleLayer.tsx # Desktop COY envelope & trash drop zones
            ├── NetworkFlowOverlay.tsx # Press-and-hold SVG Bezier constellation overlay
            ├── ExploreReelsCard.tsx  # Left vertical snap-scrolling photo moments card
            ├── ExploreDetailsCard.tsx # Right full details + vector Google Maps pin card
            ├── MatchDialog.tsx       # Native <dialog> mutual match celebration modal
            ├── MatchesView.tsx       # Mutual matches list + detail <dialog>
            └── ProfileImage.tsx      # Profile image with pastel initial fallback
```

---

## Setup

### Prerequisites

- **Node.js 20+** and **npm**

```bash
# Install backend and frontend dependencies
npm run install:all

# Start both backend (http://localhost:5050) and frontend (http://localhost:5173)
npm run dev
```

- All 32 profiles are pre-seeded in [`backend/data/coy.db`](backend/data/coy.db), and the backend automatically creates the schema and seeds SQLite on startup if the database file is missing.
- To manually wipe and re-seed from scratch at any time:
  ```bash
  npm run seed
  ```

