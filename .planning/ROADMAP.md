# Roadmap

Aligned to BUILD-SPEC §16, restructured into parallel waves. Each wave lists agents with **exclusive file ownership** (see PARALLEL.md). A wave starts only after the previous wave's gate passes. Tests are authored alongside the module they cover, by a separate agent from the one writing the module (spec is the shared contract).

## Phase 1 — Core foundations (§16.1) — REQ: CORE-01..03
- **Wave 1.0 (serial, tiny):** types.ts (CORE-01), repo scaffold (package.json stub, tsconfig, vitest config, .gitignore check). Freezes `FrameColors`/`StyleObject`.
- **Wave 1.1 (parallel, 3 agents):**
  - 1A `src/core/css.ts` + `tests/security.css.test.ts` slice? → owns css.ts, tests/css.test.ts
  - 1B `src/core/tokens.ts` → owns tokens.ts, tests/tokens.test.ts
  - 1C toolchain: tsconfig*.json, vitest.config.ts, eslint config → owns config files only
- Gate: `vitest run tests/css tests/tokens` green.

## Phase 2 — Core engine (§16.2) — REQ: CORE-04..07
- **Wave 2.1 (parallel, 4 agents):**
  - 2A `shapes.ts` + `tests/shapes.test.ts`
  - 2B `variants.ts` (variants, elevations, base, SHADOW_STACK) + `tests/variants.test.ts`
  - 2C `divider.ts` + `tests/divider.test.ts` (depends only on tokens + tone types)
  - 2D author `tests/core.test.ts` + `tests/security.test.ts` from §15 (against agreed signatures; red until 2.2)
- **Wave 2.2 (serial):** 2E `frame.ts` (frameStyles, resolveTone, frameClassName, toCssText, frameDefaults) + `core/index.ts`; makes 2D tests green.
- Gate: all core + security tests green.

## Phase 3 — Themes (§16.3) — REQ: CORE-08
- Can start **in parallel with Wave 2.2** once Phase 1 types are frozen (type-only dependency on `TonePalette`/`FrameOptions`; merge after 2.2).
- 3A `themes.ts` (gis theme, `themeCssVars`) · 3B `tests/themes.test.tsx` contrast suite (core-only parts).
- Gate: contrast >= 4.5 for all §9.2 pairs.

## Phase 4 — Adapters + packaging skeleton (§16.4–6) — REQ: REACT-*, CHK-*, PKG-*
React and Chakra are independent after core; packaging config runs alongside.
- **Wave 4.1 (parallel, 4 agents):**
  - 4A React: `src/react/*`, `src/styles.css`, `tests/react.test.tsx`, `tests/adapters.test.tsx` (REACT-01..03)
  - 4B Chakra: `src/chakra/*`, `tests/chakra.test.tsx`, Chakra part of themes tests (CHK-01..02) — `[GAP]` heavy [ASSUMPTION] use
  - 4C Packaging: `package.json`, `tsup.config.ts`, `scripts/copy-styles.mjs`, `.nvmrc`, `.github/workflows/*` (PKG-01..03)
  - 4D Docs draft: `docs/api/*`, `docs/guide/*` from core contracts (DOC-01 part 1)
- **Wave 4.2 (serial):** integrate; run `npm run check`; verify dist contents and `"use client"` rules.
- Gate: React, Chakra, themes tests green; build produces all entry artifacts.

## Phase 5 — Gallery, examples, starter pack (§16.7–8) — REQ: DEMO-01, START-*
- **Wave 5.1 (parallel, 4 agents; all consume built `dist` or source alias):**
  - 5A `examples/react-ts`, `examples/react-js`, `examples/vanilla`
  - 5B `examples/chakra`
  - 5C `examples/playground` + `scripts/publish-pages.sh`
  - 5D `scripts/create-app.sh` + `tests/create-app.test.ts`
- **Wave 5.2 (parallel, 2 agents):**
  - 5E `starter/common/*` + `starter/<template>/*` + `scripts/test-starter.sh`
  - 5F `README.md` + remaining `docs/` (DOC-01 part 2)
- Gate: create-app tests green; `npm run test:starter` passes.

## Phase 6 — Release gate (§15) — serial
Single owner: full `npm run check`, `npm run test:starter`, `npm audit --audit-level=high`, dist inventory, `"use client"` audit, scrub scan (no proprietary brand strings), publish-posture decision.

## Phase 7 — Spec-gap closure (can run in parallel with Phases 4–5 as a docs-only track)
Convert `[GAP]`/`[ASSUMPTION]` markers into tracked issues; update BUILD-SPEC via its own checklist (owned by user/human gate).

## Phase 8 — OPTIONAL: Puzzle pieces (§14) — REQ: PUZ-01
After Phase 6. 8A `src/core/puzzle.ts` + tests (81 combos) ‖ 8B React/Chakra `PuzzlePiece` + board tests (after 8A).

## Parallel summary
| Wave | Agents | Max concurrent |
| --- | --- | --- |
| 1.1 | 1A,1B,1C | 3 |
| 2.1 | 2A,2B,2C,2D | 4 (config cap 3; run 2D second batch) |
| 2.2 + P3 | 2E ‖ 3A,3B | 3 |
| 4.1 | 4A,4B,4C,4D | 4 (cap 3: 4D second batch) |
| 5.1 | 5A–5D | 4 (cap 3) |
| 5.2 | 5E,5F | 2 |
