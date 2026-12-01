# Frontend Specification — `pemkab-lamongan-vite`

> **Purpose:** Specs-Driven Development (SDD) reference for the Pemkab Lamongan Public Service Portal SPA (`pemkab-lamongan-vite`).

---

## 1. Overview & Tech Stack

- **Framework:** React `^18.3.1`, React DOM `^18.3.1` (`type: "module"`)
- **Build Tool:** Vite `^5.4.11` with `@vitejs/plugin-react` `^4.3.4`
- **Styling:** Single global stylesheet `src/styles.css` (3,007 lines), Inter font (`400`, `500`, `600`, `700`) via Google Fonts in `index.html`
- **HTML Shell (`index.html`):** `<html lang="id">`, theme color `#26439f`, title `Pemkab Lamongan`, favicon `/fav1.png`
- **Vite Dev Server (`vite.config.js`):**
  - `server.host: true`, `server.allowedHosts: true`
  - Proxies `/api` -> `http://127.0.0.1:8000` (`changeOrigin: true`)
  - Custom `terminalTitlePlugin()` sets terminal window title via OSC 2 escape sequence (`${projectName} : ${port}`).

---

## 2. Environment Variables & Scripts

### 2.1 NPM & Launcher Scripts
- `npm run dev` (`vite`), `npm run build` (`vite build`), `npm run preview` (`vite preview`)
- `run.bat` / `run.ps1`: Windows convenience launchers for `npm run dev`.

### 2.2 Environment Variables (`.env.example` / `.env.local`)
| Variable | Default / Behavior | Purpose |
|---|---|---|
| `VITE_USE_API` | `true` (`'false'` disables backend calls) | Toggles live API fetching vs static fallback in `src/api.js`. |
| `VITE_API_BASE` | `'/api'` (`.env.local`: `http://127.0.0.1:8000/api`) | Base URL for backend API requests (trailing slashes stripped). |
| `VITE_GEO_LAT_MIN` | `-7.35` | Southern latitude bound for map projection. |
| `VITE_GEO_LAT_MAX` | `-6.85` | Northern latitude bound for map projection. |
| `VITE_GEO_LON_MIN` | `112.05` | Western longitude bound for map projection. |
| `VITE_GEO_LON_MAX` | `112.55` | Eastern longitude bound for map projection. |
| `VITE_CAR_ANIMATION` | `true` (`'false'`/`'0'`/`'off'` disables) | Enables SMIL car animation on the map. |
| `VITE_MAP_INTRO_DELAY` | `2000` (`.env.local`: `500`) | Intro animation delay (ms). |
| `VITE_MAP_INTRO_DURATION` | `2000` | Intro animation duration (ms). |
| `VITE_MAP_INTRO_ANGLE` | `-45` (`.env.local`: `-25`) | Intro tilt/angle (deg). |
| `VITE_DEBUG_UI` | `false` (`'true'`/`'1'` -> level 1, `'2'` -> level 2) | Enables `<DebugOverlay />`. |
| `VITE_DEBUG_WIDTH` | unset (`'true'`/`'1'` enables) | Enables `<DebugWidth />` viewport badge. |
| `VITE_GOOGLE_CLIENT_ID` | unset (required for Google SSO) | Google Cloud OAuth 2.0 Web Client ID for GIS sign-in. |

---

## 3. Application State & Routing (`src/App.jsx`)

No client-side router is used; navigation is driven by React state in `App.jsx`:
- **`stage`** (default `2`, `KTP_STAGE`): Active life-cycle stage index (`0..4`) or `'all'`.
- **`query`** (default `''`): Search input string shared across the persistent `.morphing-search` form, `<MapSection />`, and `<ServicesTable />`.
- **`hit`** (default `{ id: null, tick: 0 }`): Selected map pin `{ id, tick }` used to focus/highlight a pin and exclude it from clustering.
- **`tab`** (default `'Beranda'`): One of `'Beranda'`, `'Peta'`, `'Layanan'`, `'Lapor'`.
  - `isMapMode = tab === 'Peta'` (collapses header/side portraits and expands the map on desktop).
  - `isLayananMode = tab === 'Layanan'` (hides map/life-cycle and renders `<ServicesTable />`).
  - Note: `'Lapor'` sets `tab = 'Lapor'` and currently renders the default Map + LifeCycle view.
