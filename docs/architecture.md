# Architecture

[← Docs hub](README.md)

System design for engineers who need to modify or integrate framekit safely. Stack choices: [architecture/STACK.md](architecture/STACK.md). Widget taxonomy: [architecture/WIDGET-LAYER.md](architecture/WIDGET-LAYER.md).

## System overview

framekit is a **layered library**, not an application. Raw options flow through a pure StyleObject pipeline; adapters bind framework hosts; optional peers attach charts/grids. **Central rule:** each layer imports only from layers below it. Core and widgets have **zero** React/Vue/Solid dependencies.

```
          ┌─────────────────────────────────────────────┐
          │                 framekit                     │
  opts ──►│  core ──► widgets ──► adapters (react/…)    │──► DOM / CSS
          │    │         │                              │
          │    └──► headless ──► adapters               │
          │                                              │
          │  peers (theme bridge) ─ ─ ─ ► lumagrid       │
          └─────────────────────────────────────────────┘
```

```mermaid
flowchart TB
  subgraph adapters["Adapters"]
    R[react]
    V[vue]
    S[solid]
    C[chakra]
  end
  W[widgets StyleObject]
  H[headless prop bags]
  Core[core engine]
  P[peers]
  App[Consumer app]
  LG[lumagrid]

  App --> R & V & S & C
  App --> W
  App --> H
  App --> P
  R --> W & H & Core
  V --> W & H & Core
  S --> W & H & Core
  C --> Core
  W --> Core
  H --> Core
  P --> Core
  P -.-> LG
```

---

## Component map

### Core — `src/core/` → `@bsommers/framekit`

**Responsibility:** Pure StyleObject construction, tokens, themes, CSS safety.  
**Interfaces:** `frameStyles`, `toCssText`, `frameClassName`, `shapes` / `variants` / `elevations` / `tones`, `themes`, `puzzleMask`, divider helpers.  
**Dependencies:** none outside `src/core`.

| File | Purpose |
| --- | --- |
| `types.ts` | `StyleObject`, `FrameColors`, `CssLength` |
| `css.ts` | `assertSafeCssValue`, `toLength`, `hasOwn` |
| `tokens.ts` | radii, space, tones, `createTone` |
| `shapes.ts` | 17 shapes (radius / clip / mask) |
| `variants.ts` | 15 variants + 9 elevations; shadow stack |
| `frame.ts` | `frameStyles` merge pipeline |
| `divider.ts` | divider StyleObjects |
| `themes.ts` | `FramekitTheme`, `themes` (9 samples), `getTheme`, `themeCssVars` |
| `puzzle.ts` | `puzzlePiecePath`, `puzzleMask`, `puzzleContentInsets`, `puzzleBoardEdges` |
| `index.ts` | public exports |

### Widgets — `src/widgets/` → `@bsommers/framekit/widgets`

**Responsibility:** Domain StyleObject factories (`buttonStyles`, `dialogPanelStyles`, …) and `widgetCatalog` (39 names).  
**Dependencies:** `../core` only.

### Headless — `src/headless/` → `@bsommers/framekit/headless`

