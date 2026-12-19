# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-16 (after commit ee6469b on main, pushed; Pages deploy from Actions is green and live, CI typecheck/tests alias `framekit/react` to src; theme swatches are opt-in via `swatch` prop, theme picker only)

## State
- Nine themes (gis, grid, neon, terminal, harbor, ember, glacier, meadow, volt); skins CSS/JS generated from `src/core/themes.ts` by `scripts/gen-site-skins.mjs` (part of `npm run site:build`).
- Landed: hasOwn/sanitizer safety, contrast gates, theme-aware elevations, real jigsaw puzzle pieces (`puzzlePiecePath`, `PuzzlePiece`/`PuzzleBoard`), readable code blocks (>=4.5:1 all skins), selector swatches, Pages workflow hardening, katex pinned `^0.18.10` (npm ci resolves), 0 audit vulns.
- Verified: `npm run check` 162/162 locally and on om1; visual check via Playwright (playwright-core in the session scratchpad, system Chrome); Chrome extension was not connected.

## User decisions (verbatim)
- "yes" to: make the first four gallery cards (pill, ticket, hexagon, brutal) follow the selected theme, and give `shape: "puzzle"` a real jigsaw outline.

## Open work (next)
1. `docs/examples-gallery.html`: the first four cards are fixed dark SVGs; make fills/backgrounds use skin CSS vars.
2. `shape: "puzzle"` (legacy mask in `src/core/puzzle.ts` / `shapes.ts`) shows as a plain box in the playground Shapes grid; use the bezier outline (`puzzlePiecePath`) via clip-path or retire the legacy shape, then update BUILD-SPEC §14.
3. Cosmetic: labels near puzzle sockets.
4. Then `npm run site:build`, `npm run check` (prefer om1), commit, push only if asked.

## Dead ends
- Chrome extension not connected; use Playwright instead.
- Style rules: no brand names (removed bilism.org mentions; HANDOFF/CHECKPOINT history aside).

## Resume
```bash
cd /home/bill/src/frontend/frontend_buildkit
git status --short   # CHECKPOINT.md is the only expected change
npm run check
```
