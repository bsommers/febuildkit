# framekit / febuildkit inventory: widgets, headless, adapters, themes, peers, non-goals

Scope: local read of `/home/bill/src/frontend/frontend_buildkit` (repo `bsommers/febuildkit`, npm `framekit` 0.1.0). Sources are local files, cited as `[path](file path)`. Most of the code facts were read directly. Test pass counts come from the repo's own docs and were not re-run. No web search was done.

Repo root: `/home/bill/src/frontend/frontend_buildkit`. I use these shorthands below: **W** = `src/widgets/styles.ts` (546 lines), **RW** = `src/react/widgets.tsx`, **H** = `src/headless/*`.

---

## Key Question 1: Exact `widgetCatalog`, and which entries have real StyleObject factories vs stubs

### Takeaway
`widgetCatalog` has 39 names. About 29 have a dedicated StyleObject factory in `W`. About 10 are compositions, with no factory of their own, built in React only: `TagList`, `Pagination`, `Banner`, `CartLine`, `ArticleCard`, `HealthPill`, `TrendBadge`, `Price`, plus `Popover` and `Dialog`, which have a panel factory but only light behavior. No catalog entry is an empty stub. The caveat is quality. Several React widgets hard-code colors (`#fff`, `#766D66`) that bypass the theme, and the "domain" widgets (commerce, content, ops) are thin.

### Cited Findings
- `widgetCatalog` is a `const` tuple of 39 names, in this order: Button, IconButton, Badge, Avatar, Progress, Skeleton, Spinner, Alert, TextField, TextArea, Select, Switch, FormField, Kbd, MetricCard, DataTable, Tabs, Dialog, Drawer, Popover, Breadcrumbs, EmptyState, Timeline, StatusDot, ProductCard, Price, Money, SparkBar, Callout, CodeBlock, LogLine, Stepper, TagList, Pagination, Banner, CartLine, ArticleCard, HealthPill, TrendBadge. — [src/widgets/index.ts](/home/bill/src/frontend/frontend_buildkit/src/widgets/index.ts)
- The only test of the catalog is `widgetCatalog.length >= 35` plus `toContain` checks for IconButton, Drawer and Switch. Four "gap widgets" are checked for basic style props. — [tests/widgets.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/widgets.test.ts)
- Factories exported from `W` (each returns a `StyleObject`, built on `frameStyles` via a local `base()` helper):
  - `buttonStyles` (sm/md/lg), `iconButtonStyles`, `badgeStyles`, `avatarStyles`, `kbdStyles`, `spinnerStyles`
  - `progressTrackStyles`, `progressFillStyles`, `skeletonStyles`, `alertStyles`
  - `formFieldStyles`, `inputStyles`, `labelStyles`, `hintStyles`, `errorStyles`, `textAreaStyles`, `selectStyles`
  - `switchTrackStyles`, `switchThumbStyles`
  - `metricCardStyles`, `tableStyles`, `thStyles`, `tdStyles`
  - `tabsListStyles`, `tabStyles(active)`, `dialogPanelStyles`, `drawerPanelStyles(side)`, `popoverPanelStyles`
  - `breadcrumbStyles`, `emptyStateStyles`, `timelineItemStyles`, `statusDotStyles`
  - `productCardStyles`, `moneyStyles`, `sparkBarStyles(pct, tone)`, `calloutStyles`, `codeBlockStyles`, `logLineStyles`, `stepperStyles`, `stepStyles(state)`
  — [src/widgets/styles.ts](/home/bill/src/frontend/frontend_buildkit/src/widgets/styles.ts) (export list by grep)
- Catalog-to-factory mapping:

| Catalog name | Factory | Notes |
| --- | --- | --- |
| Button, IconButton, Badge, Avatar, Kbd, Spinner, Skeleton, Alert, Callout | same-named `*Styles` | real |
| Progress | `progressTrackStyles` + `progressFillStyles` | real, 2 parts |
| TextField / TextArea / Select | `inputStyles` / `textAreaStyles` / `selectStyles` | real |
| FormField | `formFieldStyles` + `labelStyles` + `hintStyles` + `errorStyles` | real, 4 parts |
| Switch | `switchTrackStyles` + `switchThumbStyles` | real |
| MetricCard | `metricCardStyles` | real |
| DataTable | `tableStyles` + `thStyles` + `tdStyles` | chrome only; no sorting or selection |
| Tabs | `tabsListStyles` + `tabStyles` | real |
| Dialog / Drawer / Popover | `dialogPanelStyles` / `drawerPanelStyles` / `popoverPanelStyles` | factories real; behavior thin (see KQ2) |
| Breadcrumbs, EmptyState, Timeline, StatusDot, Stepper | `breadcrumbStyles`, `emptyStateStyles`, `timelineItemStyles`, `statusDotStyles`, `stepperStyles` + `stepStyles` | real |
| ProductCard, Money, SparkBar, CodeBlock, LogLine | same-named `*Styles` | real |
| Price | none; React `Price` just renders `Money` | alias |
| TagList | none; React renders `Badge variant="subtle"` in a flex div | composition |
| Pagination | none; React renders two `Button`s plus text | composition, no page-number list |
| Banner | none; React reuses `alertStyles({kind:"info",variant:"solid"})` and hard-codes `color:"#fff"` | composition, theme bypass |
| CartLine | none; `Frame` plus `moneyStyles()`, hard-coded `#766D66` | composition, theme bypass |
| ArticleCard | none; reuses `productCardStyles()`, hard-coded `#766D66` | composition, theme bypass |
| HealthPill | none; `Chip` plus `StatusDot` | composition |
| TrendBadge | none; `Badge` with success/danger tone | composition |

  — [RW](/home/bill/src/frontend/frontend_buildkit/src/react/widgets.tsx) (lines ~570–810: StatusDot, HealthPill, ProductCard, Money, Price, TrendBadge, TagList, Pagination, Banner, CartLine, ArticleCard)
