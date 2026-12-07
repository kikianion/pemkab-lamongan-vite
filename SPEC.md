# Frontend Specification — `pemkab-lamongan-vite`

> **Purpose:** Spec-Driven Development (SDD) source of truth for the **Pemkab Lamongan Public Service Portal** SPA (`pemkab-lamongan-vite`). Automatically monitored alongside `TASKS.md` and `board.nbx` (Nullboard) by the local Spec Dashboard (`dashboard.html`).

---

## 1. Product Overview [added: 2026-12-06]

**Pemkab Lamongan Public Service Portal** is a single-page web application (SPA) built for the Government of Lamongan Regency (Diskominfo Kabupaten Lamongan). It provides citizens and visitors with:
- A **non-looping animated splash screen** (`src/assets/loader1.svg`) with a dark bluish backdrop and cyan glow pulse that hides all page content until initial assets and settings are ready.
- An **interactive 3D stylized map** of Kabupaten Lamongan featuring zoom/pan/joystick controls, dynamic screen-space pin clustering, SMIL road car animation, and clickable location pins across four categories (*Siklus hidup warga*, *Pariwisata*, *Industri*, *Dinas*).
- A **citizen life-cycle service navigator** (*Kelahiran*, *Sekolah*, *KTP & Kuliah*, *Kerja*, *Lansia*) with horizontal swipe/carousel controls, FLIP layout transitions, and service cards.
- A **tabular public service catalog** (*Layanan*) with stage filter pills and live search.
- **Leadership biography modals** (*Bupati* & *Wakil Bupati*), **location detail modals** (with sanitized rich HTML descriptions and Google Maps links), **Google Identity Services (GIS) SSO**, and a **Sienna accessibility widget**.

### Tech Stack & Build Setup
- **Runtime:** React `^18.3.1`, React DOM `^18.3.1` (ES Modules, no external state/router library)
- **Bundler:** Vite `^5.4.11` + `@vitejs/plugin-react` `^4.3.4`
- **Styling:** Single global stylesheet `src/styles.css` (~4,110 lines), `Inter` font via Google Fonts
- **Accessibility Plugin:** `public/plugins/sienna-accessibility/sienna-accessibility.umd.js` (`data-asw-lang="id"`)
- **Dev Server (`vite.config.js`):** `host: true`, `allowedHosts: true`, `/api` proxied to `http://127.0.0.1:8000`, custom `terminalTitlePlugin()`
- **Scripts:** `npm run dev`, `npm run build`, `npm run preview` (`run.bat` / `run.ps1` wrappers on Windows)
- **Test / Lint Setup:** None configured yet *(see `TASKS.md`)*

---

## 2. Architecture [added: 2026-12-06]

```mermaid
flowchart TD
    HTML["index.html<br/>Initial Splash (loader1.svg blob) + Sienna A11y"] --> Main["src/main.jsx<br/>React 18 Root"]
    Main --> App["src/App.jsx<br/>Central State (tab, cat, stage, query, hit, user, modals)"]

    App --> Header["Header.jsx<br/>Brand, Search Anchor, Mobile Avatars"]
    App --> TabBar["TabBar.jsx + PortalLink.jsx<br/>Morphing Nav (Beranda/Peta/Layanan/Lapor) + Google SSO"]
    App --> SideCols["Side Columns<br/>Leader Cards + SocialLinks.jsx"]

    App -->|"tab !== 'Layanan'"| MapSection["MapSection.jsx<br/>SVG Map, Zoom/Pan, CarAnimation, Pins"]
    App -->|"tab !== 'Layanan'"| LifeCycle["LifeCycle.jsx<br/>Category Strip + Stage Rail + ServiceCards.jsx"]
    App -->|"tab === 'Layanan'"| ServicesTable["ServicesTable.jsx<br/>Filterable Tabular Catalog"]

    App --> LeaderModal["LeaderModal.jsx<br/>Bupati & Wakil Bio Dialog"]
    App --> MarkerModal["MarkerModal.jsx<br/>Detail Fetch, HTML Sanitizer, Google Maps"]
    App --> Debug["DebugPanel.jsx + DebugOverlay.jsx<br/>Conditional Dev Tooling"]

    MapSection --> Geo["geo.js (latLonToPct)"]
    MapSection --> Cluster["cluster.js (clusterPins)"]
    MapSection --> API["src/api.js<br/>REST Client + Static Fallbacks"]
    LifeCycle --> API
    ServicesTable --> API
    MarkerModal --> API
    Header --> API
    App --> API
    API -->|"USE_API=true"| Backend[("Backend REST API<br/>/api/* -> 127.0.0.1:8000")]
    API -->|"Fallback / Offline"| StaticData[("src/data.js<br/>Static Datasets")]
    App --> Auth["src/auth.js<br/>Google Identity Services (GIS)"]
    Auth --> LocalStorage[("localStorage<br/>pemkab.auth.user")]
```

