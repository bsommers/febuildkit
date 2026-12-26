# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-26 (open items finished except two user decisions)

## Goal (user, verbatim)
"Keep going on all the work, the mergers and such. Only slap if you need to ask me something. and need my decision."

## State
- `main` pushed to `origin/main` (see `git log -6`). No open PRs, issues or other branches.
- Untracked `graphify-out/` (not created by this task; leave it).
- Done: jsdom 31 + starter vitest 5 (audit clean); starter `verify.sh` flags; fixed missing `useCombobox` export and missing px units in `toVueStyle`/`toSolidStyle`; BUILD-SPEC §17 for widgets/headless/vue/solid/peers.
- Verified: `npm run check` exit 0 (175 tests); starter templates scaffold, verify and build.

## Needs the user
1. npm name: `framekit` on npm is unrelated (OPEN-QUESTIONS Q22). Suggested `@bsommers/framekit`.
2. Chakra real integration (palette vars, `useRecipe`): makes the adapter depend on Chakra at runtime.

## Possible follow-up
- Widget colours that ignore tone/theme (BUILD-SPEC §17.1).

## Resume
`cd /home/bill/src/frontend/frontend_buildkit && git status --short && npm run check`
