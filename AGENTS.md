# Agent context

- Read [docs/BUILD-SPEC.md](docs/BUILD-SPEC.md) first; it is the rebuild contract. Docs in `docs/` must not contradict it.
- Docs hub: [docs/README.md](docs/README.md). Adopters: [docs/user-guide/](docs/user-guide/README.md). Kit FE work: [docs/frontend-engineer.md](docs/frontend-engineer.md). Architecture: [docs/architecture.md](docs/architecture.md).
- Ignore `raw/` (source scans); do not read, edit or cite it in docs.
- npm package name is `@bsommers/framekit`; GitHub repo is `bsommers/febuildkit`.
- Only the public sample theme `gis` and built-in tones may appear. Never add proprietary brand names, fonts or colours.
- Mark remaining OPEN-QUESTIONS gaps as TBD; don't invent values that contradict OPEN-QUESTIONS assumptions.
- Safety rules: validate interpolated CSS values; look up names via `hasOwn`.
- No absolute machine paths in docs. Don't commit unless asked.
- Prefer published `@bsommers/framekit/*` exports; keep charts/grids as peers (lumagrid / TanStack).
