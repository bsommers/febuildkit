# Framework & styling stack

Decisions for a **UI widget / component kit** that follows [Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance), keeps layers swappable, and lets other repos (including [lumagrid](https://github.com/bsommers/lumagrid)) build on framekit.

## What framekit owns vs peers

| Layer | Owner | Not in core |
| --- | --- | --- |
| Look (shapes, variants, tones, StyleObject) | `@bsommers/framekit` core + `@bsommers/framekit/widgets` | — |
| Behavior (dialog, tabs, combobox a11y) | `@bsommers/framekit/headless` (Zag-shaped prop bags); optional `@ark-ui/*` in apps | Full Zag/Ark reimplementation |
| Framework binding | `@bsommers/framekit/react`, `@bsommers/framekit/vue`, `@bsommers/framekit/solid`, `@bsommers/framekit/chakra` | Framework runtimes |
| Domain packs (commerce, ops, …) | `@bsommers/framekit/widgets` + future packs | Enterprise grids/schedulers |
| Charts / network graphs / heavy grids | **Peers** (lumagrid, TanStack Table, …) | Native chart engines |

Lumagrid stays the **viz peer**: plugin registry, transforms, conformance kit. framekit stays the **surface + widget** peer. Neither swallows the other.

## Frameworks besides React

| Priority | Target | Why |
| --- | --- | --- |
| 1 | **Vanilla / CSS** | Already: `StyleObject` + `toCssText` + headless prop bags. Proves the core has zero framework deps. |
| 2 | **Vue 3** | Ark UI ships Vue; large app share; thin wrappers over widgets + headless. |
| 3 | **Solid** | Ark UI ships Solid; signal model fits StyleObject factories cleanly. |
| Later | **Svelte 5** | Use StyleObject now; Zag machines or Ark when demand is real. |
| Later | **Web Components** | Optional `customElements` shell for design-system hosts; not a second look engine. |
| Out of scope (for now) | Angular, Qwik, Lit-as-primary | High cost / low synergy with Ark path unless a consumer funds it. |

**Rule:** every interactive primitive is specified once in `src/headless/` (or delegated to Ark). Adapters only bind state and DOM. Do not fork behavior per framework.

## Besides Chakra

Chakra is one **optional look bridge**, not the styling source of truth.

| Approach | Role |
| --- | --- |
| **framekit tokens + StyleObject** | Primary look API for all frameworks |
| **Headless + CSS vars** (`@bsommers/framekit/styles.css`, theme CSS vars) | Default path for consumers who do not want a UI library |
| **Park UI / Panda** (Ark + recipes) | Natural multi-framework companion when teams want recipe slots without Chakra |
| **Chakra v3** (`@bsommers/framekit/chakra`) | Keep as thin recipe/theme bridge for Chakra apps |
| Optional later | Mantine / MUI / shadcn-style adapters — only as peer bridges mapping tokens → their theme APIs |

Do **not** add a second full component library as a hard dependency. Prefer: tokens → StyleObject → optional bridge.

## Lessons from lumagrid

Mirror these seams (see lumagrid `docs/ARCHITECTURE.md`):

1. **Strict downward imports** — transforms/theme/core never import React or adapters.
2. **Plugin / adapter contract** — charts plug in via `ChartPlugin`; UI kits should expose the same idea for “renderer” peers (e.g. `ThemeBridge`, `WidgetRenderer` conformance).
3. **Conformance kit** — lumagrid’s `lumagrid/testing` proves plugins; framekit should grow `@bsommers/framekit/testing` checks for dialog inertness, reduced-motion, StyleObject safety.
4. **Optional peers only** — D3/Recharts/Nivo stay out of the main package; same for Chakra/Ark/Vue/Solid.
5. **Separate entry points** — `@bsommers/framekit`, `@bsommers/framekit/widgets`, `@bsommers/framekit/headless`, `@bsommers/framekit/react`, `@bsommers/framekit/vue`, `@bsommers/framekit/solid`, `@bsommers/framekit/chakra`, future `@bsommers/framekit/testing`.
6. **Stability tags** — adopt `@public` / `@experimental` as APIs freeze toward 1.0.
7. **Theme as a layer** — map `FramekitTheme` → consumer themes (including a documented bridge to lumagrid `ThemeDefinition`) so one design system paints UI and charts.

## Modern Web Guidance (non-negotiables)

Apply and browser-verify (see modern-web-guidance skill):

- **`dialog`** — prefer native `<dialog showModal()>` or equivalent inert + focus return; Escape dismisses.
- **`animate-to-from-top-layer` / motion** — honor `prefers-reduced-motion`.
- **`dark-mode` / color** — `color-scheme` + token themes; caller-supplied dark tones (Q24).
- **CLS** — reserve space for skeletons/media; no layout jump on open.

Headless stubs document focus-trap gaps until Ark or native dialog closes them.

## Consumer model

```
┌──────────────────────────────────────────────┐
│ Apps / other repos (lumagrid, product UIs)   │
├──────────────────────────────────────────────┤
│ Domain packs + optional peers (charts/grid)  │
├──────────────────────────────────────────────┤
│ Adapters: react · vue · solid · chakra · …   │
├──────────────────────────────────────────────┤
│ headless prop bags  │  widgets StyleObjects  │
├──────────────────────────────────────────────┤
│ core: tokens, shapes, variants, themes, css  │
└──────────────────────────────────────────────┘
```

Other people building atop this repo should depend on **published subpaths**, not deep imports into `src/`.
