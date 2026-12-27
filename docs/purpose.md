# Purpose

[← Docs hub](README.md)

## Problem statement

Front-end teams rebuild framed visuals (cards, chips, tickets, dialogs, dashboard chrome) per framework and per design system. Shapes and shadows diverge, CSS values get string-interpolated unsafely, and behavior (focus, Escape, ARIA) is reinvented or bolted on late. Chart libraries and component libraries each want to own the whole stack, so swapping React for Vue—or Chakra for tokens—means rewriting product UI.

## Solution

**framekit** is a layered UI **surface and widget** kit:

1. A framework-free **StyleObject** engine (shapes, variants, elevations, tones, themes) with CSS safety checks.  
2. **Widget factories** that speak only StyleObject (usable from any host).  
3. **Headless prop bags** for interactive primitives (dialog, tabs, combobox), with an upgrade path to Ark/Zag.  
4. **Thin adapters** for React, Vue, Solid and Chakra.  
5. **Optional peers** for heavy domains (charts via [lumagrid](https://github.com/bsommers/lumagrid), grids via TanStack Table)—never vendored into core.

Other repos and product apps build **on top** of published subpaths; they do not fork `src/`.

## Goals

1. **One source of truth** — each shape, variant, elevation and tone is one entry in `src/core`.  
2. **Framework-agnostic output** — `StyleObject` or `toCssText`; adapters stay thin.  
3. **Static-system compatible** — `--fk-*` custom properties for recipes and plain CSS.  
4. **Safe by default** — every interpolated caller value validated; name lookups use `hasOwn`.  
5. **Accessible themes** — tone contrast checked in tests (≥ 4.5).  
6. **Modern Web Guidance** — dialogs, reduced motion, color-scheme practices documented and verified over time.  
7. **Swappable lower layers** — React/Chakra/viz are peers or adapters, not the kit’s identity.  
8. **ESM + CJS + `.d.ts`** for every public entry.

## Non-goals

| Not in scope | Why |
| --- | --- |
| Runtime CSS-in-JS engine | StyleObject is enough; keep zero core deps |
| Layout primitives (grid/stack) | Apps own layout |
| Full chart / grid engines | Peers (lumagrid, TanStack) |
| Dark-mode state machine in React | Callers supply dark tones / CSS `color-scheme` |
| Replacing Ark/Zag/Radix for all a11y | Headless stubs + optional Ark upgrade |
| Proprietary brand packs | Public sample theme `gis` only |

## Users and stakeholders

| Audience | Interaction | Need |
| --- | --- | --- |
| App frontend engineers | `npm` / git dependency | Drop-in surfaces & widgets in new or existing apps |
| Design-system owners | Tokens + themes | One look API across frameworks |
| Kit maintainers / contributors | This repo | Extend core/widgets without breaking adapters |
| Peer libraries (e.g. lumagrid) | `@bsommers/framekit/peers` theme bridge | Shared tokens without coupling renderers |
| Agents / automation | Docs + BUILD-SPEC | Deterministic extension rules |

## Success criteria

- [x] Core + React + Chakra + widgets + headless ship; `npm run check` green  
- [x] Vue/Solid adapter stubs and package exports  
- [x] Starter `create-app.sh` scaffolds react-ts / react-js / chakra-ts  
- [x] Lumagrid theme bridge without importing lumagrid  
- [ ] Browser-verified MWG checks for dialog / reduced-motion (ongoing)  
- [ ] `@bsommers/framekit/testing` conformance kit (planned)  
- [ ] Published npm consumers beyond git/link  

## Threat model (CSS injection)

Caller-supplied values (`cut`, `padding`, `radius`, tones, theme colours) end up in CSS.

| Threat | Mitigation |
| --- | --- |
| Declaration injection (`;`, `{}`, comments) | `STRUCTURAL` regex in `assertSafeCssValue` |
| Resource / script vectors (`url(`, `expression(`, `@import`) | `RESOURCE` regex |
| Attribute breakout via quotes | `QUOTES` regex on values |
| Prototype pollution on name maps | `hasOwn` on every lookup; unknown → defaults |
| Bad lengths (`NaN`, `Infinity`) | `toLength` throws |

Still allowed: `calc()`, `clamp()`, `color-mix()`.  
**Caller duty:** HTML-escape `toCssText` output before putting it in a `style="…"` attribute.

## Relationship to other systems

```
  Product apps ──► framekit (surfaces + widgets + headless)
       │                    │
       │                    ├──► optional @ark-ui/* (behavior upgrade)
       │                    └──► framekit/peers ──► lumagrid ThemeProvider
       └──► TanStack Table / Virtual (grid peers, styled with framekit)
```

## Trade-offs

- **StyleObject over CSS-in-JS runtime** — portable and safe; no runtime theme engine features.  
- **Headless stubs before full Ark** — ships fast; focus trap incomplete until Ark or native `<dialog>`.  
- **Chakra as bridge, not source of truth** — tokens live in framekit; Chakra apps get a recipe, not ownership of look.  
- **Charts out of core** — keeps the package small; apps that need viz add lumagrid explicitly.

See [architecture.md](architecture.md) and [architecture/STACK.md](architecture/STACK.md).
