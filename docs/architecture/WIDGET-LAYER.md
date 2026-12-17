# Widget layer architecture

## Layers

```
┌─────────────────────────────────────────────────────────┐
│ Domain packs (commerce, content, ops, finance, …)       │
├─────────────────────────────────────────────────────────┤
│ Adapters: react · vue · solid · chakra · (peers)        │
├─────────────────────────────────────────────────────────┤
│ Headless behavior contracts (Zag/Ark-shaped prop bags)  │
├─────────────────────────────────────────────────────────┤
│ framekit core — StyleObject, shapes, variants, themes   │
└─────────────────────────────────────────────────────────┘
```

1. **Core:** `framekit` — geometry + surface + safe CSS + themes.
2. **Widgets:** `framekit/widgets` StyleObject factories + framework adapters.
3. **Headless:** `framekit/headless` — dialog/tabs/combobox prop bags; upgrade path to `@ark-ui/*`.
4. **Domain packs:** catalogs via optional peers — charts stay in [lumagrid](https://github.com/bsommers/lumagrid), not core.
5. **Peers:** `framekit/peers` — theme bridges (e.g. `framekitThemeToLumagrid`).

See [STACK.md](./STACK.md) for framework/styling choices and [PEERS.md](./PEERS.md) for optional engines.

## Why this shape

Industry kits (Radix/shadcn, Ark, React Aria, Kendo/Syncfusion) and lumagrid all separate **look** from **behavior** from **domain**/engines. framekit owns look; adapters own framework binding; packs/peers own vocabulary and heavy renderers.

## Exports

| Subpath | Contents |
| --- | --- |
| `framekit` | core |
| `framekit/widgets` | StyleObject-only (any framework / vanilla) |
| `framekit/headless` | prop-bag builders |
| `framekit/react` | Frame + widgets + hooks |
| `framekit/vue` | StyleObject + headless helpers for Vue |
| `framekit/solid` | StyleObject + headless helpers for Solid |
| `framekit/chakra` | Chakra bridge |
| `framekit/peers` | lumagrid theme bridge, peer metadata |
| `framekit/styles.css` | interactive hover/focus |

## Roadmap

- Native `<dialog>` / Ark for full MWG dialog checks
- `framekit/testing` conformance (mirrors lumagrid/testing)
- Svelte adapter when demand appears
- DataGrid via TanStack Table + framekit chrome