---

## 3. State Management & Navigation (`src/App.jsx`) [added: 2026-12-06]

No client-side router is installed; views and overlays are managed via local React state in `App.jsx`:

| State | Default | Scope / Behavior |
|---|---|---|
| `tab` | `'Beranda'` | `'Beranda'` \| `'Peta'` \| `'Layanan'` \| `'Lapor'`. Drives `.map-mode` (`Peta`) and `.layanan-mode` (`Layanan`). |
| `cat` | `'Siklus hidup warga'` | Active category across `LifeCycle` and `MapSection`: `'Siklus hidup warga'`, `'Pariwisata'`, `'Industri'`, `'Dinas'`. |
| `stage` | `2` (`KTP_STAGE`) | Active life-cycle stage index (`0..4`) or `'all'`. |
| `query` | `''` | Shared search query from `.morphing-search` used by `MapSection` and `ServicesTable`. |
| `hit` | `{ id: null, tick: 0 }` | Focused map marker ID; excluded from pin clustering. |
| `user` / `authBusy` | `getStoredUser()` / `false` | Google SSO profile persisted in `localStorage['pemkab.auth.user']`. |
| `webSettings` / `settingsReady` | `null` / `false` | Portal branding/leadership from `/api/web-settings`; gates splash screen dismissal. |
| `activeLeader` | `null` | `'bupati'` \| `'wakil'` \| `null` — opens `LeaderModal`. |
| `selectedMarker` | `null` | Marker object \| `null` — opens `MarkerModal`. |
| `debugActive` / `debug2` | from `VITE_DEBUG_UI` | Controls `DebugPanel` and `DebugOverlay` (persisted in `localStorage['snapgent-debug2-overlay']`). |

---

## 4. Key Features & Screens [added: 2026-12-06]

1. **Initial Loading Splash (`index.html` + `src/App.jsx` + `src/assets/loader1.svg`):**
   - Renders fullscreen dark bluish radial backdrop (`#16275b -> #0d1740 -> #070c24`) immediately on first paint while hiding `#root` and third-party body widgets (`data-splash="loading"`).
   - Loads `loader1.svg` via `fetch` -> `URL.createObjectURL(blob)` so the one-shot particle-to-logo animation (`3.75s`) always starts at frame `0` without browser cache skipping.
   - Applies a cyan-blue `drop-shadow` glow pulse after `3.75s` (logo stays static, only glow light pulses).
   - Waits for `settingsReady`, `window.load`, `document.fonts.ready`, and `4950ms` (`250ms` under `prefers-reduced-motion: reduce`), then reveals `#root` and fades out `#initial-splash` over `0.6s`.
2. **Beranda (Home Dashboard):**
   - Desktop 4-column grid: Left leader card (Bupati + `SocialLinks`), interactive `MapSection`, `LifeCycle` panel + `ServiceCards`, Right leader card (Wakil Bupati).
   - `SocialLinks` (`src/components/SocialLinks.jsx`) renders Instagram, YouTube, X, Facebook, and TikTok icon buttons (desktop side column and `.mobile-social-links` row), resolving URLs from `webSettings.social_media` (`ig`, `yt`, `x`, `fb`, `tt` / `instagram`, `youtube`, `facebook`, `tiktok`) with local default fallbacks.
   - Persistent morphing search bar and morphing `TabBar` + `PortalLink`.
