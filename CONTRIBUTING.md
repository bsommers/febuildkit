# Contributing

Thanks for helping. framekit is specified by [docs/BUILD-SPEC.md](docs/BUILD-SPEC.md) and documented for adopters in [docs/](docs/README.md).

## Workflow

1. Fork and branch from `main`.
2. Read the spec section you touch; follow the build order in BUILD-SPEC §16.
3. Add or update tests (vitest, jsdom) alongside code. Acceptance tests: BUILD-SPEC §15.
4. Run `npm run check` before opening a PR (`typecheck` + `test` + `build`).
5. Keep PRs focused; describe behaviour changes and cite the spec section.
6. Update docs when public APIs or counts change — see [docs/frontend-engineer.md](docs/frontend-engineer.md).

## Guidelines

- A new shape, variant, elevation or tone is one data entry in `src/core`.
- A new shared control is a StyleObject in `src/widgets` plus an optional React wrapper — [user-guide/05-building-widgets.md](docs/user-guide/05-building-widgets.md).
- Every caller value interpolated into CSS must pass `assertSafeCssValue` / `toLength`; every name lookup uses `hasOwn`.
- Core stays framework-free with no runtime dependencies.
- Only public sample themes (`gis`) and built-in tones belong in this repo. Do not add proprietary brand names, fonts or colours.
- Prefer published `@bsommers/framekit/*` subpaths in examples; never teach deep `src/` imports for apps.

## Docs map

| Audience | Start here |
| --- | --- |
| App developers | [docs/user-guide/](docs/user-guide/README.md) |
| Kit / FE engineers | [docs/frontend-engineer.md](docs/frontend-engineer.md) |
| Architecture | [docs/architecture.md](docs/architecture.md) |

Security issues: [SECURITY.md](SECURITY.md). Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
