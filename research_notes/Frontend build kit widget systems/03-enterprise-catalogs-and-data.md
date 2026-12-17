# Notes 03: enterprise catalogs and data widgets

## Syncfusion (140+ components)
Categories on the React page: Smart components, Grids (Data Grid, Pivot Table, Tree Grid), Data visualization (Charts, 3D, Sankey, Stock, Gauges, Heatmap, Maps, Sparkline, TreeMap, Bullet, Diagram, Kanban), Forms, Calendars (Calendar, pickers, Scheduler, Gantt), Dropdowns, File viewers/editors, Buttons, Chat, Inputs, Navigation, Layout, Notifications.
Source: https://www.syncfusion.com/react-components and https://www.syncfusion.com/javascript-ui-controls
Grid claim: filtering, editing, sorting, grouping, Excel/CSV/PDF export. Same source.

## Kendo UI (jQuery / Angular / React / Vue)
Domains in the jQuery list: Data Management (Grid, ListView, PivotGrid, Spreadsheet, TreeList), Scheduling (Calendar, Gantt, Scheduler), Editors, Data Visualization (Charts, Gauges, Barcode, QR, TreeMap), Interactivity, Navigation, Upload, Layout (Dialog, Splitter, Tooltip, Window), Diagramming, Maps. https://www.telerik.com/kendo-ui/widgets
Newer lists add: Chart Wizard, Funnel/Waterfall/Sankey/Heatmap, FileManager, Filter, PropertyGrid, OrgChart, Pager. https://www.telerik.com/kendo-ui
Licensing: Syncfusion has a community license and per-developer paid tiers. Kendo is per developer, with free subsets (KendoReact Free, Kendo UI Core). https://faun.dev/toolbox/essential-js-2-vs-kendo-ui/

## What the enterprise suites teach
1. The value is in a few heavy domains: grid, scheduler/gantt, pivot, charts, rich-text editor, diagram. Everything else is commodity.
2. Each heavy widget is "engine + chrome + toolbar + export". The engines are separable.
3. Suites ship one consistent theme and one data adapter pattern across widgets. Framekit's StyleObject and tone system can provide the theme part.

## Headless engines for the heavy domains
- TanStack Table: headless, framework-agnostic, features include sorting, filtering, grouping, pinning, resizing, selection, expanding, pagination, faceting, aggregation, and cell selection/spanning. You provide markup and style. https://tanstack.com/table/latest/docs/overview
- Virtualization is separate (TanStack Virtual), driven by `table.getRowModel().rows` and `getVisibleLeafColumns()`. https://tanstack.com/table/latest/docs/framework/react/guide/virtualization
- Calendar/date logic: `@internationalized/date`, used by Zag's date picker. https://zagjs.com/components/date-picker
- Charts: no research-backed headless engine selected in this pass. Treat as an open question, and wrap an existing renderer (SVG-based) behind a `ChartSpec` rather than writing one.

## Decision hints
- Do not rebuild grid/scheduler/pivot. Provide themed wrappers over headless engines, driven by tone and variant.
- Own the small, high-reuse widgets (forms, overlays, nav) via adapters.