3. **Peta (Full-Map Mode):**
   - Expands `MapSection` full-width on desktop, collapses side columns, docks `TabBar` top-left, stacks category pills bottom-right, and overlays the life-cycle rail at bottom-center with glassmorphism.
   - Includes zoom (`1x–3x`), 4-way joystick, desktop drag-pan, SMIL `CarAnimation` toggle (`localStorage['mapCarAnimation']`), label toggle, greedy screen-space clustering (`CLUSTER_RADIUS_PX = 44`), and cluster popups.
4. **Layanan (Tabular Service Catalog):**
   - Full-width searchable table (`ServicesTable.jsx`) with 6 stage filter pills (`all`, `1..5`), stage badges, and external service links.
5. **Lapor (Citizen Reporting — Incomplete / Planned):**
   - Tab button exists in `TabBar.jsx`, but selecting `'Lapor'` currently renders the default `Beranda` Map + LifeCycle layout.
6. **Modals (`LeaderModal.jsx` & `MarkerModal.jsx`):**
   - `LeaderModal`: Displays Bupati / Wakil Bupati biography, education, career timeline, and organizations; closes on backdrop click, `✕`, or `Escape`.
   - `MarkerModal`: Fetches live detail via `fetchMarkerDetail()`, sanitizes HTML descriptions client-side, renders metadata grid, a single **Lokasi Google Maps** card (with coordinates), and a **Buka Layanan ↗** action button when `url` is present.

---

## 5. Data & API Contracts (`src/api.js`, `src/data.js`, `src/geo.js`) [added: 2026-12-06]

All endpoints use `GET ${API_BASE}` (default `'/api'`) when `VITE_USE_API !== 'false'` and gracefully fall back on failure:

| Function | Endpoint | Fallback | Used By |
|---|---|---|---|
| `fetchWebSettings()` | `GET /api/web-settings` | `null` (local defaults) | `App.jsx` (passes `social_media` to `SocialLinks.jsx`), `Header.jsx`, `PortalLink.jsx` |
| `fetchStages()` | `GET /api/stages` | `null` | *(Exported; not currently invoked)* |
| `fetchServices(stageId)` | `GET /api/services[?stage_id=...]` | `null` | `ServiceCards.jsx`, `ServicesTable.jsx` |
| `fetchMapServices(query)` | `GET /api/services/map[?q=...]` | `MAP_SERVICES` (12) | `MapSection.jsx` |
| `fetchPariwisataMap(query)` | `GET /api/pariwisata/map[?q=...]` | `MAP_WISATA` (20) | `MapSection.jsx` |
| `fetchIndustriMap(query)` | `GET /api/industri/map[?q=...]` | `MAP_INDUSTRI` (20) | `MapSection.jsx` |
| `fetchDinasMap(query)` | `GET /api/dinas/map[?q=...]` | `MAP_DINAS` (21) | `MapSection.jsx` |
| `fetchTourism()` | `GET /api/pariwisata` | `null` (`TOURISM` fallback) | `LifeCycle.jsx` |
| `fetchMarkerDetail(type, id)` | `GET /api/{services\|pariwisata\|industri\|dinas}/{id}` | `null` | `MarkerModal.jsx` |

### Environment Variables (`.env.example` / `.env.local`)
- `VITE_USE_API`, `VITE_API_BASE`
- `VITE_GEO_LAT_MIN` (`-7.35`), `VITE_GEO_LAT_MAX` (`-6.85`), `VITE_GEO_LON_MIN` (`112.05`), `VITE_GEO_LON_MAX` (`112.55`)
- `VITE_CAR_ANIMATION`, `VITE_MAP_INTRO_DELAY`, `VITE_MAP_INTRO_DURATION`, `VITE_MAP_INTRO_ANGLE`
- `VITE_DEBUG_UI`, `VITE_DEBUG_WIDTH`, `VITE_GOOGLE_CLIENT_ID`

---

## 6. Acceptance Criteria [added: 2026-12-06]