- **`cat`** (default `'Siklus hidup warga'`): Active category in `<LifeCycle />` and `<MapSection />` (`'Siklus hidup warga'`, `'Pariwisata'`, `'Industri'`, `'Dinas'`).
- **`user`** (initialized from `getStoredUser()`): Signed-in Google SSO user `{ sub, name, email, picture, credential }` or `null`.
- **`authBusy`** (`boolean`, default `false`): Disables the login button while Google sign-in is in progress.

### 3.1 Key Interaction Flows
- **`handlePinClick(pin)`:** Sets `hit` to `{ id: pin.id, tick: prev.tick + 1 }`.
- **`handleViewOnMap(service)`:** Switches `tab` to `'Peta'`, triggers `handlePinClick(service)`, and syncs `stage` to `service.stage_id - 1` if numeric.
- **`handleLogin()` / `handleLogout()`:** Invokes `googleSignIn()` / `googleSignOut()` from `src/auth.js` and updates `user` state (shows `window.alert` on sign-in failure).

### 3.2 Google Identity Services (GIS) SSO (`src/auth.js`)
- Dynamically injects `https://accounts.google.com/gsi/client` on demand (`loadGis()`), initializes `window.google.accounts.id` with `VITE_GOOGLE_CLIENT_ID` (`ux_mode: 'popup'`), and calls `prompt()`.
- Decodes the JWT ID token payload client-side (`decodeJwt`, no client-side signature verification) and persists `{ sub, name, email, picture, credential }` in `localStorage['pemkab.auth.user']`.
- Exports `GOOGLE_CLIENT_ID`, `getStoredUser()`, `googleSignIn()`, and `googleSignOut()` (calls `disableAutoSelect()` and clears `localStorage`).

---

## 4. API Client & Static Fallback (`src/api.js`, `src/data.js`)

All API functions perform `GET` requests via `fetch` when `USE_API` is true, and transparently fall back on `!USE_API` or network/HTTP errors:

| Function | Endpoint | Fallback |
|---|---|---|
| `fetchStages()` | `GET ${API_BASE}/stages` | `null` |
| `fetchMapServices(query)` | `GET ${API_BASE}/services/map[?q=...]` | `staticList(MAP_SERVICES, query)` |
| `fetchServices(stageId)` | `GET ${API_BASE}/services[?stage_id=...]` | `null` |
| `fetchPariwisataMap(query)` | `GET ${API_BASE}/pariwisata/map[?q=...]` | `staticList(MAP_WISATA, query)` |
| `fetchIndustriMap(query)` | `GET ${API_BASE}/industri/map[?q=...]` | `staticList(MAP_INDUSTRI, query)` |
| `fetchDinasMap(query)` | `GET ${API_BASE}/dinas/map[?q=...]` | `staticList(MAP_DINAS, query)` |
| `fetchWebSettings()` | `GET ${API_BASE}/web-settings` | `null` |
| `fetchTourism()` | `GET ${API_BASE}/pariwisata` | `null` |

- `staticList(list, query)` filters by `(r.nama || r.title || '').toLowerCase().includes(q)`.
- `src/data.js` provides static datasets: `STAGES` (5 stages), `CARDS` (`0..4`, 2 items each), `TOURISM` (5), `INDUSTRI` (5), `DINAS` (5), `MAP_SERVICES` (12), `MAP_WISATA` (20), `MAP_INDUSTRI` (20), `MAP_DINAS` (21), and `PINS` (5 fallback pins).

---

## 5. Geospatial Projection & Pin Clustering

### 5.1 Coordinate Projection (`src/geo.js`)
- `latLonToPct(lat, lon)` linearly maps WGS84 coordinates onto the SVG bounding box `[0, 100]%`:
  - `x = ((lon - lonMin) / (lonMax - lonMin)) * 100` (clamped `0..100`)
  - `y = ((latMax - lat) / (latMax - latMin)) * 100` (clamped `0..100`)
  - Returns `null` if inputs are missing or non-finite.

### 5.2 Letterbox Image Fitting (`src/components/MapSection.jsx`)
- `MAP_ASPECT = 1795 / 1806` (matches `map_island_3d.svg` `viewBox="335 59 1795 1806"`).
- `fitToImage(x, y, w, h)` converts image-relative percentage `(x, y)` into `.map-canvas` percentage coordinates accounting for `object-fit: contain` letterboxing.

