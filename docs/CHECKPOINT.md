# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-19 (puzzle label fix committed on top of 73480e7 and pushed; see `git log -1`)

## State
- 83f715a: gallery's first four cards (and puzzle SVGs) follow the selected theme; playground Shapes grid draws `puzzle` with `PuzzlePiece`.
- 73480e7: `ci.yml` runs `npm run site:build` before `npm run check` (the gitignored `docs/assets` output is needed by `tests/pages-links.test.ts`). A working-tree rsync hides that failure; verify from `git ls-files` or `git archive`.
- Puzzle label fix: new core `puzzleContentInsets(edges)` (`src/core/puzzle.ts`, exported from core) gives a content box clear of every blank; `PuzzlePiece` uses it instead of the fixed 33% inset. Playground Shapes cell uses edges `["blank","tab","blank","tab"]` and a 0.75rem label. 3 new tests in `tests/puzzle-path.test.ts`; BUILD-SPEC §14 updated; `docs/gallery` rebuilt.
- Verified 2026-12-18 on om1 from `git ls-files` (CI-equivalent: npm ci, site:build, check): 165/165, typecheck and build pass. Playwright (system Chrome, `docs/` served statically, nine skins): all 10 puzzle labels (Shapes, Puzzle pieces, Puzzle board) inside the outline (`isPointInFill` on the clip path). Script and screenshots: `/datanapps/claude-tmp/fbk-shots/label.cjs`.
- `shape: "puzzle"` itself is still the legacy circle-knob mask.
- Unused: `docs/assets/gallery/{pill-solid,ticket-glass,hex-gradient,brutal-card}.svg` are no longer referenced by `examples-gallery.html` (other references not checked).

## User decisions (verbatim)
- "yes" to: make the first four gallery cards follow the selected theme, and give `shape: "puzzle"` a real jigsaw outline.
- "commit this" (83f715a; push not requested at the time).
- "yes approve the CI fix and fix the label".
- "yes commit and push".

## Open work
1. Done: f3d4ab9 dropped `docs/gallery` (the dir was mid-rebuild when staged) and failed Pages; 479d6ad restores it, pushed 2026-12-19, CI and Pages passed, live `gallery/index.html` returns 200.
2. Legacy `shape: "puzzle"` mask: give it the bezier outline or retire it.
3. Delete the four unused gallery SVGs after checking other references.

## Resume
```bash
cd /home/bill/src/frontend/frontend_buildkit
git status --short
npm run site:build && npm run check
```