- Framework-agnostic widget entry is `framekit/widgets`, which re-exports the factories and `widgetCatalog`. It is "StyleObject-only (any framework / vanilla)". — [docs/architecture/WIDGET-LAYER.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/WIDGET-LAYER.md)
- React is the only adapter with actual widget components: ~38 exports plus `WidgetKitchenSink`. There are none for Vue, Solid or Chakra. — [RW](/home/bill/src/frontend/frontend_buildkit/src/react/widgets.tsx), [src/vue/index.ts](/home/bill/src/frontend/frontend_buildkit/src/vue/index.ts), [src/solid/index.ts](/home/bill/src/frontend/frontend_buildkit/src/solid/index.ts)
- The catalog taxonomy named in the prior report is "Primitives · Forms · Feedback · Navigation · Data/Dashboard · Overlays · Commerce · Content · Ops · Finance". The code has no taxonomy field. The catalog is a flat array. — [reports/Frontend build kit widget systems.md](/home/bill/src/frontend/frontend_buildkit/reports/Frontend%20build%20kit%20widget%20systems.md)

### Inferences
- Production-ready (style layer): the primitives, forms, feedback and overlay-panel factories. They are generic, token-driven and safe by construction because they go through `frameStyles`.
- Thin, not stub: Pagination, TagList, Banner, CartLine, ArticleCard, Price and HealthPill. They have no factory and no headless contract. Any recommendation to promote them to first-class widgets should add `*Styles` factories, so Vue/Solid/vanilla can reuse them. Those hosts currently cannot get these widgets at all except by re-composing by hand.
- The hard-coded colors (`#fff`, `#766D66`) break theme switching. The nine themes include dark ones, and the Banner and CartLine colors will not follow them. This is a real defect relative to the "one token set" claim.
- Missing categories compared with the research notes' catalogs (all absent from `widgetCatalog`): Checkbox, Radio, Slider, Menu/Dropdown, Tooltip, Toast, Accordion, Combobox/Listbox (headless only), DatePicker/Calendar, FileUpload, Tree, Carousel and Pin/Number input. Zag lists these. — [research_notes/…/01-headless-libraries.md](/home/bill/src/frontend/frontend_buildkit/research_notes/Frontend%20build%20kit%20widget%20systems/01-headless-libraries.md)

### Gaps
- No per-widget test of anything beyond four spot checks, so "production-ready" is a judgment from reading code, not from test evidence. Per-widget a11y or visual tests do not exist.
- I did not read the `docs/examples/widgets.md` or playground gallery to see whether any widget is documented as unfinished.

---

## Key Question 2: Headless coverage today vs gaps

### Takeaway
Headless covers exactly three machines: dialog, tabs and combobox, plus a `createControllableState` helper. They are minimal ARIA prop bags. Dialog has no focus trap, focus restore or inertness. Tabs has no arrow-key roving. Combobox keyboard handling is a stub (Escape only). Combobox has no React widget. Everything else interactive (Popover, Drawer behavior, Switch, Select, Pagination) has no headless contract.

### Cited Findings
- `src/headless/index.ts` exports types, `controllable`, `dialog`, `tabs` and `combobox`. Nothing else. — [src/headless/index.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/index.ts)
- `getDialogProps` returns bags for trigger, backdrop, content, title and closeButton. The content bag has `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`, `tabIndex=-1`, and `onKeyDown` that handles Escape only. `OpenChangeDetails.reason` is escape/trigger/close-button/backdrop/programmatic. The doc comment states focus trap and restore are "not implemented here". — [src/headless/dialog.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/dialog.ts), [types.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/types.ts)
- `getTabsProps` gives roles, `aria-selected`, `aria-controls`, roving `tabIndex` values (0 and -1), `data-state` and disabled handling. It has no ArrowLeft/Right/Home/End handlers, so the roving tabindex is half-implemented: the unselected tabs get `tabIndex=-1` but nothing moves focus between them by keyboard. — [src/headless/tabs.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/tabs.ts); `docs/architecture/HEADLESS.md` states "Tabs has no arrow-key roving".
- `getComboboxProps` gives input, listbox and `getOption` bags with `aria-expanded`, `aria-activedescendant` and `data-highlighted`. The `onKeyDown` handles Escape only, with `// TODO: ArrowUp/ArrowDown/Enter highlight management`. There is no filtering, collection or selection state. — [src/headless/combobox.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/combobox.ts)
- `createControllableState` is a framework-free controlled/uncontrolled helper. React's `useControllableState` re-implements it with `useState`. — [controllable.ts](/home/bill/src/frontend/frontend_buildkit/src/headless/controllable.ts), [src/react/useHeadless.ts](/home/bill/src/frontend/frontend_buildkit/src/react/useHeadless.ts)
- React hooks exist only for `useDialog`, `useTabs` and `useControllableState`. There is no `useCombobox`. — [useHeadless.ts](/home/bill/src/frontend/frontend_buildkit/src/react/useHeadless.ts)
- Which React widgets use headless: `Dialog` (via `useDialog`), `Drawer` (via `useDialog`) and `Tabs` (via `useTabs`). — [RW](/home/bill/src/frontend/frontend_buildkit/src/react/widgets.tsx)
- Specific behavior problems in React widgets:
  - `Dialog` renders a native `<dialog open={open}>`. The `open` attribute does not give modal behavior, since `showModal()` is never called (grep for `showModal|focus(` in `src` returns only a comment). So there is no top layer, no inertness, no focus trap and no `::backdrop`. It also strips `role`, `aria-modal`, `tabIndex` and `id` from the headless bag.
  - `Drawer` is a `position:fixed` div with the headless content bag, but no focus move or trap.
  - `Popover` does not use headless at all: it has its own local open state, no Escape, no outside-click and no positioning engine (the panel is `position:absolute`).
  - `Tabs` has no tabpanels, only the tablist. `getTabPanel` exists but the React `Tabs` does not render panels. — [RW](/home/bill/src/frontend/frontend_buildkit/src/react/widgets.tsx)