### 5.3 Pin Clustering (`src/cluster.js`)
- `CLUSTER_RADIUS_PX = 44`
- `clusterPins(pins, { width, height, scale, maxScale, canCluster })`:
  - Disabled (all pins returned in `singles`, `clusters` empty) when `!width || !height || scale >= maxScale`.
  - Unscaled canvas pixel threshold: `limit = CLUSTER_RADIUS_PX / scale`.
  - Greedy Euclidean (`Math.hypot`) clustering in unscaled canvas pixels with running centroid updates.
  - Pins failing `canCluster(p)` or having non-finite `left`/`top` are placed in `singles`.
  - Multi-member clusters emit `{ id: 'cluster-...', left, top, count, tone: members[0].tone || 'teal', members }`.

---

## 6. Component Specifications (`src/components/`)

- **`Header.jsx` (`{ children, navSlot }`):**
  - Fetches `fetchWebSettings()` on mount; maps `app_title || site_title` (default `'PEMKAB LAMONGAN'`), splitting the last 2 words into `.brand-title-sub` when >2 words.
  - Resolves `bupati_avatar || bupati?.foto_url` and `wakil_avatar || wakil_bupati?.foto_url` with `onError` fallback to `portrait-left.jpg` / `portrait-right.jpg`; renders `front-logo.gif` in `.brand-logo-wrap` on desktop.
  - On viewports `< 1100px`, toggles `collapsed` and `body[data-search-collapsed]` when `.map` top `<= initialMapTop / 2`.
- **`TabBar.jsx` (`{ active, onChange, user, onLogin, onLogout, authBusy }`):**
  - Renders `<nav className="tabs debug2">` with `Beranda`, `Peta`, `Layanan`, `Lapor` (`id="nav-tabs-btn-${idx}"`), followed by the Google SSO button (`.nav-login-btn`): shows Google "G" + `Masuk` (or `Memuat…` when `authBusy`) when signed out, or `.nav-user-btn` with user avatar + first name when signed in (clicking signs out).
- **`MapSection.jsx` (`{ query, hit, onPin, currentStage, category }`):**
  - Zoom range `MIN_SCALE = 1` to `MAX_SCALE = 3`, `PAN_STEP = 40`.
  - Fetches `fetchMapServices(query)` (fallback `PINS`), `fetchPariwisataMap(query)`, and `fetchIndustriMap` / `fetchDinasMap` based on `category`.
  - Uses `ResizeObserver` on `.map-canvas` to recompute `clusterPins`; excludes `p.id === hit.id` and invisible pins from clustering.
  - Controls: zoom `+/-`/reset, 4-way `.map-joystick` (disabled at `scale <= 1`), desktop pointer-drag panning (`isDesktop && scale > 1`), `.map-car-toggle` (persisted in `localStorage['mapCarAnimation']`), `.map-label-toggle`, and `.cluster-pop` popup with member list + `Perbesar peta` (`zoomToCluster`).
- **`LifeCycle.jsx` (`{ cur, setCur, activeServiceId, cat, setCat }`):**
  - Category strip (`Siklus hidup warga`, `Pariwisata`, `Industri`, `Dinas`) with horizontal scroll, chevron controls, and a `useLayoutEffect` FLIP animation (`600ms`, `cubic-bezier(0.32, 0.72, 0, 1)`, respecting `prefers-reduced-motion: reduce`) when toggling between `Beranda` and `Peta`.
  - For `Siklus hidup warga`: renders `STAGES` rail, `Tampilkan Semua Layanan` toggle (`cur === 'all'`), pointer swipe (`> 40px`), prev/next arrows, and `<ServiceCards />`.
  - For `Pariwisata` / `Industri` / `Dinas`: renders `.cards.cards-vertical` list (`fetchTourism()` with `TOURISM` fallback, static `INDUSTRI`/`DINAS`).
- **`ServiceCards.jsx` (`{ stage, activeServiceId }`):**
  - Fetches `fetchServices()` on mount; filters by `stage === 'all'` or `s.stage_id === stage + 1`; falls back to `CARDS`. Opens `item.url` in `_blank`.
- **`ServicesTable.jsx` (`{ query, onSelectService }`):**
  - Fetches `fetchServices()`, filters by `query` and `selectedStage` (`all`, `1..5`), renders table with icon, title/URL, stage badge, and `Buka Layanan` link or `Lihat Info` button (`onSelectService`). *(Note: `App.jsx` passes `onViewOnMap`, which is currently unused inside `ServicesTable.jsx`.)*
- **`CarAnimation.jsx` (`{ playing = true }`):**
  - Renders `<svg className="map-car" viewBox="335 59 1795 1806">` with SMIL `<animateMotion>` along `ROAD_PATH` (`dur="16s"`) and `<animate>` opacity; controlled via `pauseAnimations()` / `unpauseAnimations()` / `setCurrentTime()`.
