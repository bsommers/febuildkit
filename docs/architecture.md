# Architecture

Target architecture from [BUILD-SPEC.md](BUILD-SPEC.md). Layers depend strictly downward.

## Context

```mermaid
flowchart LR
  Dev[App developer] --> FK[framekit]
  FK --> React[React >= 18]
  FK --> Chakra[Chakra UI v3 + Emotion]
  FK --> Plain[Plain CSS / Vue / other]
  Starter[create-app.sh] -.scaffolds.-> App[Consumer app]
```

## Layers

```mermaid
flowchart TB
  Core["core: StyleObject engine<br/>types, tokens, shapes, variants, frame, divider, themes, css"]
  React["react adapter<br/>Provider, Frame, Card, Chip, Divider, ThemeRoot"]
  Chakra["chakra adapter<br/>recipe, theme bridge, components"]
  Themes["themes (gis) + built-in tones"]
  Starter["starter packs + examples + gallery"]
  Core --> React --> Starter
  Core --> Chakra --> Starter
  Themes --> Core
  Themes --> React
  Themes --> Chakra
```

| Layer | Path | Entry | Responsibility |
| --- | --- | --- | --- |
| Core | `src/core/` | `framekit` | Pure functions, no React, no `"use client"`. |
| React | `src/react/` | `framekit/react` | Context + components; re-exports all of core. |
| Chakra | `src/chakra/` | `framekit/chakra` | Recipe `fkFrame`, theme bridge, components. Details **TBD** (spec §11). |
| Themes | `src/core/themes.ts` | in core | `FramekitTheme`, `themeCssVars`, `themes = { gis }`. |
| Starter | `starter/`, `scripts/` | n/a | Templates and `create-app.sh`. |

## Core data flow

```mermaid
flowchart LR
  Opts[FrameOptions] --> Strip[stripUndefined + defaults]
  Strip --> Tone[resolveTone]
  Strip --> Lookup["hasOwn lookups:<br/>shape / variant / elevation"]
  Tone --> Merge
  Lookup --> Merge["merge: base → variant → shape → elevation<br/>+ --fk-radius, --fk-focus-ring, padding"]
  Merge --> Safe["assertSafeCssValue / toLength"]
  Safe --> SO[StyleObject]
  SO --> Css[toCssText]
```

Key rules:

- **Shadow stacking:** variants write only `--fk-variant-shadow`, elevations only `--fk-elevation-shadow`; `boxShadow` is always `SHADOW_STACK`, so `brutal + lg` shows both.
- **Shape kinds:** `radius` (works with all variants), `clip` / `mask` (cut border and outer shadow; use fill variants).
- **Counts:** 16 shapes, 15 variants, 9 elevations, 6 divider variants.
- **Tokens (§4):** radius/space scales and the built-in tone list are partly inferred; confirm against the reference commit. **TBD.**

## React adapter

`FramekitProvider` nests (merging `defaults`, `tones`, `theme`) with stable references via `useStable`. `Frame` is polymorphic and `forwardRef`; `Card` and `Chip` are presets; `Divider` renders `role="separator"`; `ThemeRoot` = provider + themed `div`. `styles.css` adds optional hover/focus rules for `.fk-interactive`.

## Chakra adapter

Maps tones to Chakra `colorPalette` tokens (e.g. `--chakra-colors-color-palette-solid`) and registers the `fkFrame` recipe. The theme bridge maps `gis` to a `gisPrimary` palette. Recipe slots, semantic tokens, props and dark mode are **TBD**.

## Build and packaging

tsup produces ESM + CJS + `.d.ts`; `copy-styles.mjs` copies CSS; `"use client";` only at the top of `react.js` and `chakra.js`. Exact config **TBD** (§12–13.1). Optional puzzle pieces (§14) are a proposed extension, not part of v1 scope until decided.

See also [running.md](running.md) and the [docs hub](README.md).
