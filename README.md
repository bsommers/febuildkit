# framekit

[![CI](https://github.com/bsommers/febuildkit/actions/workflows/ci.yml/badge.svg)](https://github.com/bsommers/febuildkit/actions)
[![Pages](https://img.shields.io/badge/GitHub%20Pages-live-00e5ff?logo=github)](https://bsommers.github.io/febuildkit/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<p align="center">
  <img src="docs/assets/logo.svg" alt="framekit" width="720" />
</p>

**framekit** (`febuildkit` on GitHub) is a layered **UI surface and widget kit** for front-end apps. One StyleObject engine drives shapes, variants, elevations and tones; thin adapters bind React, Vue, Solid and Chakra; headless prop bags cover dialogs and tabs; optional peers (charts, grids) stay out of core.

It follows [Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) for dialogs, motion and color, and is designed so lower layers (framework, look bridge, viz) can be swapped without rewriting product widgets.

**Docs site:** [bsommers.github.io/febuildkit](https://bsommers.github.io/febuildkit/) · [Examples gallery](https://bsommers.github.io/febuildkit/examples-gallery.html) · [Live playground](https://bsommers.github.io/febuildkit/gallery/)

---

## Examples gallery

Sample surface and widget renders (also on the [Pages gallery](https://bsommers.github.io/febuildkit/examples-gallery.html)):

| Pill · solid | Ticket · glass | Hex · gradient | Brutal card |
| :---: | :---: | :---: | :---: |
| ![Pill solid](docs/assets/gallery/pill-solid.svg) | ![Ticket glass](docs/assets/gallery/ticket-glass.svg) | ![Hex gradient](docs/assets/gallery/hex-gradient.svg) | ![Brutal](docs/assets/gallery/brutal-card.svg) |

| Dialog | Metric card | Chips | Puzzle |
| :---: | :---: | :---: | :---: |
| ![Dialog](docs/assets/gallery/dialog-overlay.svg) | ![Metric](docs/assets/gallery/metric-dash.svg) | ![Chips](docs/assets/gallery/chip-row.svg) | ![Puzzle](docs/assets/gallery/puzzle-mask.svg) |

Architecture & adopt flows:

<p align="center">
  <img src="docs/assets/examples/architecture-overview.svg" alt="framekit layered architecture" width="720" />
</p>

| Adopt in an existing app | Scaffold with create-app |
| :---: | :---: |
| ![Adopt](docs/assets/examples/adopt-workflow.svg) | ![create-app](docs/assets/examples/create-app-flow.svg) |

Interactive Vite playground (checked into `docs/gallery/`): [docs/gallery/index.html](docs/gallery/index.html).

Pages hub, examples gallery, playground, and vanilla share a HUD-style **theme selector** (`themes.grid` … `themes.volt`, nine samples) persisted as `framekit-site-skin`.

---

## Quick start

```bash
git clone https://github.com/bsommers/febuildkit.git
cd febuildkit
nvm use            # .nvmrc = 24
npm ci
npm run check      # typecheck + tests + build
```

Use in an app (after `npm run build`, or install from git / npm when published):

```ts
import { frameStyles, toCssText } from "@bsommers/framekit";
import { Button, Card, ThemeRoot, themes } from "@bsommers/framekit/react";
import "@bsommers/framekit/styles.css";

const css = toCssText(frameStyles({ shape: "pill", variant: "solid", tone: "primary" }));
```

Scaffold a new Vite app:

```bash
bash scripts/create-app.sh ../my-app --template react-ts --theme gis --framekit link
```

Local playground: `cd examples/playground && npm install && npm run dev` → http://127.0.0.1:5173

---

## What it does

- **Surfaces** — 17 shapes, 15 variants, 9 elevations, built-in tones, CSS-safe `StyleObject` / `toCssText`
- **Widgets** — 39 catalogued components (forms, overlays, dashboard, commerce, ops, …) as StyleObject factories + React bindings
- **Headless** — Zag/Ark-shaped dialog, tabs, combobox prop bags (`@bsommers/framekit/headless`)
- **Adapters** — `@bsommers/framekit/react`, `@bsommers/framekit/vue`, `@bsommers/framekit/solid`, `@bsommers/framekit/chakra`
- **Peers** — theme bridge to [lumagrid](https://github.com/bsommers/lumagrid) via `@bsommers/framekit/peers`
- **Starter** — `create-app.sh` for react-ts / react-js / chakra-ts

---

## Architecture overview

```
┌──────────────────────────────────────────────────────────┐
│  Apps / other repos (product UIs, lumagrid, design systems)│
├──────────────────────────────────────────────────────────┤
│  Domain widgets + optional peers (charts, TanStack Table)  │
├──────────────────────────────────────────────────────────┤
│  Adapters: react · vue · solid · chakra                    │
├──────────────────────────────────────────────────────────┤
│  headless prop bags          │  widgets StyleObject APIs   │
├──────────────────────────────────────────────────────────┤
│  core: tokens, shapes, variants, themes, css safety        │
└──────────────────────────────────────────────────────────┘
```

Details: [docs/architecture.md](docs/architecture.md) · stack decisions: [docs/architecture/STACK.md](docs/architecture/STACK.md).

---

## Project structure

```
febuildkit/
├── src/core/          — StyleObject engine (no framework)
├── src/widgets/       — StyleObject widget factories
├── src/headless/      — dialog / tabs / combobox prop bags
├── src/react/         — React Frame + widgets + hooks
├── src/vue/ · solid/  — thin StyleObject + headless helpers
├── src/chakra/        — Chakra v3 recipe bridge
├── src/peers/         — lumagrid theme bridge
├── starter/           — create-app templates
├── examples/          — playground gallery app
├── scripts/           — create-app.sh, copy-styles, verify helpers
├── tests/             — vitest (jsdom)
└── docs/              — user + engineer documentation
```

---

## Documentation

| Document | Audience |
| --- | --- |
| [Docs hub](docs/README.md) | Everyone — reading order |
| [Getting started](docs/GETTING_STARTED.md) | New clone / first install |
| [User guide](docs/user-guide/README.md) | App developers adopting framekit |
| [Frontend engineer guide](docs/frontend-engineer.md) | Extending core, widgets, adapters |
| [Purpose](docs/purpose.md) | Goals, non-goals, threat model |
| [Architecture](docs/architecture.md) | Layers, data flow, decisions |
| [Running / package surface](docs/running.md) | Exports, peers, Node engines |
| [How-to](docs/how-to.md) | Task recipes (new app, existing app, extend) |
| [Build spec](docs/BUILD-SPEC.md) | Normative rebuild contract |
| [Walkthroughs](docs/examples/README.md) | Vanilla / React / Vue / Solid / Chakra |

---

## Development

```bash
npm run typecheck
npm test
npm run build
npm run check          # all three
npm run test:starter   # scaffold smoke (no install by default)
```

## Project links

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Agent notes](AGENTS.md) · [MIT License](LICENSE)
