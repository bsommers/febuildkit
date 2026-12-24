# State

- **Project:** framekit (repo `bsommers/febuildkit`)
- **Updated:** 2026-12-23
- **Gate:** `npm run check` green (**172/172 tests** across 17 files, typecheck + build pass)
- **Shipped:** core, puzzle §14 (real jigsaw `puzzleMask`), React (with `useDialog`, `useTabs`, `useCombobox`), Chakra bridge, headless prop bags (focus-trap helper, tabs keyboard roving, combobox keyboard nav), widgets layer (`framekit/widgets`), Vue & Solid binding adapters (`framekit/vue`, `framekit/solid`), peer bridges (`framekit/peers`: lumagrid, TanStack Table, Ark UI descriptors), starter pack, playground+gallery
- **Known audit note:** `npm audit --audit-level=high` reports 2 dev-only highs (`parse5` via `jsdom@26`; fix is breaking `jsdom@31.3.0`).
- **Next:** Push when ready; resolve remaining `OPEN-QUESTIONS.md` / `BUILD-SPEC.md` `INFERRED`/`OCR GAP` markers if publishing 1.0; evaluate `jsdom` bump separately.
