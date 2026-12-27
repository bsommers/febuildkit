# Open questions / clarifications

> Written for later human review. Agents applied the **Assumed** column so work could continue without blocking. Change any assumption and re-run affected tests.

| ID | Topic | Question | Assumed (applied) | Impact if wrong |
| --- | --- | --- | --- | --- |
| Q1 | §4 radii scale | Full Tailwind-like scale vs minimal? | **A:** `none=0`, `sm=4px`, `md=8px`, `lg=12px`, `xl=16px`, `2xl=24px`, `full=9999px` | Card/`lg` and default/`md` already match acceptance |
| Q2 | §4 space scale | Full scale? | `0=0`, `xs=4px`, `sm=8px`, `md=16px`, `lg=24px`, `xl=32px`, `2xl=48px` | Padding defaults/`lg` match acceptance |
| Q3 | Built-in tones | Which names + hex? | `neutral`, `primary`, `success`, `warning`, `danger`, `info` — slate/sky-ish; neutral solid `#334155`, border `#cbd5e1` | Unknown-tone fallback tests |
| Q4 | `createTone` API | Signature? | `createTone(solid, overrides?: Partial<FrameColors>) → FrameColors` filling contrast/fg/subtle/muted/border/accent/surface/ink with safe defaults derived from solid | Custom palette tests |
| Q5 | §11 Chakra recipe | Full slot API? | Single `fkFrame` recipe; color palette via Chakra semantic tokens; Card/Chip as thin wrappers; Divider `css` layering | Chakra adapter tests may need retune |
| Q6 | §12–13.1 scripts | Exact `package.json` scripts? | `build`, `test`, `check` (= typecheck+test+build), `test:starter` stub until starter lands | CI / README |
| Q7 | package `private` | Publish posture? | `private: false` + `publishConfig.access=public` (public GitHub repo) | npm publish later |
| Q8 | neumorphic shadow | OCR truncated | Dual: `8px 8px 16px mix(ink,12), -8px -8px 16px mix(surface,80)` on `--fk-variant-shadow` | Visual only |
| Q9 | gradientBorder | OCR truncated | `linear-gradient(surface,surface) padding-box, linear-gradient(135deg,solid,accent) border-box`; `backgroundClip: padding-box, border-box`; `border: bw(2px) solid transparent` | Visual only |
| Q10 | chamfer polygon | Confirm 8 points | `polygon(C 0, calc(100% - C) 0, 100% C, 100% calc(100% - C), calc(100% - C) 100%, C 100%, 0 calc(100% - C), 0 C)` | Clip shape |
| Q11 | UNITLESS set | Full list? | React-dom unitless props + `aspectRatio`, `lineHeight`, `zIndex`, `opacity`, `flex`, `fontWeight`, `order`, `tabSize`, `zoom` | `toCssText` units |
| Q12 | create-app flags | Full CLI? | `--template`, `--theme default\|gis`, `--name`, `--title`, `--framekit vendor\|git\|link`, `--remote`, `--git`, `--no-install`, `--dry-run`, `--help` | Starter tests |
| Q13 | elevated shadow alpha | `0.12`? | Superseded: theme-aware `sh(0.14)` (BUILD-SPEC §6.3) | Visual |
| Q14 | inset mix | `mix(ink,10)`? | Yes | Visual |
| Q15 | gradient stops | solid→accent? | `linear-gradient(135deg, solid, accent)` | Visual |
| Q16 | Chip whiteSpace | nowrap? | Yes | Layout |
| Q17 | brutal hover elevation | Truncated CSS | `2px 2px 0 0 currentColor` with transform `-2px,-2px` | styles.css |
| Q18 | focus ring default | `#4f46e5` in CSS? | Keep as CSS fallback only; runtime uses `colors.solid` | A11y color |
| Q19 | License contact | SECURITY email? | GitHub private vulnerability reporting only (no email) | Ops |
| Q20 | CI badge | Workflow missing | Add minimal `ci.yml` (node 24, npm ci, npm run check) | README badge |
| Q21 | Local folder name | `frontend_buildkit` vs `febuildkit`? | Leave local path; GitHub is `febuildkit` | Cosmetic |
| Q22 | npm name | Stay `framekit`? | **Decided 2026-12-27:** `@bsommers/framekit` (the unscoped name on npm belongs to an unrelated project). Product name, `[framekit]` log prefix and `--framekit` flag unchanged | Imports |
| Q23 | Puzzle §14 | Ship in v1? | **Yes** — shipped; layout reserve of `k` left to consumer | Scope |
| Q24 | Dark mode tones | Built-in dark palette? | No — caller supplies (non-goal) | — |
| Q25 | `verify.sh` flags | Meaning of `--only` / `--match` / `--failed` (named by the source, never defined)? | `--only` narrows selected tiers; `--match` filters test names; `--failed` reruns last failures | Starter CI usage |

## How to revise

1. Edit the **Assumed** cell (or add a Decision note below).
2. Tell an agent: “apply OPEN-QUESTIONS Qn change …” or patch `src/core/tokens.ts` / adapters directly.
3. Re-run `npm run check`.

## Decision log (session)

- 2026-12-16: Autonomous continue — all rows above assumed; implementation proceeds.
- 2026-12-16: **Frameworks besides React** → Vue 3 + Solid next (Ark path); vanilla already; Svelte/WC later. See `docs/architecture/STACK.md`.
- 2026-12-16: **Besides Chakra** → tokens/StyleObject primary; headless+CSS vars default; Park/Panda optional; Chakra remains optional bridge only.
- 2026-12-16: **lumagrid** → viz peer, not inlined; `@bsommers/framekit/peers` theme bridge + conformance lessons (plugin seams, downward imports, optional peers).
