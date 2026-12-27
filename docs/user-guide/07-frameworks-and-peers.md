# 07 · Frameworks and peers

[← User guide](README.md) · [STACK](../architecture/STACK.md) · [PEERS](../architecture/PEERS.md)

## Framework support matrix

| Host | Package | Status |
| --- | --- | --- |
| Vanilla / CSS | `@bsommers/framekit` + `toCssText` | Supported |
| React 18+ | `@bsommers/framekit/react` | Supported |
| Chakra UI v3 | `@bsommers/framekit/chakra` | Supported (optional peers) |
| Vue 3 | `@bsommers/framekit/vue` | StyleObject + headless helpers |
| Solid | `@bsommers/framekit/solid` | StyleObject + headless helpers |
| Svelte | use `@bsommers/framekit/widgets` | Later adapter |
| Ark UI | app dependency | Recommended for full a11y |

## React

Primary path. Import components from `@bsommers/framekit/react`, CSS from `@bsommers/framekit/styles.css`. Hooks: `useDialog`, `useTabs`, `useControllableState`.

## Vue / Solid

```ts
import { buttonStyles, toVueStyle, getDialogProps } from "@bsommers/framekit/vue";
import { toSolidStyle } from "@bsommers/framekit/solid";
```

Examples: [vue.md](../examples/vue.md), [solid.md](../examples/solid.md). Prefer `@ark-ui/vue` / `@ark-ui/solid` for production overlays.

## Chakra

Thin bridge — tokens still originate in framekit. Install `@chakra-ui/react` and `@emotion/react`. See [chakra.md](../examples/chakra.md).

## lumagrid (charts)

```ts
import { themes } from "@bsommers/framekit";
import { framekitThemeToLumagrid } from "@bsommers/framekit/peers";

const bridge = framekitThemeToLumagrid(themes.gis);
```

Install `lumagrid` in the **app**. Register chart plugins there. framekit does not ship renderers.

## TanStack Table (grids)

Use TanStack for sorting/virtualization; style headers/cells with `thStyles` / `tdStyles` / `tableStyles` from `@bsommers/framekit/widgets`.

## Building another repo on framekit

1. Depend on published subpaths only.  
2. Keep your domain components in your package.  
3. Share look via `FramekitTheme` / `themeCssVars`.  
4. If you need a bridge helper, propose it under `@bsommers/framekit/peers` (no hard dependency on your package).  
