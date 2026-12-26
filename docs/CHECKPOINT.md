# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-26 (working through open items)

## Goal (user, verbatim)
"Keep going on all the work, the mergers and such. Only slap if you need to ask me something. and need my decision."

## State
- `main` = `origin/main` = `26c00e1` (`ci` + `pages` passed). Uncommitted: this file. Untracked `graphify-out/` (not created by this task; leave it).
- No open PRs, issues or other branches: nothing to merge.
- Baseline 2026-12-26: `npm run check` exit 0.

## Plan
1. `jsdom` major bump (dev-only `parse5` audit finding); keep only if check + starter pass.
2. `verify.sh` extra flags (`--only`, `--match`, `--failed`, `--report`, `report.md`, `junit.xml`).
3. BUILD-SPEC contracts for widgets/headless/vue/solid/peers.
4. Commit and push each once green.

## Needs the user
- npm name: `framekit` on npm is unrelated (OPEN-QUESTIONS Q22).
- Chakra real integration (palette vars, `useRecipe`): changes the adapter's runtime dependency on Chakra.

## Resume
`cd /home/bill/src/frontend/frontend_buildkit && git status --short && npm run check`
