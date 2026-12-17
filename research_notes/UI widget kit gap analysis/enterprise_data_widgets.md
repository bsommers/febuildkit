# Enterprise / Data-Dense / Domain UI Widget Suites: What Apps Expect Beyond Basic Form Controls

(Research scope: Kendo, Syncfusion, AG Grid, TanStack Table/Virtual, Tremor, Recharts/Nivo, shadcn blocks, Untitled UI. About 14 fetches. Commercial suites are capability benchmarks only. Not fetched: Kendo's per-component feature matrix, Syncfusion/Kendo accessibility pages, the Recharts docs, Nivo's docs beyond its home page, and architecture blog posts. See Gaps.)

## Q1. Which data-display widgets are table-stakes for ops/finance/commerce dashboards?

### Takeaway
The recurring set across suites and templates is: data table/grid (sort, filter, paginate, select, pin, resize, group/aggregate, export), charts, KPI/metric cards, date and date-range pickers, calendar/scheduler, tree view, splitter, toast/notification, command menu, filter bars, drawers/modals, and sidebar navigation. Pivot, Gantt, Kanban and spreadsheet are the "heavy" tier found in commercial suites.

### Cited Findings
- Syncfusion React lists 140+ components. Its categories include Grids (Data Grid, Pivot Table, Tree Grid), Data visualization (Charts, Sankey, Stock Chart, Gauges, HeatMap, Maps, TreeMap, Sparkline, Diagram, Kanban), Forms (Query Builder), Calendars (DatePicker, DateRangePicker, Scheduler, Gantt), Dropdowns (MultiSelect, Dropdown Tree, MultiColumn ComboBox), Navigation (Tree View, File Manager, Ribbon, Stepper, Sidebar, Toolbar, Context Menu), Layout (Splitter, Dashboard Layout, Timeline, Dialog) and Notifications (Toast, Message, Badge, Progress Bar, Skeleton). — [Syncfusion React components](https://www.syncfusion.com/react-components)
- The Syncfusion Data Grid is described as "Excel-like" with filtering, editing, sorting, grouping, and export to Excel/CSV/PDF. The Scheduler has day/week/month/timeline views, recurring events and drag-and-drop. The Gantt has dependencies, baselines and resource allocation. — [Syncfusion React components](https://www.syncfusion.com/react-components)
- Syncfusion ships 36 complete sample apps, including CRM, field-service dispatch, healthcare appointments, logistics fleet, legal and LMS. It also ships 260+ UI-kit blocks. — [Syncfusion React components](https://www.syncfusion.com/react-components)
- KendoReact advertises 120+ components. Its "popular" list is Grid, Charts, Scheduler, Spreadsheet, Editor, Form, Date Inputs, DropDowns. It also has AI-oriented pieces (Smart Grid semantic search, PromptBox, Chat, SmartPaste). Its dashboard templates are Healthcare Admin, Fintech Dashboard, Project Tracker, Ecommerce store and Personal Finance. — [KendoReact components](https://www.telerik.com/kendo-react-ui/components)
- TanStack Table v9 built-in features: cell selection (spreadsheet-style ranges), cell spanning, column filtering, column grouping, column ordering, pinning, resizing, sizing and visibility, faceting (unique values or min/max), global filtering, row aggregation, row expanding, pagination, row pinning, row selection and sorting. — [TanStack Table overview](https://tanstack.com/table/latest/docs/overview)
- AG Grid Community (MIT) includes sorting, filtering, pagination, custom cell renderers, themes, ARIA and keyboard navigation, and row/column virtualization on by default. Enterprise adds the server-side row model, Excel export, pivot and aggregation, range selection, integrated charts, master/detail, row grouping, clipboard, tool panels, context menu and sidebars. — [AG Grid Community vs Enterprise](https://www.ag-grid.com/javascript-data-grid/community-vs-enterprise/)
- Untitled UI React (open-source, Tailwind v4 + React Aria) has an "Application UI" catalog. Counts: Tables 12, Filter bars 8, Command menus 9, Date pickers 6, Calendars 3, Tree views 4, Metrics 16, Line & bar charts 4, Pie charts 4, Radar charts 1, Activity gauges 4, Activity feeds 4, Notifications 9, Empty states 3, Paginations 14, Drawers 20, Modals 46, Sidebar navigations 5, Tabs 10, File uploaders 5. Examples: Dashboards 01 and 02 (20 pages each) and Settings pages. — [Untitled UI React components](https://www.untitledui.com/react/components)
- The shadcn `dashboard-01` block composes sidebar, site header, KPI section cards, an interactive area chart and a data table. The shadcn sidebar block is "sidebar-07 collapses to icons". — [shadcn blocks](https://ui.shadcn.com/blocks)

### Inferences
- Table-stakes checklist for a widget kit (aggregated from the lists above, not from one source): data table, filter bar, date range picker, command menu, toast, tree view, splitter, scheduler/calendar, KPI card, chart wrappers, drawer, pagination, empty state, skeleton.
- Pivot, Gantt, spreadsheet, diagram and Kanban appear only in commercial suites. In the open catalogs surveyed they are absent, so they are likely out of scope for an open kit.
- Splitter and Toast appear in Syncfusion's lists. Toast appears in Untitled UI's "Notifications", but I did not find a splitter in the Untitled UI list.

### Gaps
- I did not fetch Kendo's own feature matrix. Its Grid, Scheduler and TreeList details are not captured.
- I found no data on how often each widget is actually used in production apps. The checklist reflects catalogs, not usage telemetry.

## Q2. How do leading kits draw the line between UI chrome and heavy engines?

### Takeaway
There are three patterns. (a) A headless engine with no markup (TanStack Table and Virtual). (b) A monolithic grid with its own DOM, themes and virtualization, split into free and paid tiers (AG Grid). (c) Thin styled chrome around a peer chart library (shadcn chart and Tremor Raw over Recharts). Nobody wraps or hides the engine in (a) and (c); the app owns the markup.

### Cited Findings
- TanStack Table is a "headless UI library" that is "NOT a pre-built table component". It provides state and data processing, and you render your own markup. It works with Tailwind, shadcn, MUI, Mantine, Chakra, HeroUI and React Aria. It has adapters for React, Preact, Vue, Solid, Svelte, Angular, Lit and others. The full v9 package is about 25 KB min+Brotli, and features are tree-shakable via `tableFeatures()`. — [TanStack Table overview](https://tanstack.com/table/latest/docs/overview); [shadcn data table](https://ui.shadcn.com/docs/components/data-table)
- TanStack Table state can be lifted into your own store or the URL. It composes with TanStack Virtual (rows/columns), Query (server-side pagination/sort/filter), Form (editable cells), Pacer (debounce), Hotkeys and Store. — [TanStack Table overview](https://tanstack.com/table/latest/docs/overview)
- TanStack Virtual is "a headless UI utility for virtualizing long lists" and "not a component". It does vertical, horizontal and grid-like virtualization, and its docs now include a Chat guide for reverse feeds such as AI streams and logs. The caller supplies markup and absolute positioning. — [TanStack Virtual intro](https://tanstack.com/virtual/latest/docs/introduction)
- The shadcn docs say the data table is not one component, because combining all the variations "we'll lose the flexibility that headless UI provides". It is a recipe built on TanStack Table with the shadcn `Table`, `Button` etc. as chrome. — [shadcn data table](https://ui.shadcn.com/docs/components/data-table)
- shadcn `chart`: "We use Recharts under the hood... We do not wrap Recharts." It adds `ChartContainer`, `ChartTooltip(Content)`, `ChartLegend(Content)` and a `ChartConfig` (labels, icons, CSS-variable colors with light/dark themes). Recharts v3 is now used, so you follow the official Recharts upgrade path. — [shadcn chart](https://ui.shadcn.com/docs/components/chart)
- Tremor Raw is copy-paste, requires React 18.2+ and Tailwind 4+, and ships Figma kits and "Blocks". Its AreaChart source imports `recharts` directly (`npm i recharts`), with custom `ChartLegend`/`ChartTooltip` chrome. — [Tremor install](https://www.tremor.so/docs/getting-started/installation); [Tremor AreaChart](https://www.tremor.so/docs/visualizations/area-chart)
- Nivo is "a rich set of dataviz components, built on top of D3 and React". Its gallery covers bump, chord, sankey, sunburst, treemap, calendar, choropleth map, swarm plot, marimekko and more. — [nivo](https://nivo.rocks/)
- AG Grid keeps the engine in-product. Community is MIT, Enterprise needs a commercial licence per developer per deployment, and integrated charts need an Enterprise Bundle (AG Charts Enterprise). The Community integrated charts run on AG Charts Community. — [AG Grid Community vs Enterprise](https://www.ag-grid.com/javascript-data-grid/community-vs-enterprise/)
- Syncfusion and Kendo ship the engines (Grid, Charts, Scheduler) as integrated commercial components with their own themes (Material, Bootstrap, Tailwind, Fluent). Syncfusion is licensed per developer with no runtime fees. Kendo ships five themes plus ThemeBuilder. — [Syncfusion React components](https://www.syncfusion.com/react-components); [KendoReact components](https://www.telerik.com/kendo-react-ui/components)

### Inferences
- A practical split for "own chrome, peer the engine":
  - **Own (chrome):** table markup primitives, toolbar, filter bar, column-visibility menu, pagination, density toggle, empty/loading/error states, chart container/tooltip/legend/tokens, KPI card, date range picker, command menu, toast, tree, splitter.
  - **Peer (engine):** TanStack Table (state) and Virtual (windowing), a chart library (Recharts or Nivo), and maps.
  - **Special case:** a full spreadsheet-grade grid (range selection, pivot, server-side row model) is something to peer with AG Grid or similar, or leave out.
- Because shadcn explicitly does not wrap Recharts, the kit should expose tokens and slots without re-exporting a chart API of its own. This reduces upgrade coupling, though it is my reading of the shadcn approach and not a stated rule.
- Tremor and shadcn charts both converge on Recharts, which makes it the de facto open default, with Nivo (D3-based) as the alternative for exotic chart types.

### Gaps
- No source found comparing Recharts and Nivo on performance (SVG vs canvas), or Recharts' own docs on large data. Not fetched.
- I found no maps engine guidance (MapLibre, Leaflet, deck.gl). Only Syncfusion Maps, Nivo choropleth and the Kendo/Syncfusion offerings were observed.
- Tremor's current maintenance and ownership status was not verified. The pages fetched show a 2025 copyright, "Tremor Labs, Inc.", and that Vite instructions are "Updating Soon".

## Q3. What domain packs appear as patterns in Tremor, Untitled UI, shadcn blocks?

### Takeaway
Domain packs are mostly page templates and block compositions on top of generic widgets, not new primitives. The common categories are dashboards (KPI + chart + table), settings, auth, and verticals (fintech, healthcare, ecommerce, CRM, logistics) in commercial suites.

### Cited Findings
- shadcn blocks: `dashboard-01` (sidebar + charts + table), sidebar variants and login variants. Install is `npx shadcn add <block>`, so code is copied into the app. — [shadcn blocks](https://ui.shadcn.com/blocks)
- Untitled UI React: Dashboards (2 sets × 20 pages), Settings (2 × 20), Informational (2 × 20), plus 16 login and 21 sign-up pages. Its Metrics (16), Activity feeds and Activity gauges are KPI/observability-flavoured, and it offers marketing sections. — [Untitled UI React components](https://www.untitledui.com/react/components)
- Tremor positions "Blocks" (copy-paste production-ready blocks) plus a Figma kit; its visualizations are chart components. — [Tremor install](https://www.tremor.so/docs/getting-started/installation)
- Commercial vertical templates: Kendo (Healthcare Admin, Fintech, Ecommerce jewellery store with product list and cart, Personal Finance); Syncfusion (CRM, field service dispatch, logistics fleet, healthcare, legal, LMS). — [KendoReact components](https://www.telerik.com/kendo-react-ui/components); [Syncfusion React components](https://www.syncfusion.com/react-components)

### Inferences
- "Commerce" (product table, order status badges, cart, price and currency formatting), "content" (rich text, file uploader, media) and "observability" (time-series charts, log feed with reverse virtualization, status gauges, activity feed) can all be built from the generic pieces above. Evidence for observability-specific widgets is thin: I only saw activity feeds/gauges in Untitled UI and TanStack Virtual's log/chat guide.
- These packs belong in a templates/blocks layer (copy-in, not a dependency), separate from the core primitives.

### Gaps
- I did not inspect Tremor Blocks' catalog, and I found no shadcn "commerce" or "content" blocks, so those domain packs are unverified in the open ecosystem.
- No quantitative data on which templates are most used.

## Q4. Accessibility and performance pitfalls for dense UIs

### Takeaway
Virtualization and accessibility pull against each other. The grid ARIA pattern requires explicit position metadata, a single tab stop, and managed focus. Leading engines expose accessibility options that are off by default because they cost performance. A headless engine leaves all of this to the kit author.

### Cited Findings
- WAI-ARIA APG grid pattern: one focusable element in the grid sits in the tab sequence, and the author must write focus management. Navigation uses arrow keys, Home and End. In a data grid every cell should be focusable or contain a focusable element (except non-functional header cells), because screen readers in application mode only announce focusable content. — [W3C APG Grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)
- AG Grid targets WCAG 2.2 AA, publishes a VPAT-based ACR per release, and follows the ARIA grid/treegrid patterns. Despite virtualization, it exposes row and column count and cell position so screen readers report the right position. Live-region announcements cover validation errors and page changes. Forced-colours mode is supported. — [AG Grid accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- AG Grid options that are "off by default because they cost performance or change behaviour": `ensureDomOrder` (turns off row animation), `suppressGroupRowsSticky`, keyboard tooltips (`tooltipTrigger: 'hoverOrFocus'`), `wrapText` with `autoHeight`, rem-based font size, reduced-motion handling, and Move Up/Down buttons instead of drag (WCAG 2.5.7). It advises keeping virtualization on, because turning it off slows large grids. It suggests a skip link or landmarks, because Tab moves from cell to cell. — [AG Grid accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- AG Grid's Opal theme: ≥7:1 text contrast, ≥3:1 for borders/icons, focus indicators ≥2 px. Changing colours or fonts can drop it below those levels. — [AG Grid accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- AG Grid says the application owns the accessibility of custom cell renderers/editors, must not use colour alone for meaning, and must set the `lang` attribute. — [AG Grid accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- shadcn/Recharts: charts need `accessibilityLayer` on the chart for keyboard access and screen-reader support. `ChartContainer` needs a height, `min-h-*` or `aspect-*` or the `ResponsiveContainer` cannot measure. — [shadcn chart](https://ui.shadcn.com/docs/components/chart)
- Tremor Raw's legend items are `<li>` with `onClick` (not buttons) in the AreaChart source I read, which suggests weaker keyboard support for interactive legends. — [Tremor AreaChart](https://www.tremor.so/docs/visualizations/area-chart) (my reading of the source)
- Syncfusion claims ADA, Section 508 and WCAG 2.2 with WAI-ARIA roles. This is a marketing claim, with no ACR fetched. — [Syncfusion React components](https://www.syncfusion.com/react-components)
- TanStack Virtual positions items absolutely with `translateY` inside a sized inner element. — [TanStack Virtual intro](https://tanstack.com/virtual/latest/docs/introduction)

### Inferences
- With a headless table plus Virtual, the kit must supply what AG Grid provides built in: `aria-rowcount`/`aria-rowindex`/`aria-colcount` for windowed rows, roving tabindex, live-region announcements, and DOM order for pinned columns. I did not verify that TanStack ships any of these, and they are likely absent because it is headless.
- Pitfalls to test: focus loss when a focused row is virtualized out of view, sticky/pinned columns and DOM-order versus visual-order mismatch, drag-only interactions (resize/reorder) with no button alternative, colour-only status badges and chart series, hover-only tooltips, row animation versus `prefers-reduced-motion`, and text-resize clipping in fixed-height rows.
- Plain `<table>` semantics (all focusable elements in the tab sequence) suit small tables. The `grid` role suits interactive or editable tables.

### Gaps
- No source found on virtualization performance numbers (row counts, frame budgets) or DOM node thresholds.
- I did not fetch React Aria's Table/GridList docs, which are a likely a11y reference, though Untitled UI uses React Aria. Untitled UI's own table accessibility is unverified.
- Kendo and Syncfusion accessibility details were not verified beyond the marketing claim.

## Q5. Recommendations literature for "own chrome, peer the engine"

### Takeaway
The primary-source support is TanStack's headless philosophy and shadcn's "do not wrap" stance. I found no independent architecture post or academic literature in this pass, so the broader recommendation rests on vendor docs.

### Cited Findings
- TanStack: pre-built components limit you to "whatever the component's props and theme APIs allow". Headless lets you keep full control over design and markup, and "owning and controlling the result" is stated as the value proposition. This is the library's own opinion, not neutral evidence. — [TanStack Table overview](https://tanstack.com/table/latest/docs/overview)
- shadcn: the data table is a recipe because variations would destroy headless flexibility. Charts are composition, "We do not wrap Recharts." — [shadcn data table](https://ui.shadcn.com/docs/components/data-table); [shadcn chart](https://ui.shadcn.com/docs/components/chart)
- AG Grid's counter-position is that the grid is a full engine with Community/Enterprise tiers and its own theming. It includes an Opal theme and a Theme Builder, and `themeOpal.withParams()` customises it. — [AG Grid Community vs Enterprise](https://www.ag-grid.com/javascript-data-grid/community-vs-enterprise/); [AG Grid accessibility](https://www.ag-grid.com/react-data-grid/accessibility/)
- Untitled UI builds on React Aria (a headless accessibility-primitives layer) with Tailwind for styling. — [Untitled UI React components](https://www.untitledui.com/react/components)
- TanStack's explicit pairing examples include ShadCN (Radix and Base UI), HeroUI, React Aria, Material UI, Mantine and Chakra, which demonstrates the engine being peer-agnostic. — [TanStack Table overview](https://tanstack.com/table/latest/docs/overview)

### Inferences
- Decision rule: if the feature is state/data logic that is tedious but UI-agnostic (sorting, faceting, windowing), peer a headless engine. If it needs a renderer with its own DOM/canvas and heavy accessibility work (spreadsheet, pivot, maps, advanced charts), peer a full engine or exclude it, and the kit supplies tokens and slots.
- A kit should document a "bring your own grid" adapter contract (tokens, density, empty/loading slots, focus ring, icons) so AG Grid, Kendo and Syncfusion can be styled to match without being dependencies.

### Gaps
- No independent architecture posts, ADRs, or conference talks found. A targeted search for "headless table design system" was not run.
- No cost/benefit or adoption data (for example npm downloads) was fetched, so adoption claims are not made here.
