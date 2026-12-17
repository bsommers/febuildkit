# framekit

[![CI](https://github.com/bsommers/febuildkit/actions/workflows/ci.yml/badge.svg)](https://github.com/bsommers/febuildkit/actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A framework-agnostic **shape + surface styling engine** for front-end cards, chips, badges, tickets, coupons, breadcrumbs, panels, dividers and other framed visuals. It ships a framework-free core, a React adapter, a Chakra UI v3 adapter, public sample themes and a starter-pack scaffolder.

> **Status: being rebuilt from a specification.** The contract lives in [`docs/BUILD-SPEC.md`](docs/BUILD-SPEC.md). These docs describe the **target** architecture and intended APIs. Code samples are *illustrative until `src/` ships*. Items the spec marks as unknown are listed as **TBD**.

## What it does

- One data entry per shape, variant, elevation and tone in `src/core`; every adapter derives from it.
- Core output is a flat `StyleObject` (React `style`, Emotion, Vue `:style`, Chakra) or a CSS string via `toCssText`.
- Geometry and shadows use CSS custom properties (`--fk-*`), so the same definitions work in static recipes.
- Safe by default: caller values are validated; name lookups never resolve to `Object.prototype` members.
- WCAG-checked (>= 4.5) theme tone pairs. ESM + CJS + `.d.ts`.

## Layout

| Path | Purpose | Entry point |
| --- | --- | --- |
| `src/core/` | Framework-free engine | `framekit` |
| `src/react/` | React bindings | `framekit/react` |
| `src/chakra/` | Chakra UI v3 bindings | `framekit/chakra` |
| `src/styles.css` | Optional hover/focus CSS | `framekit/styles.css` |
| `tests/` | Vitest (jsdom) suites | |
| `examples/` | Planned example apps (stubs) | see [examples/README.md](examples/README.md) |
| `starter/` | Starter-pack templates (planned) | |
| `scripts/` | `copy-styles.mjs`, `create-app.sh`, `test-starter.sh`, `publish-pages.sh` (planned) | |
| `docs/` | User and architecture docs | [docs/README.md](docs/README.md) |

## Getting started

Placeholders until the build exists (see [Getting Started](docs/GETTING_STARTED.md)):

```bash
git clone https://github.com/bsommers/febuildkit.git
cd febuildkit
nvm use            # .nvmrc = 24
npm ci             # install
npm run check      # verify (release gate; script matrix TBD)
```

Intended usage (illustrative):

```ts
import { frameStyles, toCssText } from "framekit";

const style = frameStyles({ shape: "pill", variant: "solid", tone: "neutral" });
```

> The package is currently `private: true` in the spec; publish posture is TBD.

## Documentation

- [Docs hub](docs/README.md)
- [Getting started](docs/GETTING_STARTED.md)
- [Purpose, goals, threat model](docs/purpose.md)
- [Architecture](docs/architecture.md)
- [Package exports and requirements](docs/running.md)
- [How-to recipes](docs/how-to.md)
- [Walkthroughs](docs/examples/README.md) and [example apps](examples/README.md)
- [Build specification](docs/BUILD-SPEC.md)

## Project

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Agent notes](AGENTS.md) · [MIT License](LICENSE)
