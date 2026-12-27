# framekit

## What This Is
**framekit** is a framework-agnostic shape + surface styling engine for front-end cards, chips, badges, tickets, coupons, breadcrumbs, panels, dividers and other framed visuals. It ships a framework-free core, React and Chakra UI v3 adapters, public sample brand themes, a live gallery, and a starter-pack scaffolder.

This repo is a **spec-only greenfield rebuild**. Contract: `docs/BUILD-SPEC.md` (read-only for planning; refine via its own checklist). Repo: `github.com/bsommers/febuildkit` (npm package name remains `framekit`).

## Core Value
One source of truth: every shape, variant, elevation and tone is a single data entry in `src/core`; React, Chakra, types, gallery and tests all derive from it.

## Goals (BUILD-SPEC §0)
1. Single source of truth in `src/core`.
2. Framework-agnostic `StyleObject` output (+ `toCssText`).
3. Static-system compatible via `--fk-*` CSS custom properties.
4. Safe by default: validated CSS inputs; no `Object.prototype` lookups.
5. Accessible themes: WCAG contrast >= 4.5 enforced by tests.
6. ESM + CJS + `.d.ts` for every entry point.

## Non-Goals
No runtime CSS-in-JS engine; no layout primitives; no animation library; no dark-mode logic in the React adapter.

## Constraints
- Zero runtime dependencies; optional peers: react>=18, react-dom>=18, @chakra-ui/react>=3, @emotion/react>=11.
- Node: `.nvmrc` 24; devEngines per BUILD-SPEC §1.
- Only public sample theme (`gis`) and built-in tones. No third-party proprietary brand assets anywhere in repo.
- `raw/` is gitignored source scans; never read into planning artifacts or committed.
- Where spec and prior code differ, commit `a2bad1b` is authoritative (code not present here; see open gaps in REQUIREMENTS.md).

## Key Decisions
| Decision | Rationale | Status |
| --- | --- | --- |
| Package name `@bsommers/framekit` | spec §1 | Fixed |
| `private: true` initially | spec marks publish posture "refine" | [ASSUMPTION] keep private until release gate |
| Puzzle pieces (§14) optional/later | not in current repo | Deferred (Phase 8) |
| Test runner vitest (jsdom), bundler tsup | spec §1, §12 | Fixed |
| Spec gaps (§4, §11, §12-13.1, OCR GAPs) resolved by documented [ASSUMPTION] defaults, tracked as issues | no source pages | Pending |