- Tests for headless: `tests/headless.test.ts` covers controllable, dialog (aria and Escape), tabs (aria and disabled) and combobox (aria-expanded and activedescendant). There are no keyboard-nav, focus or jsdom interaction tests. — [tests/headless.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/headless.test.ts)
- The documented policy: "every interactive primitive is specified once in `src/headless/` (or delegated to Ark). Adapters only bind state and DOM. Do not fork behavior per framework." Ark is an optional app-side dependency, never a framekit dependency. — [docs/architecture/STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md), [HEADLESS.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/HEADLESS.md)
- Upgrade path documented: replace `Dialog`/`Tabs` bodies with `@ark-ui/react` `Dialog.Root`/`Tabs.Root`, keep `*Styles()` helpers on the parts via `style`, and keep the public widget props unchanged. — [HEADLESS.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/HEADLESS.md)
- STACK.md says the headless prop-bag layer is "Zag-shaped" and the non-goal is a "Full Zag/Ark reimplementation". — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- The prior research notes say Ark/Zag `connect()` returns prop getters with `data-scope`/`data-part`/`data-state`, which is the "portable seam". framekit's bags use `data-state` and `data-highlighted` but have no `data-scope`/`data-part` anatomy, and have no `machine`/`connect` split. — [01-headless-libraries.md](/home/bill/src/frontend/frontend_buildkit/research_notes/Frontend%20build%20kit%20widget%20systems/01-headless-libraries.md)

### Inferences
- Covered but incomplete: dialog (missing focus management, scroll lock, inert), tabs (missing keyboard), combobox (missing nearly everything). Missing entirely and high-value: menu, select/listbox, popover/tooltip (with floating positioning), toast, accordion/collapsible, checkbox/radio/switch/toggle (native elements cover some), slider, pagination, tree and date-picker.
- Within the architecture, the cheapest path for modal correctness is the native `<dialog>.showModal()` route (STACK.md lists this as a Modern Web Guidance requirement). It adds no dependency. For complex widgets (combobox, menu, date picker) the stated direction is Ark/Zag in the consuming app, with framekit supplying only the look.
- A tension to flag: the docs call headless "the single source of truth for behavior" but also say complex behavior is "delegated to Ark". Without a rule for which widgets stay in-house, there is a risk of half-built machines. Per the architecture, anything beyond dialog, tabs or simple toggles should be delegated.

### Gaps
- Not verified at runtime: I did not run the playground or any a11y check, so conformance to WAI-ARIA APG is assessed from reading code only.

---

## Key Question 3: Adapters (react / vue / solid / chakra) completeness

### Takeaway
React is the only adapter with real components. Vue and Solid are tiny style/prop-bag re-export shims (~35 lines each) with no components, no Vue/Solid runtime import and no reactive hooks. Chakra only bridges the core Frame family (recipe, theme config, Frame/Card/Chip/Divider/PuzzlePiece) and has none of the widgets. Svelte and Web Components are not built.

