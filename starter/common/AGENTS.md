# AGENTS.md — __APP_NAME__

- Run `bash scripts/verify.sh --quick` before declaring work done.
- UI primitives come from `@bsommers/framekit` (`Frame`, `Card`, `Chip`, `Divider`); import `@bsommers/framekit/styles.css` once in `src/main`.
- Tests live under `tests/<tier>/` (smoke, unit, integration, ...); verify auto-discovers them.
