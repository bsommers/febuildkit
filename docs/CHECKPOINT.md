# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-25 (spec gaps filled and committed on top of `da56a76`; not pushed)

## State
- Branch `main`; `da56a76` is pushed and matches `origin/main`. This checkpoint and `.planning/STATE.md` notes about pushing were updated afterwards and are uncommitted. Contents of `da56a76`:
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
- "commit it", then "push it" (both done, 2026-12-24).
- Prior: "yes" to theme-aware gallery cards and real jigsaw `shape: "puzzle"`; don't commit unless asked.

## Spec pass (2026-12-25)
- User: "yes, start on the spec gaps". `docs/BUILD-SPEC.md` rewritten from `src/`/`tests/`; `docs/OPEN-QUESTIONS.md` (Q12, Q13, Q22) and `docs/examples/chakra.md` aligned. No code changed. `npm run check` exit 0, 172/172.

## Open work
1. Push when asked.
2. Decide npm name: `framekit` on npm is an unrelated project (Q22).
3. Decide on the `jsdom` major bump for the dev-only `parse5` audit finding.
4. Spec TBDs: Chakra palette/`useRecipe` integration, `verify.sh` extra flags, specs for widgets/headless/vue/solid/peers.

## Resume
```bash
cd /home/bill/src/frontend/frontend_buildkit
git status --short
npm run check
```