### Current Behavior (Implemented)
- **AC-1 Splash Loader:** On initial load and refresh, `loader1.svg` plays its particle-to-logo animation once from frame 0 on a dark bluish backdrop, pulses only its outer cyan glow after `3.75s`, hides all page content until ready, and fades out smoothly.
- **AC-2 Map & Clustering:** Pins project via `latLonToPct()` inside the letterboxed `1795/1806` SVG aspect ratio, cluster within `44px / scale`, split at `scale >= 3`, and open `MarkerModal` on click.
- **AC-3 Marker Modal Deduplication:** `MarkerModal` displays one Google Maps card (`Lokasi Google Maps`) and a separate `Buka Layanan ↗` button only when `url` is present.
- **AC-4 Responsive Layout:** Single-column mobile (`< 768px`), tablet (`768–1099px`) with collapsible search header and bottom tab bar, and 4-column desktop (`>= 1100px`) with morphing nav/search and side leader portraits.
- **AC-5 Offline / Static Resilience:** Setting `VITE_USE_API=false` or losing backend connectivity keeps map pins, leader profiles, social media links (Instagram, YouTube, X, Facebook, TikTok), and life-cycle cards functional via `src/data.js` and local defaults.

### Incomplete / Planned Behavior
- **AC-6 Lapor View:** Selecting the `Lapor` tab renders a dedicated citizen reporting interface or embedded SP4N-LAPOR workflow instead of falling back to `Beranda`.
- **AC-7 Table-to-Map Sync & Offline Fallback:** `ServicesTable` wires `onViewOnMap` to a "Lihat di Peta" action and falls back to `src/data.js` services when the API is unavailable.
- **AC-8 Resilient Google SSO:** Dismissing or blocking the GIS One Tap prompt cleanly resets `authBusy` instead of hanging, surfaces non-blocking UI errors, and optionally exchanges the ID token with the backend.
- **AC-9 Single Web Settings Fetch:** `/api/web-settings` is fetched once at the app root and shared with `Header` and `PortalLink`.
- **AC-10 URL State & Automated Tests:** Active tab/category/stage sync with URL params, and unit tests cover `geo.js`, `cluster.js`, `api.js`, and `MarkerModal` HTML sanitization.
- **AC-11 Spec & Task Monitor Date Added + Sorting:** All views in `dashboard.html` (`Overview`, `Nullboard`, `Status Columns`, `SPEC.md`, `Architecture`) display `[added: YYYY-MM-DD]` badges and provide read-only client-side sorting controls (Default, Date Newest/Oldest, A–Z / Z–A, and view-specific sorts such as Status/Completion/Module).
- **AC-12 Mobile Peta Mode Full Map & Hidden Header:** On mobile viewports (`< 768px`), switching to the `Peta` tab (`.app.map-mode`) hides `.top` (including `.portal-link-slot`) just like tablet and desktop, and expands `.map` so the entire Lamongan island SVG is visible without top/bottom clipping.
- **AC-13 Spec & Task Monitor Global Search:** A persistent read-only search bar in the `dashboard.html` topbar (with clear button and `/` shortcut) filters tasks, modules, spec sections, and architecture diagrams across all 5 tabs (`Overview`, `Nullboard`, `Status Columns`, `SPEC.md`, `Architecture`) by keyword, filename, or date.
- **AC-14 Mobile Map Zoom-Gated Drag & Page Scroll:** On mobile/touch viewports, when the map is at normal zoom (`scale <= 1`), drag-panning is disabled and `touch-action: pan-y` allows swiping on the map to scroll the page natively; when zoomed in (`scale > 1`), `.map.draggable` activates `touch-action: none` and pointer/touch dragging pans the map smoothly.
- **AC-15 Desktop Map Clean Bottom (No Dark Gradient):** On desktop viewports (`>= 1100px`), `.map-fade` and `.map-fade-corner` are hidden (`display: none`) so no dark bottom/corner gradient overlays appear over the map, while mobile and tablet retain their existing fades.
- **AC-16 Spec-to-Task Parent Relation & Bullet List:** Tasks in `TASKS.md` reference their parent `SPEC.md` section via `[spec: <section-number-or-title>]`; `dashboard.html` renders a bullet list of related tasks (with status, module, and date) inside each parent section card in the `SPEC.md` view and displays clickable parent-spec pills (`§ ...`) on tasks across `Overview`, `Nullboard`, and `Status Columns`.
