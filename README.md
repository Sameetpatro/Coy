# coy.

**Live Demo:** https://coy-j6k7.onrender.com

Mobile-first Tinder-style dating & matching app built with **React**, **Express**, and **SQLite** — featuring an **iOS Liquid Glass + Coy pastel pop** UI, interactive press-and-hold node previews, laptop drag-to-envelope/trash physics, side-by-side **Explore** cards (Moments + Pin Location), and synthesized Web Audio sound effects.

> **Core Privacy Promise:** Coy **never** reveals who has liked the user unless it is a mutual match. `liked_current_user` is stored strictly server-side in SQLite and never exposed in `GET /feed`.

---

## Screenshots

### 1. Discover Swipe Deck
![Discover Swipe Deck](docs/screenshots/01-discover-card.jpg)

### 2. Hold for Preview (In-Place Network Constellation)
Press and hold any profile card to slide surrounding bars away and pull out the user's connected photos, work position, hobbies, and choices directly around the live card.
![Hold for Preview Network](docs/screenshots/02-hold-preview-network.jpg)

### 3. Laptop Drag-to-Envelope (`COY.`) & Trash Drop Zones
Dragging a card on desktop squeezes it into a compact 3D-tilted square tile you can move freely anywhere on screen and drop into the translucent **COY.** envelope (right) or trash bin (left).
![Drag to COY Envelope](docs/screenshots/03-drag-coy-envelope.jpg)

### 4. Explore View (Moments + Pin Location)
Tap **Explore** to animate two equal-sized cards outward from behind the profile: a vertically scrollable **Moments** photo feed on the left and full details + a Google Maps pin location card on the right.
![Explore Moments and Pin Location](docs/screenshots/05-explore-moments-maps.jpg)

### 5. Mutual Matches
![Mutual Matches](docs/screenshots/04-mutual-matches.jpg)

---

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, CSS iOS Liquid Glass (`backdrop-filter`, spring curves, native `<dialog>`), Web Audio API
- **Backend:** Node.js, Express, SQLite (`better-sqlite3`)
- **Database:** Pre-seeded local SQLite database ([`backend/data/coy.db`](backend/data/coy.db)) with **32 mock profiles** (11 of which have already liked the logged-in user so mutual matches trigger smoothly during a demo)

---

## Quick Start (Zero External DB Setup)

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start both frontend & backend:**
   ```bash
   npm run dev
   ```
   - **Frontend:** http://localhost:5173
   - **Backend API:** http://localhost:5050

   *(All 32 profiles are already seeded in `backend/data/coy.db`, and the backend automatically creates and seeds the SQLite database on boot if the file is ever deleted. To manually reset and re-seed from scratch at any time, run `npm run seed`.)*

---

## All-in-One Deployment (Single URL for Frontend + Backend + SQLite)

In production, [backend/src/server.js](backend/src/server.js) automatically serves the built React app from `frontend/dist` alongside the API routes — so you can deploy everything as **one single service** with zero `VITE_API_URL` or CORS setup.

### Option A: Render (1-Click Blueprint via `render.yaml`)
1. Push this repo to GitHub.
2. In **Render**, click **New + -> Blueprint** (or **Web Service**) and connect the repo.
3. Render reads [`render.yaml`](render.yaml) automatically:
   - **Build Command:** `npm run build:all`
   - **Start Command:** `npm start`
   - **Health Check:** `/health`
4. Open your `.onrender.com` URL — all 32 profiles auto-seed on startup!

### Option B: Railway or Fly.io (with `Dockerfile` or Nixpacks)
- Deploy directly from GitHub using the included [`Dockerfile`](Dockerfile) (or Build: `npm run build:all`, Start: `npm start`).
- *(Optional)* Mount a persistent volume at `/app/backend/data` so swipes/matches persist across restarts/redeploys as well.

---

## API Endpoints
- `GET /feed` — Returns unswiped profiles (strictly omits `liked_current_user`)
- `POST /swipe` — Accepts `{ profileId, direction: "like" | "pass" }`, persists the swipe, and returns `{ swiped, isMatch, match }`
- `GET /matches` — Returns all mutual matches ordered by most recent
- `POST /demo/reset` — Clears swipes & matches to replay the 32-profile demo
- `GET /health` — Health check confirming SQLite connectivity