### Cited Findings
- **React** (`src/react/`): `components.tsx` (Frame, Card, Chip, Divider, PuzzlePiece), `context.tsx` (FramekitProvider, ThemeRoot etc. per REACT-01), `widgets.tsx` (the ~38 widget components), `useHeadless.ts` (3 hooks). The index re-exports core, widgets and `widgetCatalog`. — [src/react/index.ts](/home/bill/src/frontend/frontend_buildkit/src/react/index.ts)
- **Vue** (`src/vue/index.ts`): re-exports core pieces (`frameStyles`, `frameClassName`, `toCssText`, `themes`, `themeCssVars`), all of `widgets/*` and `headless/*`, and adds two helpers: `toVueStyle` (strips undefined) and `toVueCssText`. There are no SFCs, composables (`useDialog`) or components. Header comment: "for full a11y machines install `@ark-ui/vue`". — [src/vue/index.ts](/home/bill/src/frontend/frontend_buildkit/src/vue/index.ts)
- **Solid** (`src/solid/index.ts`): the same shape, with `toSolidStyle` and `toSolidCssText`. There are no signals-based hooks. — [src/solid/index.ts](/home/bill/src/frontend/frontend_buildkit/src/solid/index.ts)
- Adapter tests: one assertion for `toVueStyle` (strips undefined, and `toVueCssText` contains `:`) and one weak assertion for `toSolidStyle` (`s.display || s.backgroundColor || keys.length`, which is nearly always truthy). No Vue or Solid rendering tests exist. — [tests/adapters-peers.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/adapters-peers.test.ts)
- **Chakra** (`src/chakra/`): exports `fkFrameRecipe`, `toChakraThemeConfig`, `gisChakraConfig`, and components `Frame`, `Card`, `Chip`, `Divider`, `PuzzlePiece` plus `FK_FRAME_RECIPE_KEY = "fkFrame"`. It covers a single `fkFrame` recipe with colorPalette via semantic tokens (Open question Q5). There are no widget recipes. — [src/chakra/index.ts](/home/bill/src/frontend/frontend_buildkit/src/chakra/index.ts), [docs/OPEN-QUESTIONS.md](/home/bill/src/frontend/frontend_buildkit/docs/OPEN-QUESTIONS.md)
- `package.json` exports map: `.`, `./react`, `./chakra`, `./widgets`, `./headless`, `./vue`, `./solid`, `./peers`, `./styles.css`, `./package.json`. **There is no `./testing` export**, although STACK.md lists "future `framekit/testing`". Peer deps (all optional): react, react-dom, @chakra-ui/react, @emotion/react. There are no vue, solid or ark peers declared. — [package.json](/home/bill/src/frontend/frontend_buildkit/package.json)
- STACK.md framework priorities: 1 Vanilla/CSS (done via StyleObject and `toCssText`), 2 Vue 3, 3 Solid, later Svelte 5 and Web Components, out of scope Angular/Qwik/Lit-as-primary. Chakra is "one optional look bridge, not the styling source of truth". Mantine/MUI/shadcn-style adapters are only "peer bridges mapping tokens → their theme APIs". — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- The user guide's support matrix labels Vue and Solid "StyleObject + headless helpers" and Svelte "Later adapter". — [docs/user-guide/07-frameworks-and-peers.md](/home/bill/src/frontend/frontend_buildkit/docs/user-guide/07-frameworks-and-peers.md)
- Docs examples exist for react, chakra, vanilla, vue, solid and widgets. — `docs/examples/*.md`

### Inferences
- "Adapter" parity is currently nominal. The rule "adapters only bind state and DOM" means Vue and Solid will need composables (`useDialog`/`useTabs` equivalents) and either component wrappers or documented snippets before they count as complete. Because the headless layer is framework-free, those wrappers are cheap and need no behavior fork.
- Widgets without factories (KQ1) cannot be re-created in Vue/Solid except by copying React code. That reinforces the case for adding factories.
- The existing Vue/Solid shims avoid importing the frameworks, which keeps them dependency-free but also means they are not type-checked against Vue/Solid.

### Gaps
- `src/react/context.tsx` and `src/chakra/components.tsx` were not read line by line (only their export lists).
- I did not verify that `dist/` contains vue/solid bundles (the first 30 `ls dist` entries showed chakra/headless/index/peers/react only; the listing was truncated by `head -30`, so this is unconfirmed).

---

## Key Question 4: Themes, MWG status, testing plans

### Takeaway
There are nine WCAG-tested sample themes, and the contrast tests are strong. Modern Web Guidance (MWG) is stated as non-negotiable in the docs, but browser-verification evidence is still listed as "not done". `framekit/testing` is planned but absent. The Chakra bridge only maps the `gis` palette by default. Dark-mode logic is an explicit non-goal.

