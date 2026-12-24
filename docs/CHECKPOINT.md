# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-23 (items 1–4 complete and committed, not pushed)

## State
- Branch `main`; committed on top of `40d6416`, not pushed (see `git log -1`). Contents:
  - Prior puzzle-mask rewrite (`src/core/puzzle.ts`, `src/core/shapes.ts`, `tests/puzzle.test.ts`, `docs/architecture.md`, `docs/user-guide/06-extending-core.md`, `docs/assets/gallery/puzzle-mask.svg`)
  - Track 1 (Headless): `src/headless/{types,dialog,tabs,combobox}.ts`, `src/react/useHeadless.ts`, `tests/headless.test.ts`, `docs/architecture/HEADLESS.md`
  - Track 2 (Vue/Solid): `src/vue/index.ts`, `src/solid/index.ts`
  - Track 3 (Peers): `src/peers/{index,tanstack-table,ark-ui}.ts`, `tests/adapters-peers.test.ts`, `docs/architecture/PEERS.md`
  - Track 4 (Docs/state): `docs/BUILD-SPEC.md`, `.planning/STATE.md`, `docs/CHECKPOINT.md`
- No background processes.
- Verified: `npm run check` green (**172/172 tests**, 17 files; typecheck + tsup build pass for all 8 entries + `dist/styles.css`).
- `"use client";` confirmed at top of `dist/react.{js,cjs}` and `dist/chakra.{js,cjs}` only.
- `npm audit --audit-level=high`: 2 dev-only high findings (`parse5` via `jsdom@26`; fix requires breaking `jsdom@31.3.0`).
- `npm run test:starter` PASS (3 templates), re-run 2026-12-24 along with `npm run check` (exit 0).

## User decisions (verbatim)
- "1-4 in order" (headless behavior, Vue/Solid adapters, optional peer bridges, release/spec hygiene).
- Prior: "yes" to theme-aware gallery cards and real jigsaw `shape: "puzzle"`; don't commit unless asked.

## Open work
1. Push when asked.
2. Decide on `jsdom` major bump for dev-only `parse5` audit finding.
3. Optional: finish remaining `INFERRED`/`OCR GAP` markers in `docs/BUILD-SPEC.md` and `docs/OPEN-QUESTIONS.md` before tagging 1.0.

## Resume
```bash
cd /home/bill/src/frontend/frontend_buildkit
git status --short
npm run check
```
