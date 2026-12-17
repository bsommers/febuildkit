# Headless / multi-framework landscape (2026)

## Finding

A complete frontend build kit separates **(1) surface styling**, **(2) interaction/accessibility behavior**, and **(3) domain widgets**. framekit already owns (1). Enterprise kits (Kendo, Syncfusion) and clinical catalogs prove (3) must be pack-based. Cross-framework kits converge on Zag/Ark-style state machines for (2).

## Sources

- https://blog.logrocket.com/headless-ui-alternatives/ — Radix vs React Aria vs Ark vs Base UI
- https://ark-ui.com/ — React/Vue/Solid/Svelte, Zag.js
- https://lucky.graphics/speak-design/directory/headless/ — license/prompt directory
- https://themotiondesign.com/writing/radix-react-aria-base-ui — product tradeoffs
- https://www.syncfusion.com/react-components — 140+ enterprise widgets
- https://www.telerik.com/kendo-react-ui/components/ — grids/charts/scheduler + domain templates
- https://beamline.io/components/ — dashboard/KPI/chart catalog
- https://www.zowork.com/platform/component-library/ — healthcare domain packs

## Recommendation for febuildkit

| Layer | Choice |
| --- | --- |
| Surface | Keep `framekit` StyleObject + themes |
| Behavior | Document Ark/Zag-compatible contracts; ship React compounds first; leave Vue/Solid adapters as thin wrappers later |
| Domains | Ship packs: forms, data, dashboard, commerce, content, ops, finance — CSS/StyleObject first, not full Excel-grid |
| Distribution | Subpath exports (`framekit/widgets`) + playground gallery |
