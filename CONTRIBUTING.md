# Contributing

Thanks for helping. framekit is being rebuilt from [docs/BUILD-SPEC.md](docs/BUILD-SPEC.md), the contract for names, types, values and tests.

## Workflow

1. Fork and branch from `main`.
2. Read the spec section you touch; follow the build order (§16).
3. Add or update tests (vitest, jsdom) alongside code. Acceptance tests are in spec §15.
4. Run `npm run check` (script contents TBD) before opening a PR.
5. Keep PRs focused; describe behaviour changes and cite the spec section.

## Guidelines

- A new shape, variant, elevation or tone is one data entry in `src/core`.
- Every caller value interpolated into CSS must pass `assertSafeCssValue` / `toLength`; every name lookup uses `hasOwn`.
- Core stays framework-free with no runtime dependencies.
- Only public sample themes (`gis`) and built-in tones belong in the repo. Do not add proprietary brand names, fonts or colours.
- Update docs when APIs change; mark unknowns as TBD.

Security issues: see [SECURITY.md](SECURITY.md). Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