### Cited Findings
- **Themes**: `themes = { gis, grid, neon, terminal, harbor, ember, glacier, meadow, volt }`, with `themeNames`, `getTheme(name)` (falls back to `gis`) and `ThemeName`. The 4 original themes are gis, grid, neon and terminal. The 5 newer example themes are harbor, ember, glacier, meadow and volt. — [src/core/themes.ts](/home/bill/src/frontend/frontend_buildkit/src/core/themes.ts), [docs/CHECKPOINT.md](/home/bill/src/frontend/frontend_buildkit/docs/CHECKPOINT.md)
- `FramekitTheme` has `name`, `canvas`, `panel`, `ink`, `mutedText`, `fonts {sans, mono}` and `tones: Record<string, FrameColors>`. Tones have 9 slots (solid, contrast, fg, subtle, muted, border, accent, surface, ink) and are built via `createTone`/`darkTone`. The dark themes (grid, neon, terminal, harbor, ember, volt and others) are shipped as full themes, not as a mode. — [src/core/themes.ts](/home/bill/src/frontend/frontend_buildkit/src/core/themes.ts), [tests/themes.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/themes.test.ts)
- **Contrast tests**: for every theme, ink/canvas, ink/panel, muted/canvas and muted/panel are checked at >= 4.5. For every tone, contrast/solid, contrast/accent, fg/surface, fg/subtle, fg/muted, fg/canvas and ink/subtle are checked at >= 4.5. Other tests cover "nine named themes", the `getTheme` fallback and the CSS vars for gis. — [tests/themes.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/themes.test.ts)
- Not covered by the contrast tests: border and focus-ring contrast (WCAG 1.4.11, 3:1), hover and disabled states, placeholder color, and the widget-level hard-coded colors (`#fff`, `#766D66`) that never go through a tone.
- Dark mode: PROJECT.md non-goal "no dark-mode logic in the React adapter"; Q24 "Built-in dark palette? No — caller supplies (non-goal)". STACK.md says to use `color-scheme` plus token themes, with caller-supplied dark tones. — [.planning/PROJECT.md](/home/bill/src/frontend/frontend_buildkit/.planning/PROJECT.md), [docs/OPEN-QUESTIONS.md](/home/bill/src/frontend/frontend_buildkit/docs/OPEN-QUESTIONS.md), [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
  - Tension: nine themes ship, and several are dark-surface. They are separate named themes and the kit still has no light/dark switching or `prefers-color-scheme` mapping. This fits the non-goal literally, but a recommendation that adds "dark mode" should phrase it as caller-supplied theme pairs.
- **MWG (Modern Web Guidance)** non-negotiables in STACK.md: native `<dialog showModal()>` or an equivalent of inert plus focus return, with Escape dismiss; honor `prefers-reduced-motion`; `color-scheme` plus token themes; reserve space to avoid CLS (skeletons and media). "Headless stubs document focus-trap gaps until Ark or native dialog closes them." — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- MWG status: CHECKPOINT.md "Not done / next" item 4 is "MWG browser verification evidence". WIDGET-LAYER.md roadmap says "Native `<dialog>` / Ark for full MWG dialog checks". The `Dialog` widget currently fails the native-modal requirement (KQ2). `src/styles.css` covers hover, focus and reduced-motion per REACT-03. — [docs/CHECKPOINT.md](/home/bill/src/frontend/frontend_buildkit/docs/CHECKPOINT.md), [WIDGET-LAYER.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/WIDGET-LAYER.md)
- **Testing today**: vitest with jsdom, 12 test files: adapters-peers, chakra, core, create-app, md-viewer-paths, pages-links, puzzle, react, security, themes, widgets and headless. STATE.md (updated 2026-12-16) says `npm run check` is green with **56 tests** and `test:starter` passes for 3 templates. — [.planning/STATE.md](/home/bill/src/frontend/frontend_buildkit/.planning/STATE.md), tests directory listing. (56 comes from STATE.md. I did not re-run it. STATE.md may lag the newer theme tests.)
- **Testing plans**: `framekit/testing` conformance kit, mirroring `lumagrid/testing`, covering "dialog inertness, reduced-motion, StyleObject safety". It is listed in STACK.md "Lessons from lumagrid" item 3, the WIDGET-LAYER.md roadmap, and CHECKPOINT.md next item 5. Other STACK.md lessons: `@public`/`@experimental` stability tags, a `ThemeBridge`/`WidgetRenderer` plugin contract, and strict downward imports. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- Safety rules from AGENTS.md: validate interpolated CSS values (`isSafeCssValue`/`assertSafeCssValue`) and look up names via `hasOwn`. `tests/security.test.ts` exists. — [AGENTS.md](/home/bill/src/frontend/frontend_buildkit/AGENTS.md)
- Release gate (§15, Phase 6): `npm run check`, `test:starter`, `npm audit --audit-level=high`, dist inventory, `"use client"` only on react.js/chakra.js, and a scrub scan for proprietary brand strings. — [.planning/REQUIREMENTS.md](/home/bill/src/frontend/frontend_buildkit/.planning/REQUIREMENTS.md), [ROADMAP.md](/home/bill/src/frontend/frontend_buildkit/.planning/ROADMAP.md)

### Inferences
- A concrete first slice of `framekit/testing` is already implied by existing code: a StyleObject safety checker (reuse `isSafeCssValue`), a theme contrast checker (lift the helpers in `themes.test.ts` into an exported util that apps can run on their own caller-supplied dark themes), a dialog-inert check and a reduced-motion check.
- Any new widget recommendation should come with a theme-contrast case and should avoid raw hex values.

### Gaps
- There is no browser (Playwright or similar) test setup and no visual-regression plan in the repo. I found no document that specifies how MWG browser evidence should be gathered.
- `docs/BUILD-SPEC.md` (the "contract") was not read; the `.planning` docs cite it. AGENTS.md says docs must not contradict it.

---

## Key Question 5: What must stay in peers (lumagrid, TanStack) vs domain packs

### Takeaway
framekit is a "UI widget / surface kit". Charts, graphs and heavy grids are peers, and framekit does not ship renderers. Domain widgets (commerce, ops, content, finance) are acceptable in `framekit/widgets` or "future packs" as look and vocabulary, but never as engines. The only peer code that exists is a one-way theme bridge to lumagrid.

### Cited Findings
- Ownership table: look (shapes, variants, tones, StyleObject) is owned by core plus `framekit/widgets`. Behavior is owned by `framekit/headless`, with optional `@ark-ui/*` in apps. Framework binding is the adapters. Domain packs are `framekit/widgets` plus future packs, with "Enterprise grids/schedulers" listed as **not in core**. Charts, network graphs and heavy grids are peers (lumagrid, TanStack Table, …), with "Native chart engines" listed as not in core. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- lumagrid (`github.com/bsommers/lumagrid`): plugin-based data viz (native SVG plus D3/Recharts/Nivo/network adapters), transform layer, conformance kit. "Do **not** vendor chart renderers into framekit." Apps depend on both when they need charts and UI on one token set. — [docs/architecture/PEERS.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/PEERS.md)
- The bridge `framekitThemeToLumagrid(theme)` (in `framekit/peers`) returns a plain `LumagridThemeBridge`: name, background (=canvas), surface (=panel), text (=ink), mutedText, border, primary, success, warning, danger, fonts and the full `tones` map. It does not import lumagrid. `LUMAGRID_PEER` is metadata. It is called a "stable subset; extend as lumagrid freezes 1.0". It is tested for gis only. — [src/peers/lumagrid.ts](/home/bill/src/frontend/frontend_buildkit/src/peers/lumagrid.ts), [tests/adapters-peers.test.ts](/home/bill/src/frontend/frontend_buildkit/tests/adapters-peers.test.ts)
- TanStack Table: "Recommended headless grid engine for data tables that outgrow `DataTable` StyleObject chrome. Style cells with `framekit/widgets`; behavior from TanStack." The user guide says to style headers and cells with `thStyles`/`tdStyles`/`tableStyles`. There is no code bridge. The `DataTable` WIDGET-LAYER roadmap line is "DataGrid via TanStack Table + framekit chrome". — [PEERS.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/PEERS.md), [WIDGET-LAYER.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/WIDGET-LAYER.md), [07-frameworks-and-peers.md](/home/bill/src/frontend/frontend_buildkit/docs/user-guide/07-frameworks-and-peers.md)
- Ark UI (`@ark-ui/{react,vue,solid}`): "optional upgrade path when headless stubs are not enough (focus trap, combobox keyboard)". Chakra/Park UI are "look bridges only — tokens remain in framekit". — [PEERS.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/PEERS.md)
- AGENTS.md: "Prefer published `framekit/*` exports; keep charts/grids as peers (lumagrid / TanStack)." The architecture rule for other repos is to depend on published subpaths, not deep imports from `src/`, and to propose bridge helpers under `framekit/peers` "with no hard dependency on your package". — [AGENTS.md](/home/bill/src/frontend/frontend_buildkit/AGENTS.md), [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- Research-note guidance for heavy domains. The grid, scheduler, pivot, chart, rich-text and diagram widgets are the value centers of Kendo/Syncfusion. "Do not rebuild grid/scheduler/pivot. Provide themed wrappers over headless engines." Own the small high-reuse widgets (forms, overlays, nav) via adapters. Calendar and date logic can come from `@internationalized/date` (used by Zag). Charts: "no research-backed headless engine selected… wrap an existing renderer behind a `ChartSpec`". — [03-enterprise-catalogs-and-data.md](/home/bill/src/frontend/frontend_buildkit/research_notes/Frontend%20build%20kit%20widget%20systems/03-enterprise-catalogs-and-data.md)
- Lessons mirrored from lumagrid: strict downward imports; a plugin/adapter contract; a conformance kit; optional peers only; separate entry points; stability tags; and theme as a layer. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)

### Inferences
- Must stay in peers (per docs): charts, graphs, sparkline engines (framekit's `SparkBar` is a CSS bar, not a chart), data grids (sort, filter, virtualize, group, pin), schedulers/Gantt, pivot, rich-text editors, diagrams, and date/calendar logic. Also full a11y state machines for complex widgets (Ark).
- Allowed in framekit: the look layer for anything above, i.e. themed table chrome, toolbar/pagination chrome, KPI cards, status pills and tones for chart series via the theme bridge. Domain-vocabulary widgets are allowed as thin StyleObject compositions (the existing commerce, ops and content examples). A "domain pack" is not yet a separate package: the docs say "future packs", and today they live in `framekit/widgets`.
- Gap: the `LumagridThemeBridge` shape is hand-defined and not checked against lumagrid's real `ThemeDefinition`. STACK.md mentions a "documented bridge to lumagrid `ThemeDefinition`", and the drift risk is untested. I did not read the lumagrid repo.

### Gaps
- Lumagrid's actual API and TanStack Table's current API were not cross-checked on the web.

---

## Key Question 6: What earlier research notes and report claimed

### Takeaway
The earlier notes (dated 2026-12-16, collected through WebSearch with URLs) were directional and consistent with the repo's architecture: keep framekit as the surface engine, use Ark/Zag for behavior, and wrap headless engines for heavy domains. The report's "Next" list has been only partly delivered: Vue/Solid are shims, and Ark is documented, not integrated.

### Cited Findings
- Report `reports/Frontend build kit widget systems.md`: three layers (surface, headless, domain packs). Recommends keeping framekit as the surface engine, shipping StyleObject plus React widgets, adopting Ark-compatible behavior next, and growing optional heavy peers later. Landscape table: Radix+shadcn (React), React Aria (React), Base UI (React), Ark/Zag (React/Vue/Solid/Svelte), Kendo/Syncfusion (enterprise). Taxonomy: Primitives, Forms, Feedback, Navigation, Data/Dashboard, Overlays, Commerce, Content, Ops, Finance. "Next": (1) Ark/Zag for Dialog/Tabs/Combobox, (2) optional `@framekit/grid` / chart peers, (3) Vue/Solid wrappers, (4) more starter templates per domain. — [reports/Frontend build kit widget systems.md](/home/bill/src/frontend/frontend_buildkit/reports/Frontend%20build%20kit%20widget%20systems.md)
  - Note: the report names `@framekit/grid` as a possible peer, whereas the architecture docs name TanStack Table. These are not reconciled. The docs treat TanStack as the grid engine and do not mention a framekit-owned grid package.
- `01-headless-libraries.md` (claims with URLs):
  - Radix: part-per-element, `asChild`/`Slot`. — [Radix philosophy](https://github.com/radix-ui/primitives/blob/main/philosophy.md), [composition](https://www.radix-ui.com/primitives/docs/guides/composition)
  - React Aria: three layers (Stately state, Aria behavior, component) and an immutable `Collection`. — [architecture](https://github.com/adobe/react-spectrum/blob/main/packages/dev/docs/pages/architecture.mdx)
  - Base UI: v1.0.0 stable 2025-12-11, 35 unstyled components, a `render` prop with `state`. — [release](https://base-ui.com/react/overview/releases/v1-0-0), [composition](https://base-ui.com/react/handbook/composition)
  - Ark/Zag: machines with `connect(service, normalizeProps)` returning `getXProps()`, `data-scope`/`data-part`/`data-state` anatomy, and the full Zag component list (accordion … tree-view). — [Ark about](https://ark-ui.com/docs/overview/about), [Zag llms.txt](https://zagjs.com/llms.txt)
  - Its takeaway: a `render` prop receiving `state` fits a StyleObject system best, since the style function can take the state. Those claims are cited in the file and were not re-verified here.
- `02-styled-distribution-shadcn-park.md`:
  - shadcn is "how you build your component library", using a flat-file registry plus CLI. — [shadcn docs](https://ui.shadcn.com/docs), [registry](https://ui.shadcn.com/docs/registry)
  - Park UI is Ark plus Panda slot recipes, with `createStyleContext(recipe)` giving `withProvider`/`withContext`. — [Park UI](https://park-ui.com/docs/components/accordion)
  - Proposal: a `styleSlots(anatomy, state, opts) => Record<part, StyleObject>` function and a `withStyleContext` helper, without Panda. It is not implemented in the repo (grep of the factory list shows only per-part factory functions, not slot maps).
  - It says "A Chakra v3 stub exists". In the repo, Chakra is now a bridge of the Frame family, so the note's "stub" is slightly dated.
- `03-enterprise-catalogs-and-data.md`:
  - Syncfusion 140+ components and Kendo domain lists. — [Syncfusion](https://www.syncfusion.com/react-components), [Kendo](https://www.telerik.com/kendo-ui/widgets)
  - TanStack Table is headless and framework-agnostic, with virtualization separate (TanStack Virtual). — [TanStack](https://tanstack.com/table/latest/docs/overview)
  - Date logic uses `@internationalized/date`. — [Zag date picker](https://zagjs.com/components/date-picker)
  - Conclusion: don't rebuild grid/scheduler/pivot; wrap them.
- `headless-landscape.md` (2026): recommendation table with Surface = keep StyleObject, Behavior = "Document Ark/Zag-compatible contracts; ship React compounds first", Domains = packs "CSS/StyleObject first, not full Excel-grid", Distribution = subpath exports plus a playground gallery. Cites LogRocket, ark-ui.com, Syncfusion, Kendo, Beamline and Zowork pages. — [headless-landscape.md](/home/bill/src/frontend/frontend_buildkit/research_notes/Frontend%20build%20kit%20widget%20systems/headless-landscape.md)
- Contradiction worth flagging: the earlier notes list Radix, React Aria and Base UI as candidates. The repo's architecture explicitly picks the Zag/Ark shape and does not list those as bridges, while shadcn-style adapters are only "later". So recommendations that would depend on Radix, React Aria or Base UI as the headless layer conflict with STACK.md. They would need to be framed as optional peers, or as ideas to borrow (for example the `render`/Slot merge rule and the Collection abstraction).

### Inferences
- The earlier research stayed at survey depth. It did not examine framekit's widget-by-widget gaps, so the gap analysis has to be built from this inventory.
- Useful borrowable ideas that stay inside the architecture: anatomy `data-scope`/`data-part` attributes on the headless bags; a `state`-taking factory signature (already used by `tabStyles(active)`, `stepStyles(state)`, `switchThumbStyles(on)`); a slot-map helper; a shadcn-style registry for domain packs; a `Collection` type for listbox, combobox and select.

### Gaps
- The notes contain no coverage of a11y testing tooling, form/validation libraries, i18n/RTL, toast/overlay stacking, or icon strategy.

---

## Cross-cutting: roadmap items and non-goals

### Takeaway
Deferred items are consistent across the docs: Ark/Zag-grade headless, `framekit/testing`, MWG evidence, a TanStack-based DataGrid, Svelte and Web Components. Non-goals are strict about runtime CSS-in-JS, layout primitives, animation and dark-mode logic.

### Cited Findings
- **Deferred / roadmap**
  - Native `<dialog>` / Ark for MWG dialog checks, `framekit/testing`, a Svelte adapter "when demand appears", and a DataGrid via TanStack plus framekit chrome. — [WIDGET-LAYER.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/WIDGET-LAYER.md)
  - STATE.md "Next": Ark/Zag headless behavior; optional grid/chart peers; Vue/Solid wrappers. — [.planning/STATE.md](/home/bill/src/frontend/frontend_buildkit/.planning/STATE.md)
  - CHECKPOINT.md next: commit and push when asked; merge the swe-skills-2 PR; enable GitHub Pages via Actions; MWG browser evidence; `framekit/testing`. — [docs/CHECKPOINT.md](/home/bill/src/frontend/frontend_buildkit/docs/CHECKPOINT.md)
  - Phase 7 (spec-gap closure) is still open for several items: tokens, the Chakra recipe slots/dark mode, tsup/CI scripts, and create-app flags. Q20: a CI workflow was missing. — [ROADMAP.md](/home/bill/src/frontend/frontend_buildkit/.planning/ROADMAP.md), [OPEN-QUESTIONS.md](/home/bill/src/frontend/frontend_buildkit/docs/OPEN-QUESTIONS.md)
  - Web Components: "optional `customElements` shell… not a second look engine". Angular, Qwik and Lit-as-primary: out of scope. Mantine/MUI/shadcn adapters: later, as bridges only. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
  - Stability tags (`@public`/`@experimental`) are to be adopted "as APIs freeze toward 1.0". The current version is 0.1.0. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
- **Non-goals / hard constraints**
  - PROJECT.md: "No runtime CSS-in-JS engine; no layout primitives; no animation library; no dark-mode logic in the React adapter." — [.planning/PROJECT.md](/home/bill/src/frontend/frontend_buildkit/.planning/PROJECT.md)
  - Zero runtime dependencies. Optional peers only. Only the public `gis` theme and built-in tones, with no proprietary brand assets. `raw/` is never read or cited. — [PROJECT.md](/home/bill/src/frontend/frontend_buildkit/.planning/PROJECT.md), [AGENTS.md](/home/bill/src/frontend/frontend_buildkit/AGENTS.md)
  - Not in core: full Zag/Ark reimplementation, enterprise grids/schedulers, native chart engines, framework runtimes, a second full component library as a hard dependency. — [STACK.md](/home/bill/src/frontend/frontend_buildkit/docs/architecture/STACK.md)
  - Safe-by-default CSS inputs. Dark palette is caller-supplied (Q24). Puzzle pieces were shipped (Q23, overriding the earlier "deferred" in PROJECT.md). — [OPEN-QUESTIONS.md](/home/bill/src/frontend/frontend_buildkit/docs/OPEN-QUESTIONS.md)
- **Core architecture primitives** the recommendations must reuse: `StyleObject`, `FrameOptions` (shape, variant, tone, elevation, padding, interactive), 16 shapes, 15 variants, 9 elevations, `frameStyles`, `toCssText`, `themeCssVars` (`--fk-*` custom properties), `createTone` and `hasOwn`-based lookup. — [.planning/REQUIREMENTS.md](/home/bill/src/frontend/frontend_buildkit/.planning/REQUIREMENTS.md)
- Doc drift: `PROJECT.md` still says "React and Chakra UI v3 adapters" and lists the peers as react, react-dom, chakra and emotion only, while the code now has widgets, headless, Vue, Solid, peers and nine themes. It also says puzzle is "Deferred (Phase 8)". STATE.md, CHECKPOINT.md and `docs/architecture/*` are newer and authoritative for the current scope. — [PROJECT.md](/home/bill/src/frontend/frontend_buildkit/.planning/PROJECT.md) vs [STATE.md](/home/bill/src/frontend/frontend_buildkit/.planning/STATE.md)
- Repo-process facts relevant to follow-on work: parallel-agent rule with exclusive file ownership (PARALLEL.md); no committing unless asked; no absolute machine paths in docs. — [PARALLEL.md](/home/bill/src/frontend/frontend_buildkit/.planning/PARALLEL.md), [AGENTS.md](/home/bill/src/frontend/frontend_buildkit/AGENTS.md)

### Inferences
- Any recommendation must pass these filters: (1) it is a StyleObject factory, a headless prop bag, or an adapter binding; (2) it adds no runtime dependency; (3) it has one behavior spec, not one per framework; (4) it does not add layout/animation primitives or runtime CSS-in-JS; (5) heavy engines go to peers.
- "Pack" is an architectural concept, not a build artifact yet. A recommendation to split domain widgets into separate packs (or a shadcn-style registry) is a new decision, not something the docs already require.

### Gaps
- `docs/BUILD-SPEC.md`, `docs/architecture.md` (top-level, different from `docs/architecture/`) and `docs/frontend-engineer.md` were not read.

---

## Quick status matrix (for the report writer)

| Area | Status | Evidence |
| --- | --- | --- |
| Core StyleObject, shapes, variants, tones, safe CSS | Production-ready (spec-driven, security tests) | REQUIREMENTS, core/security tests |
| 9 themes with WCAG 4.5 tests | Production-ready for text contrast; no non-text (3:1) tests | tests/themes.test.ts |
| ~29 widget StyleObject factories | Usable; only 4 spot tests | tests/widgets.test.ts |
| ~10 composite widgets without factories | Thin; some hard-coded colors | RW |
| Headless dialog / tabs / combobox | Minimal. Missing focus trap, tab arrows and combobox keys | src/headless |
| React widgets | Only full adapter | RW |
| Vue / Solid | Shims only (~35 lines each) | src/vue, src/solid |
| Chakra | Frame family only; no widget recipes | src/chakra |
| `framekit/testing` | Planned, absent (no export) | package.json, STACK.md |
| MWG browser evidence | Not done | CHECKPOINT.md |
| lumagrid bridge | Theme-only, one-way, gis-tested only | src/peers/lumagrid.ts |
| TanStack Table / DataGrid | Docs only; no code | PEERS.md |
| Svelte / Web Components | Not started (deferred) | STACK.md |
