# Widget layer architecture

## Layers

```
┌─────────────────────────────────────────────────────────┐
│ Domain packs (commerce, content, ops, finance, …)       │
├─────────────────────────────────────────────────────────┤
│ React / Chakra / (future Vue·Solid) adapters            │
├─────────────────────────────────────────────────────────┤
│ Headless behavior contracts (Ark/Zag-inspired; TBD)     │
├─────────────────────────────────────────────────────────┤
│ framekit core — StyleObject, shapes, variants, themes   │
└─────────────────────────────────────────────────────────┘
```

1. **Core (done):** `framekit` — geometry + surface + safe CSS + themes.
2. **Widgets (MVP shipping):** `framekit/widgets` StyleObject factories + `framekit/react` components.
3. **Headless behavior (next):** prefer Ark UI / Zag.js for multi-framework interactive primitives (dialog focus, combobox, menu). Do not re-implement accessibility from scratch.
4. **Domain packs:** grow catalogs toward enterprise surfaces (grids/charts/schedulers) via optional peers — not all in core.

## Why this shape

Industry kits (Radix/shadcn, Ark, React Aria, Kendo/Syncfusion) all separate **look** from **behavior** from **domain**. framekit owns look; adapters own framework binding; packs own vocabulary.

## Exports

| Subpath | Contents |
| --- | --- |
| `framekit` | core |
| `framekit/react` | Frame + widgets |
| `framekit/widgets` | StyleObject-only (Vue/Svelte/vanilla friendly) |
| `framekit/chakra` | Chakra bridge |
| `framekit/styles.css` | interactive hover/focus |

## Roadmap after MVP

- Wire Ark/Zag for Dialog/Tabs/Select behavior
- DataGrid + Chart adapters as optional packages
- Vue/Solid thin wrappers over `framekit/widgets`
