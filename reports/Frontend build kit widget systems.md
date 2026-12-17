# Frontend build kit widget systems

## Executive summary

A complete frontend build kit is three layers: **surface styling** (framekit StyleObject/shapes/themes), **headless interaction** (Ark/Zag or Radix/React Aria — do not reinvent a11y), and **domain widget packs** (forms, data, dashboard, commerce, content, ops, finance). Research across Radix, React Aria, Base UI, Ark UI, Syncfusion, Kendo, Beamline, and clinical catalogs shows winners separate look from behavior from domain vocabulary. febuildkit should keep framekit as the surface engine, ship StyleObject + React widgets now, adopt Ark-compatible behavior next, and grow optional heavy peers (grid/chart) later.

## Landscape

| Approach | Frameworks | Best for |
| --- | --- | --- |
| Radix + shadcn | React | Fast product UI |
| React Aria | React | Strict a11y / i18n |
| Base UI | React | Design-system foundations |
| **Ark UI / Zag** | React, Vue, Solid, Svelte | Multi-framework kits |
| Kendo / Syncfusion | React (+ others) | Enterprise grids/charts/schedulers |

Sources: [LogRocket headless comparison](https://blog.logrocket.com/headless-ui-alternatives/), [Ark UI](https://ark-ui.com/), [Syncfusion catalog](https://www.syncfusion.com/react-components/), [KendoReact](https://www.telerik.com/kendo-react-ui/components/), [Beamline](https://beamline.io/components/), [Zowork healthcare](https://www.zowork.com/platform/component-library/).

## Recommended febuildkit taxonomy (MVP shipped)

Primitives · Forms · Feedback · Navigation · Data/Dashboard · Overlays · Commerce · Content · Ops · Finance — see `framekit/widgets` and `framekit/react`.

## Next

1. Ark/Zag for Dialog/Tabs/Combobox behavior  
2. Optional `@framekit/grid` / chart peers  
3. Vue/Solid wrappers over StyleObject factories  
4. Expand starter templates per domain

See also: [docs/architecture/WIDGET-LAYER.md](../docs/architecture/WIDGET-LAYER.md).
