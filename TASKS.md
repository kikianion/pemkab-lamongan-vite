# Tasks & Implementation Tracker — `pemkab-lamongan-vite`

> **Legend:** `- [x]` Implemented & verified in codebase | `- [ ]` Pending, incomplete, or planned improvement.
> **Metadata Tags:** `[spec: <section>]` links each task to its parent `SPEC.md` section; `[added: YYYY-MM-DD]` is parsed by `dashboard.html` for date display and sorting across all views.
> Tracked automatically by `dashboard.html` and `board.nbx` (Nullboard) alongside `SPEC.md`.

---

## P0 — Core Shell, Splash & Navigation

- [x] Configure Vite + React 18 SPA with `/api` dev proxy (`vite.config.js`, `index.html`, `src/main.jsx`) [spec: 1. Product Overview] [added: 2026-12-01]
- [x] Implement non-looping `loader1.svg` splash screen with fresh blob URL timeline (`index.html`, `src/App.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [x] Style splash screen with dark bluish radial backdrop and glow-only cyan pulse after `3.75s` (`index.html`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [x] Hide all page content (including third-party widgets) until initial assets and settings are ready (`index.html`, `src/App.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [x] Build responsive 4-column desktop / collapsible mobile-tablet layout with morphing `TabBar` and search bar (`src/App.jsx`, `src/components/Header.jsx`, `src/styles.css`) [spec: 4. Key Features & Screens] [added: 2026-12-02]
- [x] Hide `.top` header and expand `.map` cleanly on mobile (`< 768px`) in `Peta` tab (`.app.map-mode`) to match tablet and desktop (`src/styles.css`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [ ] Implement dedicated `Lapor` tab view (citizen reporting form or SP4N-LAPOR integration) instead of falling through to `Beranda` (`src/App.jsx`, `src/components/TabBar.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [ ] Sync active `tab`, `cat`, and `stage` with URL query/hash params so refresh and browser Back/Forward preserve navigation state (`src/App.jsx`) [spec: 3. State Management & Navigation] [added: 2026-12-06]
- [ ] Deduplicate `fetchWebSettings()` calls across `App.jsx`, `Header.jsx`, and `PortalLink.jsx` via shared state or context (`src/App.jsx`, `src/components/Header.jsx`, `src/components/PortalLink.jsx`) [spec: 5. Data & API Contracts] [added: 2026-12-06]

---

## P1 — Interactive Map, Clustering & Modals

- [x] Render stylized 3D Lamongan SVG map with `latLonToPct` projection and `1795/1806` letterbox fitting (`src/geo.js`, `src/components/MapSection.jsx`) [spec: 2. Architecture] [added: 2026-12-02]
- [x] Implement greedy screen-space pin clustering (`CLUSTER_RADIUS_PX = 44`), cluster popups, and zoom-to-cluster (`src/cluster.js`, `src/components/MapSection.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-03]
- [x] Add zoom (`1x–3x`), 4-way joystick, desktop pointer-drag panning, label toggle, and SMIL `CarAnimation` toggle (`src/components/MapSection.jsx`, `src/components/CarAnimation.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-03]
- [x] Build `MarkerModal` with live `fetchMarkerDetail()`, client-side HTML sanitizer, metadata grid, and deduplicated single Google Maps location card (`src/components/MarkerModal.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [x] Build `LeaderModal` for Bupati and Wakil Bupati biographies with keyboard `Escape` and backdrop dismiss (`src/components/LeaderModal.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-05]
- [ ] Add pinch-to-zoom and touch-drag panning support for mobile/tablet users on `MapSection` (`src/components/MapSection.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]
- [x] Enable touch/pointer map dragging on mobile only when zoomed in (`scale > 1`) and pass swipes to page scroll at normal zoom (`scale <= 1`) (`src/components/MapSection.jsx`, `src/styles.css`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [x] Remove dark bottom/corner map gradient (`.map-fade`, `.map-fade-corner`) on desktop view (`>= 1100px`) only (`src/styles.css`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [ ] Add live API list fetching for `Industri` and `Dinas` vertical card panels in `LifeCycle.jsx` (currently only `Pariwisata` calls `fetchTourism()`) (`src/api.js`, `src/components/LifeCycle.jsx`) [spec: 5. Data & API Contracts] [added: 2026-12-06]

---

## P1 — Public Services Catalog (`ServicesTable` & `LifeCycle`)

- [x] Build citizen life-cycle rail (`Kelahiran`, `Sekolah`, `KTP & Kuliah`, `Kerja`, `Lansia`) with swipe, arrows, and FLIP category transitions (`src/components/LifeCycle.jsx`, `src/components/ServiceCards.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-03]
- [x] Build filterable tabular service catalog with search and stage filter pills (`src/components/ServicesTable.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-04]
- [ ] Wire `onViewOnMap` prop inside `ServicesTable.jsx` to add a working "Lihat di Peta" action button per row (`src/components/ServicesTable.jsx`) [spec: 3. State Management & Navigation] [added: 2026-12-06]
- [ ] Add static fallback dataset (`MAP_SERVICES` / `CARDS`) in `ServicesTable.jsx` when `VITE_USE_API=false` or `/api/services` fails (`src/components/ServicesTable.jsx`) [spec: 5. Data & API Contracts] [added: 2026-12-06]
- [ ] Connect `fetchStages()` in `LifeCycle.jsx` and `ServicesTable.jsx` so stage names/counts stay synced with backend data (`src/api.js`, `src/components/LifeCycle.jsx`, `src/components/ServicesTable.jsx`) [spec: 5. Data & API Contracts] [added: 2026-12-06]

---

## P2 — Authentication (Google SSO) & Accessibility

- [x] Integrate Google Identity Services (GIS) popup login, JWT decode, and `localStorage` persistence (`src/auth.js`, `src/components/TabBar.jsx`) [spec: 3. State Management & Navigation] [added: 2026-12-04]
- [x] Include Sienna accessibility widget (`public/plugins/sienna-accessibility/sienna-accessibility.umd.js`) and `prefers-reduced-motion` fallbacks (`index.html`, `src/styles.css`) [spec: 1. Product Overview] [added: 2026-12-05]
- [ ] Fix hanging `googleSignIn()` promise when GIS One Tap is dismissed or blocked (`isNotDisplayed` / `isSkippedMoment`), ensuring `authBusy` always resets (`src/auth.js`) [spec: 3. State Management & Navigation] [added: 2026-12-06]
- [ ] Replace `window.alert` auth error handling with a non-blocking toast/notification component (`src/App.jsx`) [spec: 3. State Management & Navigation] [added: 2026-12-06]
- [ ] Add backend ID-token verification / session exchange endpoint instead of client-only JWT decode (`src/auth.js`, `src/api.js`) [spec: 5. Data & API Contracts] [added: 2026-12-06]
- [ ] Trap keyboard focus inside open `LeaderModal` and `MarkerModal` dialogs and restore focus to trigger element on close (`src/components/LeaderModal.jsx`, `src/components/MarkerModal.jsx`) [spec: 4. Key Features & Screens] [added: 2026-12-06]

---

## P3 — Testing, Code Quality & Maintenance

- [x] Provide conditional dev debug tooling (`DebugPanel`, `DebugOverlay`, `VITE_DEBUG_UI`) (`src/components/DebugPanel.jsx`, `src/components/DebugOverlay.jsx`) [spec: 2. Architecture] [added: 2026-12-04]
- [x] Document frontend architecture in `SPEC.md` and user guide in `USER_MANUAL.md` (`SPEC.md`, `USER_MANUAL.md`) [spec: 2. Architecture] [added: 2026-12-06]
- [x] Set up zero-dependency local Spec & Task Monitoring Dashboard (`dashboard.html`, `scripts/serve-dashboard.mjs`) [spec: 1. Product Overview] [added: 2026-12-06]
- [x] Integrate read-only, agent-managed Nullboard Kanban view and live `.nbx` export sync (`board.nbx`, `dashboard.html`, `scripts/serve-dashboard.mjs`) [spec: 1. Product Overview] [added: 2026-12-07]
- [x] Create automatic workspace SDD rule enforcing spec-first updates, self-checks, and `TASKS.md` progress tracking (`AGENTS.md`) [spec: 1. Product Overview] [added: 2026-12-07]
- [x] Add Date Added display and sorting controls across all monitoring dashboard views (`dashboard.html`, `scripts/serve-dashboard.mjs`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [x] Add unified global search across all 5 monitoring dashboard views (`Overview`, `Nullboard`, `Status Columns`, `SPEC.md`, `Architecture`) (`dashboard.html`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [x] Persist `src/data.js` snapshot from latest backend server API (`scripts/sync-data.mjs`, `src/data.js`, `package.json`) [spec: 5. Data & API Contracts] [added: 2026-12-07]
- [x] Add parent `SPEC.md` relation (`[spec: ...]`) and related-tasks bullet list inside each spec section in `dashboard.html` (`dashboard.html`, `scripts/serve-dashboard.mjs`, `TASKS.md`) [spec: 6. Acceptance Criteria] [added: 2026-12-07]
- [ ] Configure Vitest + React Testing Library and add unit tests for `geo.js`, `cluster.js`, `api.js`, and `MarkerModal` HTML sanitization (`package.json`) [spec: 1. Product Overview] [added: 2026-12-06]
- [ ] Add ESLint + Prettier scripts to `package.json` for consistent formatting and static analysis (`package.json`) [spec: 1. Product Overview] [added: 2026-12-06]
- [ ] Clean up unused imports/files (`DebugWidth` import in `src/App.jsx`, empty `aa.html`, unused map SVG variants in `src/assets/`) and update hardcoded footer year (`©2027` -> dynamic current year) (`src/App.jsx`) [spec: 1. Product Overview] [added: 2026-12-06]
