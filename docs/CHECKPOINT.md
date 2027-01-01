# Checkpoint — febuildkit

**Updated:** 2027-01-01 (`feat/dag-pack` pushed + PR #1 open for review)

## State
- `main` pushed to `origin/main` (see `git log -5`).
- Active feature PR: `feat/dag-pack` (`32275d98948c847869a58e58a47f7384703873fb`) → https://github.com/bsommers/febuildkit/pull/1
- `d2b4eec` (music studio widgets, `framekit/studio`) came from another session.
- Untracked `graphify-out/` (not created by this task; leave it).
- Verified on `feat/dag-pack`: `npm run check` **221/221 tests (20/20 files)**, 0 type errors, full ESM/CJS/DTS/CSS build green.

## Pickup: `feat/dag-pack` (Interactive Merge-DAG Feature Pack)
- **Branch / SHA:** `feat/dag-pack` @ `32275d98948c847869a58e58a47f7384703873fb`
- **PR:** https://github.com/bsommers/febuildkit/pull/1
- **Exports added:**
  - `@bsommers/framekit/dag-core` (framework-free, zero React): open-branch-first filter, 5 deterministic layouts (`layered-lr`, `layered-tb`, `force`, `radial`, `lanes`), `pinnedPositions` + locked `pinnedAnchors` + `computeEdgePath`, `focusNodeCamera`, `computeDependencyPath`, `deriveMergeReadiness`, `createDagCamera` (with `focusNode`), `createLivePoller`, `summarizeWaves`, `dagCssVars`, `Object.hasOwn` + CSS/URL safety helpers.
  - `@bsommers/framekit/dag` (React `"use client"`): `<DagCanvas>` (zoom/pan/pinch/keys incl. `p` pin shortcut, layout selector, draggable nodes + `Reset layout`, board-pinned node lock + Pinned Bookmarks bar with home-in & `Unpin all`, dependency path highlight, merge-readiness pills), `<DagFilterBar>`, `<DagNodeInspector>` (merge readiness, `Pin node` / `Home in` buttons, safe `http(s):` PR links, clickable upstream/downstream jumps), `<WaveProgressGrid>`, `<MergeDagBoard>`.
  - `@bsommers/framekit/dag.css`: theme-compatible `--fkd-*` styles (light & dark).
- **Docs:** `docs/dag-pack.md` (linked from `docs/README.md`).
- **Tests:** `tests/dag-core.test.ts` (20 tests) + `tests/dag-components.test.tsx` (8 tests); total `npm run check` 221/221 pass.
- **Review / merge / pickup commands:**
  ```bash
  git fetch origin && git checkout feat/dag-pack && npm run check
  gh pr view 1 --web
  gh pr merge 1 --squash --delete-branch
  ```

## User decisions (verbatim)
- "IF OK: rename it to @bsommers/framekit, leave Chakra as is" (2026-12-27).
- "clicking on branch nodes in the UI should highlight the dependency path. should indicate if ready to merge, merged, still to merge, etc status" (2027-01-01).
- "nodes should be draggable and also support multiple standard layouts for graphs" (2027-01-01).
- "also add a 'pin' feature to pin a node to the board so it won't move and so we can home in on it as we navigate and come back to it" (2027-01-01).

## Open (nothing blocking)
- Review and merge PR #1 (`feat/dag-pack`).
- Consumer rename PRs merged 2026-12-27 (music-factory #1, repograph-mcp #1); `npm install` and build pass in both checkouts.
- Package is not published to npm.
- Widget colours that ignore tone/theme (BUILD-SPEC §17.1).

## Resume
`git status --short && git log -3 --oneline && npm run check`
