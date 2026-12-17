# 07 · Frameworks and peers

[← User guide](README.md) · [STACK](../architecture/STACK.md) · [PEERS](../architecture/PEERS.md)

## Framework support matrix

| Host | Package | Status |
| --- | --- | --- |
| Vanilla / CSS | `framekit` + `toCssText` | Supported |
| React 18+ | `framekit/react` | Supported |
| Chakra UI v3 | `framekit/chakra` | Supported (optional peers) |
| Vue 3 | `framekit/vue` | StyleObject + headless helpers |
| Solid | `framekit/solid` | StyleObject + headless helpers |
| Svelte | use `framekit/widgets` | Later adapter |
| Ark UI | app dependency | Recommended for full a11y |

## React

Primary path. Import components from `framekit/react`, CSS from `framekit/styles.css`. Hooks: `useDialog`, `useTabs`, `useControllableState`.

## Vue / Solid

```ts
import { buttonStyles, toVueStyle, getDialogProps } from "framekit/vue";
import { toSolidStyle } from "framekit/solid";
```

Examples: [vue.md](../examples/vue.md), [solid.md](../examples/solid.md). Prefer `@ark-ui/vue` / `@ark-ui/solid` for production overlays.

## Chakra

Thin bridge — tokens still originate in framekit. Install `@chakra-ui/react` and `@emotion/react`. See [chakra.md](../examples/chakra.md).

## lumagrid (charts)

```ts
import { themes } from "framekit";
import { framekitThemeToLumagrid } from "framekit/peers";

const bridge = framekitThemeToLumagrid(themes.gis);
```

Install `lumagrid` in the **app**. Register chart plugins there. framekit does not ship renderers.

## TanStack Table (grids)

Use TanStack for sorting/virtualization; style headers/cells with `thStyles` / `tdStyles` / `tableStyles` from `framekit/widgets`.

## Building another repo on framekit

1. Depend on published subpaths only.  
2. Keep your domain components in your package.  
3. Share look via `FramekitTheme` / `themeCssVars`.  
4. If you need a bridge helper, propose it under `framekit/peers` (no hard dependency on your package).  
