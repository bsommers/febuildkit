# State

- **Project:** framekit (repo `bsommers/febuildkit`)
- **Updated:** 2026-12-23
- **Gate:** `npm run check` green (**172/172 tests** across 17 files, typecheck + build pass)
- **Shipped:** core, puzzle §14 (real jigsaw `puzzleMask`), React (with `useDialog`, `useTabs`, `useCombobox`), Chakra bridge, headless prop bags (focus-trap helper, tabs keyboard roving, combobox keyboard nav), widgets layer (`framekit/widgets`), Vue & Solid binding adapters (`framekit/vue`, `framekit/solid`), peer bridges (`framekit/peers`: lumagrid, TanStack Table, Ark UI descriptors), starter pack, playground+gallery
- **Audit:** `npm audit` clean on the root and on scaffolded templates (2026-12-26).
- **Next:** Decide the npm package name (OPEN-QUESTIONS Q22) before publishing; `BUILD-SPEC.md` TBD items remain.
