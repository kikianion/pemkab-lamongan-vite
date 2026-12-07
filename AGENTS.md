---
description: Enforces the Spec-Driven Development (SDD) workflow, self-check verification gates, and automatic TASKS.md / SPEC.md progress updates for pemkab-lamongan-vite.
---

# Workspace Agent Rules — `pemkab-lamongan-vite`

## 1. Spec-Driven Development (SDD) Workflow

Whenever adding a new feature, fixing a significant bug, or changing application behavior, follow this 4-step loop automatically:

1. **Spec First (`SPEC.md` + `TASKS.md`)**
   - Before writing code for a new feature, update `SPEC.md` with:
     - Feature overview and UI/state behavior.
     - Any new or updated API/data contracts and environment variables.
     - Numbered Acceptance Criteria (`AC-*`).
     - Updated Mermaid architecture flowchart if components, state, or data flow change.
   - Add atomic `- [ ]` checkboxes to `TASKS.md` under the appropriate priority/module (`P0`–`P3`), suffixed with `[added: YYYY-MM-DD]` (and tag new `##` sections in `SPEC.md` with `[added: YYYY-MM-DD]`) so the monitoring dashboard displays dates and supports sorting across all views.

2. **Implement Atomically**
   - Implement each `- [ ]` item cleanly against its `AC-*` criteria in `SPEC.md`.
   - Preserve offline/static fallback resilience (`src/data.js` when `VITE_USE_API=false` or API fails) and accessibility (`prefers-reduced-motion`, keyboard navigation).

3. **Self-Check Verification Gate**
   - Never mark a task complete until verification passes:
     - **Build check:** Run `npm run build` and confirm exit code `0`.
     - **Tests:** Run unit/integration tests when configured in `package.json`.
     - **Browser check:** For UI or interaction changes, verify the rendered page and every affected `AC-*` in the browser with zero console errors.

4. **Update Progress Automatically**
   - Only after all self-checks pass, update `TASKS.md` by flipping completed items from `- [ ]` to `- [x]`, and ensure `SPEC.md` reflects the final implemented state.
   - Do **not** edit `board.nbx` directly — `scripts/serve-dashboard.mjs` automatically regenerates `board.nbx` and pushes live updates to `dashboard.html` (Overview, Read-Only Nullboard, Status Columns, SPEC.md, Architecture) whenever `SPEC.md` or `TASKS.md` changes on disk.

## 2. Read-Only Monitoring Dashboard Policy

- `dashboard.html` and `scripts/serve-dashboard.mjs` (`npm run dashboard`) are strictly **read-only** (`GET` / `HEAD` only).
- Do not add client-side write endpoints or UI mutation controls to the dashboard or Nullboard view; project progress must only be mutated by agents updating `TASKS.md` and `SPEC.md` after verification.
