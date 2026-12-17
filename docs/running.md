# Running: package surface

Intended package contract (spec §1). Not yet built.

## Package

- `name`: `framekit`, `type`: `module`, `sideEffects`: `["**/*.css"]`
- `private`: true in the draft spec; publish posture **TBD**.
- Runtime dependencies: none.

## Exports

Each JS entry has `import` → `.js` / `.d.ts` and `require` → `.cjs` / `.d.cts`.

| Subpath | Source | Notes |
| --- | --- | --- |
| `framekit` | `src/core/index.ts` | no React, no `"use client"` |
| `framekit/react` | `src/react/index.ts` | re-exports all of core too |
| `framekit/chakra` | `src/chakra/index.ts` | Chakra v3 |
| `framekit/styles.css` | `src/styles.css` | optional hover/focus CSS, copied by `scripts/copy-styles.mjs` |
| `framekit/package.json` | | |

## Peer dependencies (all optional)

| Package | Range |
| --- | --- |
| `react` | `>= 18` |
| `react-dom` | `>= 18` |
| `@chakra-ui/react` | `>= 3` |
| `@emotion/react` | `>= 11` |

Only install the peers for the adapter you use; core needs none.

## Node

- `.nvmrc`: `24`
- `devEngines.runtime`: `^22.22.2 || ^24.15.0 || >=26.0.0` (`onFail: warn`)

## Usage

```ts
import { frameStyles } from "framekit";                 // core
import { Frame, Card, Chip, Divider } from "framekit/react";
import "framekit/styles.css";                           // optional
```

Chakra exports are **TBD** (spec §11). See [how-to.md](how-to.md) and [Getting started](GETTING_STARTED.md).