**Responsibility:** Framework-agnostic prop bags (`getDialogProps`, `getTabsProps`, `getComboboxProps`, `createControllableState`).  
**Dependencies:** none (no React).  
**Upgrade path:** [@ark-ui](https://ark-ui.com) in the consuming app — see [HEADLESS.md](architecture/HEADLESS.md).

### React — `src/react/` → `@bsommers/framekit/react`

**Responsibility:** `FramekitProvider`, `Frame` / `Card` / `Chip` / `Divider` / `PuzzlePiece`, widget components, `useDialog` / `useTabs`. Re-exports core.  
**Dependencies:** `react`, core, widgets, headless. Banner: `"use client"`.

### Vue / Solid — `src/vue/`, `src/solid/`

**Responsibility:** Re-export widgets + headless + `toVueStyle` / `toSolidStyle`. No Vue/Solid imports in the package (keeps peers optional).

### Chakra — `src/chakra/` → `@bsommers/framekit/chakra`

**Responsibility:** `fkFrame` recipe, theme bridge, thin components. Optional peers `@chakra-ui/react`, `@emotion/react`.

### Peers — `src/peers/` → `@bsommers/framekit/peers`

**Responsibility:** `framekitThemeToLumagrid(theme)` — map tokens into a lumagrid-shaped bag without depending on lumagrid. See [PEERS.md](architecture/PEERS.md).

### Starter / scripts

`starter/*` templates + `scripts/create-app.sh` scaffold consumer apps that depend on framekit via `link` | `git` | `vendor`.

---

## Data flow

### StyleObject pipeline

```
FrameOptions
    │
    ├─► stripUndefined + defaults
    ├─► resolveTone (hasOwn → tones / theme / createTone)
    ├─► shape / variant / elevation lookups (hasOwn)
    └─► merge: base → variant → shape → elevation
              + --fk-radius, --fk-focus-ring, padding
              + puzzleMask when shape === "puzzle"
    │
    ▼
assertSafeCssValue / toLength on interpolated values
    │
    ▼
StyleObject ──► toCssText │ React style │ Vue :style │ Chakra recipe
```

```mermaid
sequenceDiagram
  participant App
  participant Frame as frameStyles
  participant Safe as css.ts
  participant Adapter as react/vue/…
  App->>Frame: FrameOptions
  Frame->>Safe: assertSafeCssValue / toLength
  Frame-->>App: StyleObject
  App->>Adapter: style={…} or toCssText
  Adapter-->>App: DOM
```

### Headless dialog (React)

1. `useDialog` holds controlled/uncontrolled `open`.  
2. `getDialogProps` builds `trigger` / `backdrop` / `content` / `title` / `closeButton` bags (ARIA + Escape).  
3. Widget applies StyleObjects (`dialogPanelStyles`) on the same nodes.  
4. Focus trap: prefer native `<dialog showModal()>` or `@ark-ui/react` — stubs document the gap.

### Shadow stacking

Variants write only `--fk-variant-shadow`; elevations only `--fk-elevation-shadow`. `boxShadow` is always the stack expression so `brutal + lg` shows both.

---

## Key design decisions

### StyleObject as the look contract

**Context:** Multi-framework + static CSS recipes.  
**Decision:** Flat camelCase StyleObject + `toCssText`, not a CSS-in-JS runtime.  
**Consequences:** Portable; no automatic pseudos (use `styles.css` / host CSS).

### Headless stubs + optional Ark

**Context:** Multi-framework a11y without shipping Zag as a hard dep.  
**Decision:** Minimal prop bags in-repo; Ark is an optional app dependency.  
**Consequences:** Escape/ARIA ship now; focus trap incomplete until upgraded.

### Charts / grids as peers

**Context:** Enterprise catalogs put value in heavy engines.  
**Decision:** Do not vendor D3/Recharts/Syncfusion; bridge themes to lumagrid; style TanStack with framekit.  
**Consequences:** Apps opt in; core stays small.

### Chakra as bridge

**Context:** Some apps already on Chakra v3.  
**Decision:** Tokens remain in framekit; Chakra gets recipes/theme mapping.  
**Consequences:** No second look source of truth.

---

## Security boundaries

| Boundary | Rule |
| --- | --- |
| Core CSS values | Must pass `assertSafeCssValue` / `toLength` |
| Name maps | `hasOwn` only; never `obj[name]` on prototypes |
| `toCssText` in HTML attributes | Caller HTML-escapes |
| Published surface | Prefer `@bsommers/framekit/*` subpaths; no deep `src/` imports from consumers |

---

## Known limitations

- Headless dialog: no focus trap / restore (see comments in `dialog.ts`).  
- Tabs: limited arrow-key roving; panels optional at call site.  
- Combobox: expanded/activedescendant stub.  
- Puzzle: mask CSS verified in unit tests; layout reserve of `k` is consumer-owned; browser visual QA incomplete.  
- Vue/Solid: helpers only — no official SFCs/components package yet.  
- MWG browser evidence for dialog/motion: ongoing, not a CI gate yet.

---

## Related deep-dives

| Doc | Topic |
| --- | --- |
| [STACK.md](architecture/STACK.md) | Frameworks, styling, lumagrid lessons, MWG |
| [WIDGET-LAYER.md](architecture/WIDGET-LAYER.md) | Look / behavior / domain split |
| [HEADLESS.md](architecture/HEADLESS.md) | Prop bags + Ark swap |
| [PEERS.md](architecture/PEERS.md) | lumagrid, TanStack, Ark |
| [BUILD-SPEC.md](BUILD-SPEC.md) | Normative values and acceptance tests |
