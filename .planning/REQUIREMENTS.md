# Requirements (scoped from BUILD-SPEC §0–15)

Legend: **v1** = in scope now · **LATER** = optional · `[GAP]` = spec incomplete, needs [ASSUMPTION] default + tracked issue.

## Core engine (`src/core`)
- **CORE-01** (§2) `StyleObject`, `CssLength`, `FrameColors` (9 slots) types. v1
- **CORE-02** (§3) `isSafeCssValue`, `assertSafeCssValue`, `hasOwn`; all name lookups via `hasOwn`. v1
- **CORE-03** (§4) `radii`, `space`, `fromScale`, `toLength`, `createTone`, built-in `tones` (>= `neutral`; fallback solid `#334155`, border `#cbd5e1`). v1 `[GAP]` full token maps/tone list inferred.
- **CORE-04** (§5) 16 shapes (radius/clip/mask), `ticket` mask, `shapeNames`. v1 `[GAP]` chamfer polygon confirm.
- **CORE-05** (§6) 15 variants, 9 elevations, shadow-stack contract, `baseFrameStyle`, hover shadow. v1 `[GAP]` neumorphic, gradientBorder, elevated/inset alpha.
- **CORE-06** (§7) `frameStyles`, `resolveTone` (warn-once), `frameClassName`, `toCssText` (+UNITLESS). v1 `[GAP]` full UNITLESS list.
- **CORE-07** (§8) dividers: `dividerLineStyles`, labelled styles. v1
- **CORE-08** (§9) `FramekitTheme`, `themeCssVars`, `themes={gis}`; WCAG >= 4.5 contrast rules. v1

## React adapter (`framekit/react`, §10)
- **REACT-01** `FramekitProvider`, `useFramekit`, `useStable` stability, `ThemeRoot`, `ConfidentialityBanner`. v1
- **REACT-02** `Frame` (polymorphic, forwardRef), `Card`, `Chip`, `Divider`; re-export all of core. v1
- **REACT-03** `src/styles.css` hover/focus/reduced-motion. v1 `[GAP]` brutal hover string.

## Chakra adapter (`framekit/chakra`, §11) `[GAP]` mostly reconstructed
- **CHK-01** `fkFrame` recipe, theme bridge (gis -> `gisPrimary`), components (Frame/Card/Chip/Divider). v1
- **CHK-02** Acceptance bullets in §11 pass (no raw `{colors.` refs; mask-image; hover rule). v1

## Packaging / tooling (§1, §12–13.1) `[GAP]`
- **PKG-01** package.json exports map, peers optional, `sideEffects`, ESM+CJS+d.ts per entry. v1
- **PKG-02** tsup config, `scripts/copy-styles.mjs`, `"use client"` only on react/chakra bundles. v1
- **PKG-03** `npm run check` (lint+typecheck+test+build), CI workflow. v1

## Gallery, examples, docs
- **DEMO-01** examples: react-ts, react-js, chakra, vanilla, playground (Vite gallery); `scripts/publish-pages.sh`. v1
- **DOC-01** README + `docs/` user + API docs (incl. HTML-escape guidance for `toCssText`). v1

## Starter pack (§13.2)
- **START-01** `scripts/create-app.sh` (flags, exit codes 0/1/2, validation, no overwrite). v1 `[GAP]` full flag list.
- **START-02** `starter/common` + templates react-ts, react-js, chakra-ts; `verify.sh`; `scripts/test-starter.sh`. v1

## Optional
- **PUZ-01** (§14) puzzle-piece mask shape, `edges` option, `puzzleMask`, `PuzzlePiece`; 81 edge combos tested. **OPTIONAL / LATER** (Phase 8).

## Acceptance (§15) — maps to tests
core.test.ts · security.test.ts · react.test.tsx · adapters.test.tsx · chakra.test.tsx · themes.test.tsx · create-app.test.ts · release gate (check, test:starter, `npm audit --audit-level=high`, dist contents, `"use client"` only on react.js/chakra.js).

## Open spec gaps (convert to issues; [ASSUMPTION] defaults used meanwhile)
§4 tokens · §11 Chakra recipe slots/dark mode · §12–13.1 tsup/CI/scripts · OCR GAPs (§6) · create-app full flags · publish posture · puzzle-in-v1 decision (default: no).