- **`Sprite.jsx` & `Icon.jsx`:**
  - `Sprite.jsx` defines SVG `<symbol>`s: `i-id`, `i-doc`, `i-cap`, `i-baby`, `i-school`, `i-pair`, `i-work`, `i-old`.
  - `Icon.jsx` (`{ name, url, raw, animated, paused }`): `.svg` URLs are fetched via `InlineSvg` (`blobSrc` cache, strips `<script>`, and when `paused` strips SMIL tags + injects `animation:none!important`); other URLs render `<img>`; `raw` renders `<span className="icon-emoji">`; default renders `<svg><use href="#i-${name}" /></svg>`.
- **`DebugOverlay.jsx` & `DebugWidth.jsx`:**
  - `DebugOverlay`: tags DOM elements with `data-debug-label` / `data-debug-pseudo`; level 1 adds hover outline and floating tooltip, level 2 targets `.debug2`.
  - `DebugWidth`: fixed bottom-left viewport width + breakpoint readout (`mobile` <768, `tablet` >=768, `desktop` >=1100).

---

## 7. Styling, Layout & Breakpoints (`src/styles.css`)

- **Theme Tokens (`:root`):** `--navy: #0d1740`, `--teal: #2d6f66`, `--tealRing: #4aa58f`, `--purple: #7246b7`, `--blue: #3569d9`, `--ink: #fff`, `--muted: #8d96bd`, `--tab: #1c2a4d`, `--card: #1c2340`.
- **Breakpoints:**
  - **Mobile (`< 768px`):** Single column, compact `.top` header (reduced padding, `32px` search bar, `48px` avatars), opaque `#070c24` `.life-cats-wrap` backdrop, bottom `.tabs` bar.
  - **Tablet (`768px – 1099px`):** `.app` `max-width: 760px`, scaled typography/pins/cards, bottom `.tabs` bar, corner map fades.
  - **Desktop (`>= 1100px`):** `.app` `max-width: 2000px`, `height: 100dvh`, CSS Grid `250px minmax(0, 1.25fr) minmax(380px, 1.0fr) 250px`. Reveals `.side-portrait`s, hides `.mobile-bottom-tabs`, enables `.nav-morph-container` (`.docked-header` vs `.docked-map`) and `.morphing-search` (`.docked-header` vs `.docked-table`).
- **Mode Overrides:**
  - `.app.map-mode`: Hides `.life .cards, .life #servicecards, .life .cards-vertical` (`display: none !important`) across all screen sizes (cards remain visible on `Beranda`). On desktop (`>= 1100px`), expands the map full-width (`0px minmax(0, 1fr) 0px 0px`), hides `.side-portrait`s, stacks `.life-cats-wrap` vertically at bottom-right (`right: 16px; bottom: 16px`), and overlays `.life > .life-panel` at bottom-center with glassmorphism (`backdrop-filter: blur(8px)`).
  - `.app.layanan-mode`: Collapses side columns (`0px`) for `.services-tabular-section` (`.table-icon-box` constrains icons to `22px`).
- **Map Pin & Login Styling:** `.pin-wisata` and `.pin-cluster` scale to `0.75` (label counter-scaled to `0.8` net) with `.pin-wisata .needle .body` stroke removed; `.nav-login-btn` renders as a `#087a58` accent pill in `.docked-header` and `.docked-map`.

---

## 8. Assets, Docs & Auxiliary Files

- **Referenced in `src/`:** `src/assets/map_island_3d.svg`, `portrait-left.jpg`, `portrait-right.jpg`, `front-logo.gif`; `public/fav1.png`.
- **Unreferenced / Alternative Assets:** `src/assets/` (`fav1.png`, `map.svg`, `map_island_3d_yellow_roads.svg`, `map_island_cropped.svg`, `map_island_only.svg`, `map_yellow_roads.svg`, `mockup-reference.jpg`), `public/favicon.png`, `public/favicons/*` (9 bandeng-lele variants).
- **Documentation:** `USER_MANUAL.md` and `docs/images/` (`01-beranda-overview.png` through `05-layanan-catalog.png`).
- **Root Auxiliary Files:** `convert.py` (Playwright SVG-to-PNG renderer for `lmgmap2_1.svg` -> `lmgmap2_1.png`), `aa.html` (empty), `neatmouse-lite/nm.c` (Windows numpad-to-mouse utility), `scripts/not_logged_in_please_run_login`, `pemkab-lamongan-vite.zip`, `dist/`.
