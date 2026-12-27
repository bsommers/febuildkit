# 02 · Concepts

[← User guide](README.md)

## StyleObject

A flat map of camelCase CSS properties plus `--fk-*` custom properties. Produced by `frameStyles` and every `*Styles()` widget helper. Compatible with React `style`, Vue `:style`, Solid `style`, and Emotion.

```ts
import type { StyleObject } from "@bsommers/framekit";
```

`toCssText(style)` serializes for plain CSS / SSR attributes (HTML-escape first).

## Layers

| Layer | Question it answers |
| --- | --- |
| **Core** | What does this surface look like? |
| **Widgets** | What StyleObject does this control need? |
| **Headless** | What ARIA/handlers does this control need? |
| **Adapter** | How do I bind that to React/Vue/…? |
| **Peer** | How do charts/grids share tokens? |

You can stop at any layer: many apps only need `frameStyles` + a few widgets.

## Frame options

Common knobs on `frameStyles` / Frame / many widgets:

| Option | Role |
| --- | --- |
| `shape` | Geometry (rounded, pill, ticket, puzzle, …) — 17 |
| `variant` | Fill treatment (solid, outline, glass, …) — 15 |
| `elevation` | Depth shadow — 9 |
| `tone` | Color slot name or custom `FrameColors` |
| `padding` / `radius` / `cut` / `borderWidth` | Lengths (validated) |
| `interactive` | Adds hover/focus class hooks with `styles.css` |
| `edges` | Puzzle tabs/blanks when `shape: "puzzle"` |

## Themes

A `FramekitTheme` carries canvas/panel colors, fonts, tone palette, optional defaults. Samples: `themes.gis` plus HUD examples (`grid`, `neon`, `terminal`) and five more (`harbor`, `ember`, `glacier`, `meadow`, `volt`). Use `themes.<name>`, `getTheme(name)`, or `themeNames`. Apply via `ThemeRoot` / `FramekitProvider` or `themeCssVars` in CSS hosts. Pages / playground / vanilla share the same ids via the HUD-style selector (`framekit-site-skin`).

## Widget catalog

`widgetCatalog` lists public widget names (39). React components under `@bsommers/framekit/react` share those names. StyleObject factories live under `@bsommers/framekit/widgets` (e.g. `buttonStyles`).

## Headless vs components

- **Headless** (`getDialogProps`) — bring your own DOM.  
- **Components** (`<Dialog>`) — React convenience on top of headless + styles.  
- **Ark** — optional upgrade when you need focus trap / full machines.

## Peers

Charts and heavy grids are **not** framekit. Share look via `@bsommers/framekit/peers` → lumagrid, and style TanStack cells with widget StyleObjects.
