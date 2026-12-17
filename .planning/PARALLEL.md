# Parallel Subagent Execution Plan

## Rules
1. **One owner per file.** Ownership below is exclusive within a wave; nobody edits a file they don't own. Shared files (`package.json`, `src/core/index.ts`, `src/react/index.ts`) are owned by one named agent; others request additions via the wave integrator.
2. Contract = `docs/BUILD-SPEC.md` only; no cross-agent chatter needed. Signatures in §2,§3,§5–10 are frozen at Wave 1.0.
3. Tests are written by an agent other than the module author where possible.
4. Integrator (main agent) runs the wave gate, resolves conflicts, updates STATE.md. Agents do not commit; commits happen at wave gates when the user asks.
5. Concurrency cap: `max_concurrent_agents: 3` (config.json). Waves with 4 agents run in two batches.
6. Use isolated worktrees (best-of-n/worktree) if two agents must touch the same directory.
7. Never read or write `raw/`; never edit `docs/BUILD-SPEC.md`.
8. Model guidance: haiku for mechanical modules/tests, sonnet for adapters (Chakra), integration.

## File ownership by wave
| Wave | Agent | Owns |
| --- | --- | --- |
| 1.0 | integrator | `src/core/types.ts`, scaffold, root config stubs |
| 1.1 | 1A | `src/core/css.ts`, `tests/css.test.ts` |
| 1.1 | 1B | `src/core/tokens.ts`, `tests/tokens.test.ts` |
| 1.1 | 1C | `tsconfig*.json`, `vitest.config.ts`, eslint config |
| 2.1 | 2A | `src/core/shapes.ts`, `tests/shapes.test.ts` |
| 2.1 | 2B | `src/core/variants.ts`, `tests/variants.test.ts` |
| 2.1 | 2C | `src/core/divider.ts`, `tests/divider.test.ts` |
| 2.1 | 2D | `tests/core.test.ts`, `tests/security.test.ts` |
| 2.2 | 2E | `src/core/frame.ts`, `src/core/index.ts` |
| 3 | 3A / 3B | `src/core/themes.ts` / `tests/themes.test.tsx` |
| 4.1 | 4A | `src/react/**`, `src/styles.css`, `tests/react.test.tsx`, `tests/adapters.test.tsx` |
| 4.1 | 4B | `src/chakra/**`, `tests/chakra.test.tsx` |
| 4.1 | 4C | `package.json`, `tsup.config.ts`, `scripts/copy-styles.mjs`, `.nvmrc`, `.github/**` |
| 4.1 | 4D | `docs/api/**`, `docs/guide/**` |
| 5.1 | 5A | `examples/react-ts`, `examples/react-js`, `examples/vanilla` |
| 5.1 | 5B | `examples/chakra` |
| 5.1 | 5C | `examples/playground`, `scripts/publish-pages.sh` |
| 5.1 | 5D | `scripts/create-app.sh`, `tests/create-app.test.ts` |
| 5.2 | 5E | `starter/**`, `scripts/test-starter.sh` |
| 5.2 | 5F | `README.md`, remaining `docs/**` (not `docs/api`, `docs/guide`, BUILD-SPEC, CHECKPOINT, HANDOFF) |
| 8 | 8A / 8B | `src/core/puzzle.ts`+tests / `PuzzlePiece` in react+chakra dirs (sequential after 8A) |

## Dependency graph
P1 -> P2.1 -> P2.2 -> P4 -> P5 -> P6 ; P3 starts alongside P2.2 ; P7 any time (docs only) ; P8 after P6.
Within P4, React/Chakra/packaging/docs are mutually independent.
