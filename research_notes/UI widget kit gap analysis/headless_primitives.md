# Headless / Unstyled UI Primitive Landscape (2024–2026)

Research date: 2026-12-16. Scope: Radix Primitives, Ark UI, Zag.js, React Aria / React Spectrum, Base UI, Headless UI. Styled systems (shadcn/ui, Mantine, MUI, Chakra styled, etc.) are out of scope except where they show how headless layers get styled.

Source quality note: several comparisons below are vendor-adjacent (Untitled UI builds on React Aria; Wingo UI sells a kit; Dbggr is an independent blog whose numbers are self-measured). Where a claim rests only on those, it is flagged. Official docs and changelogs are preferred.

## 1. What primitives catalogs do each of the libraries expose today?

### Takeaway
Catalog breadth ranks: React Aria (50+ components incl. dates, colors, Table, Tree, DnD) > Ark UI / Zag (about 50–55 machines, incl. date picker, color picker, tree view, carousel, file upload) > Base UI (37 components) > Radix (about 30) > Headless UI (about 16 in React). Only React Aria (Table, Tree, GridList, Virtualizer) and, in part, Ark/Zag (tree view, listbox, pagination) cover collection/data-ish widgets. None ships a data grid or charts.

### Cited Findings
**Radix Primitives**
- Describes itself as a low-level, accessible, unstyled library. Ships as the unified `radix-ui` package (tree-shakeable) or per-primitive `@radix-ui/react-*` packages. — [Radix intro](https://www.radix-ui.com/primitives/docs/overview/introduction)
- July 2026 release added per-primitive subpath entry points (`radix-ui/accordion`), and `/* @__PURE__ */` marking for tree-shaking. — [Radix releases](https://www.radix-ui.com/primitives/docs/overview/releases)
- Docs name accordion, checkbox, combobox, dialog, dropdown, select, slider, tooltip as the WAI-ARIA patterns it targets (intro text); but a 2026 comparison says Radix has no combobox, date picker, calendar or number field (their docs URLs 404). Counts "30 components and 5 utilities"; Form, OTP Field, Password Toggle Field marked "Preview". — [Dbggr, 2026-11-14](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)
- Releases page mentions Context Menu, Dropdown Menu, Menubar, Navigation Menu, Scroll Area, Slider, Select, Toast, Tooltip, Dialog, One-Time Password Field, Form, Slot, Popper, Presence, Dismissable Layer, Roving Focus, Focus Scope as shipped parts. — [Radix releases](https://www.radix-ui.com/primitives/docs/overview/releases)
- Accordion exposes `data-state`, `data-orientation`, `data-disabled` attributes and CSS variables like `--radix-accordion-content-height` for animation. — [Radix Accordion](https://www.radix-ui.com/primitives/docs/components/accordion)

**Base UI** (`@base-ui/react`, formerly `@base-ui-components/react`)
- v1.0.0 stable released Dec 11, 2025; v1.9.0 on Oct 9, 2026; roughly monthly minors in 2026. — [Base UI llms.txt](https://base-ui.com/llms.txt)
- Components (from official index): Accordion, Alert Dialog, Autocomplete, Avatar, Button, Checkbox, Checkbox Group, Collapsible, Combobox, Context Menu, Dialog, Drawer (swipe-to-dismiss), Field, Fieldset, Form, Input, Menu, Menubar, Meter, Navigation Menu, Number Field, OTP Field, Popover, Preview Card, Progress, Radio Group, Scroll Area, Select, Separator, Slider, Switch, Tabs, Toast, Toggle, Toggle Group, Toolbar, Tooltip. Utilities: CSP Provider, Direction Provider, `mergeProps`, `useRender`. — [Base UI llms.txt](https://base-ui.com/llms.txt)
- 37 components (+4 utils); no calendar, date/time field, date picker, Table, Tree or GridList as of v1.9.0. — [Untitled UI, 2026-09-17](https://www.untitledui.com/blog/base-ui-vs-react-aria)
- Team includes Colm Tuite (Radix), plus MUI and Floating UI people; React 17+ supported. — [Base UI About](https://base-ui.com/react/overview/about.md)

**React Aria / React Aria Components (Adobe)**
- Marketing claim: "over 50 components"; hooks API underneath; 30+ language translations, 13 calendar systems, 5 numbering systems, RTL. — [react-aria.adobe.com](https://react-aria.adobe.com/)
- Docs index includes: Autocomplete, Button/ToggleButton(+Group), Calendar/RangeCalendar, Checkbox(+Group), ColorArea/Field/Picker/Slider/Swatch/Wheel, ComboBox, DateField/DatePicker/DateRangePicker/TimeField, Dialog/Modal/Popover, Disclosure, DropZone/FileTrigger, GridList, ListBox, Menu, Meter, NumberField, ProgressBar, RadioGroup, SearchField, Select, Slider, Switch, **Table**, Tabs, TagGroup, TextField, Toolbar, Tooltip, **Tree**, **Virtualizer**, Drag & drop hooks, FocusScope/FocusRing, VisuallyHidden, I18nProvider, Internationalized Date/Number. Toast is still flagged `UNSTABLE_Toast` in the llms index. — [React Aria llms.txt](https://react-aria.adobe.com/llms.txt)
- Recent releases: 1.21 added NavigationTree; 1.22 added Sheet (swipeable edge overlay); 1.23 added ProgressList and Wizard. — [React Aria llms.txt](https://react-aria.adobe.com/llms.txt)
- Versions as of Oct 2026: RAC 1.22.1. Components stable since Dec 2023, hooks since June 2020. 6 date + 7 color components. — [Untitled UI](https://www.untitledui.com/blog/base-ui-vs-react-aria)
- React Spectrum is Adobe's styled system on top of the same behavior (styled side belongs to other researchers).

**Zag.js** (Chakra team; framework-agnostic state machines)
- Components list (identical across React/Solid/Vue/Svelte): Accordion, Angle Slider, Avatar, Carousel, Cascade Select, Checkbox, Clipboard, Collapsible, Color Picker, Combobox, Date Input, Date Picker, Dialog, Drawer, Editable, File Upload, Floating Panel, Hover Card, Image Cropper, Listbox, Marquee, Menu (+nested, context), Navigation Menu, Number Input, Pagination, Password Input, Pin Input, Popover, Presence, Progress (linear/circular), QR Code, Radio Group, Rating Group, Scroll Area, Segmented Control, Select, Signature Pad, Slider (+range), Splitter, Steps, Switch, Tabs, Tags Input, Timer, Toast, Toggle, Toggle Group, Tooltip, Tour, Tree View. Utilities: Async List, Focus Trap, Hotkeys. Guides: Collection, Programmatic Control, Building Machines, Framework Adapters. — [Zag llms.txt](https://zagjs.com/llms.txt)
- Positioning: "framework agnostic toolkit… for React, Solid and Vue" (intro page text, appears older than the llms index which also lists Svelte); "powered by state machines (statecharts)"; part of Chakra UI's next evolution. — [Zag intro](https://zagjs.com/overview/introduction)

**Ark UI** (component layer on Zag)
- "Headless component library… same accessible, unstyled components for React, Solid, Svelte, and Vue, built on Zag.js state machines." — [Ark llms.txt](https://ark-ui.com/llms.txt)
- Catalog = Zag set plus: Field, Fieldset, Marquee, Table of Contents, Date Input, Listbox, Rating Group, Steps, Timer, Tour, Tree View, Image Cropper, Floating Panel, QR Code, Signature Pad, Pagination, Password Input. Utilities: Client Only, Download Trigger, Environment, Focus Trap, Format Byte/Number/Time/Relative Time, Frame, Highlight, Hotkeys, JSON Tree View, Locale, Presence, Swap. Collections: List Collection, Tree Collection, Async List, List Selection. Has an MCP server and llms.txt. — [Ark llms.txt](https://ark-ui.com/llms.txt)
- Independent count: 52 components, 20 releases in 2026, ~1.5M weekly downloads, not a shadcn/ui base. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)

**Headless UI (Tailwind Labs)**
- Site lists: Button, Checkbox, Combobox, Fieldset, Input, Listbox, Radio Group, Select, Switch, Textarea, plus (elsewhere) Menu, Dialog, Popover, Disclosure, Tabs, Transition. "Designed to integrate beautifully with Tailwind CSS." — [headlessui.com](https://headlessui.com/); [Menu docs](https://headlessui.com/react/menu)
- v2.0 (May 2024) added Checkbox, Button, Input, Textarea, Select, Fieldset/Legend, Field/Label/Description, anchor positioning via Floating UI, Combobox virtualization, `data-*` state attributes, React 18 required. — [v2.0.0 release](https://github.com/tailwindlabs/headlessui/releases/tag/%40headlessui%2Freact%40v2.0.0)
- Latest React release 2.2.10 on 2026-04-07 (bugfix only: Portal hydration, Fragment/lazy). 2.2.0 (Oct 2024) added React 19 support; 2.2.3 added quick-trigger for Menu/Listbox/Combobox. — [CHANGELOG](https://github.com/tailwindlabs/headlessui/blob/main/packages/%40headlessui-react/CHANGELOG.md)
- Wingo UI count: "16 React components". — [Wingo UI, 2026-10-13](https://wingo-ui.com/blog/mui-alternatives) (vendor)

### Inferences
- Table-stakes coverage in 2026 is represented by Base UI + Radix + Headless UI overlap (see Q2). The "advanced tier" (dates, color, tree, file upload, carousel, tour, splitter) is only reliably available from React Aria and Ark/Zag.
- Note the Zag and Ark catalogs are broader than Base UI's in *widgets*, but Zag/Ark have no Table either (not found in lists).

### Gaps
- Exact current Radix component count could not be verified from the official site (only third-party count of 30 + 5 utilities).
- Headless UI's complete component list from official docs not fetched (only home page and changelogs).
- Ark UI/Zag version numbers/dates not captured.

## 2. Which primitives are table-stakes vs advanced/optional?

### Takeaway
Table-stakes (present in virtually every library): Dialog/AlertDialog, Popover, Tooltip, Menu/DropdownMenu, Select, Tabs, Accordion/Collapsible, Checkbox, Radio Group, Switch, Slider, Toggle (Group), Progress, Separator, Toast (not Headless UI). Increasingly expected: Combobox/Autocomplete, Field/Form wiring, Number Field, Drawer, Scroll Area. Advanced/optional: date/time, color, tree, table, virtualized lists, file upload, carousel, splitter, tour.

### Cited Findings
- Radix's own vision names accordion, checkbox, combobox, dialog, dropdown, select, slider, tooltip as the common WAI-ARIA patterns. — [Radix intro](https://www.radix-ui.com/primitives/docs/overview/introduction)
- Overlap across Base UI + Radix: Dialog, Alert Dialog, Popover, Tooltip, Menu, Context Menu, Menubar, Navigation Menu, Select, Tabs, Accordion, Collapsible, Checkbox, Radio Group, Switch, Slider, Toggle(+Group), Toolbar, Progress, Scroll Area, Avatar, Separator, Toast, Form, OTP Field. (derived from catalogs above)
- Base UI's extras over Radix: Combobox, Autocomplete, Number Field, Drawer, Meter, Checkbox Group, Field/Fieldset, Preview Card, Input, Button. — [Base UI llms.txt](https://base-ui.com/llms.txt); a shadcn discussion notes Base UI has `Select multiple` and non-dialog Combobox/Autocomplete that Radix lacks. — [shadcn Discussion #6248](https://github.com/shadcn-ui/ui/discussions/6248)
- Radix lacks Combobox, date picker, calendar, number field. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)
- Only React Aria among Base UI/Radix/Headless UI has date pickers; React Aria also has Table with column resizing, plus Virtualizer. — [Wingo UI](https://wingo-ui.com/blog/mui-alternatives)
- Base UI stronger on "application chrome" (Menubar, Navigation Menu, Scroll Area, Avatar, OTP Field have no RAC equivalent); React Aria stronger on data/input complexity (dates, colors, tables, trees, lists, tags, DnD). — [Untitled UI](https://www.untitledui.com/blog/base-ui-vs-react-aria)
- Ark/Zag advanced: Color Picker, Date Picker, Image Cropper, Signature Pad, QR Code, Carousel, Splitter, Tour, Floating Panel, Tree View, File Upload, Timer, Marquee. — [Zag llms.txt](https://zagjs.com/llms.txt)

### Inferences
- A defensible "core" tier for a kit: overlay stack (Dialog, Popover, Tooltip, Menu, Select, Combobox, Toast, Drawer), disclosure (Tabs, Accordion, Collapsible), form controls (Checkbox, Radio, Switch, Slider, Number Field, Field/Fieldset/Form wiring), feedback (Progress/Meter), and layout helpers (Separator, ScrollArea, Toolbar).
- Combobox/Autocomplete has moved from "advanced" to table-stakes in 2026 because Base UI, Headless UI, RAC, and Ark all ship it, and its absence from Radix is a leading complaint.

### Gaps
- No source defines "table-stakes" authoritatively; this is inferred from overlap.

## 3. How do they separate behavior from look, and how do apps layer styling?

### Takeaway
All ship zero CSS; they expose state through `data-*` attributes (Radix `data-state`, RAC `data-pressed/selected`, Headless UI `data-focus/hover`, Base UI data attributes), CSS custom properties for geometry, and `className` (or function-valued className in RAC) on every part. Composition models differ: Radix `asChild`, Base UI `render` prop, RAC contexts/slots/render props, Zag prop-getter `api.getXProps()`.

### Cited Findings
- Radix: components "ship without styles… can be styled with any styling solution"; `className` on parts; `asChild` for element control; state in `data-state` attributes and CSS vars. — [Radix intro](https://www.radix-ui.com/primitives/docs/overview/introduction), [Accordion](https://www.radix-ui.com/primitives/docs/components/accordion)
- Base UI: "unstyled, don't bundle CSS, and don't prescribe a styling solution"; Tailwind, CSS Modules, plain CSS, CSS-in-JS. Anatomy via parts (Root/Trigger/Portal/Positioner/Popup/Arrow/Title/Description). Needs `isolation: isolate` on app root for portal stacking; iOS 26 Safari needs `body { position: relative }` for backdrops. — [Base UI About](https://base-ui.com/react/overview/about.md), [Quick start](https://base-ui.com/react/overview/quick-start)
- Base UI composition: `render` prop (via `useRender`, `mergeProps`) rather than `asChild`. — [Base UI llms.txt](https://base-ui.com/llms.txt), [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)
- React Aria: default class names (`.react-aria-DatePicker`), `data-*` state attributes, render props, slots, Tailwind plugin (`pressed:`, `selected:`, `entering:`/`exiting:`), works with styled-components and Panda CSS (`styled(Button, {...})`). Three layers: Components → Contexts → Hooks. — [react-aria.adobe.com](https://react-aria.adobe.com/)
- Headless UI: designed for Tailwind; uses `data-focus`, `data-hover`, `data-open` etc., plus `--button-width` CSS vars; hover/focus detection borrows React Aria hooks. — [headlessui.com](https://headlessui.com/), [v2.0.0 release](https://github.com/tailwindlabs/headlessui/releases/tag/%40headlessui%2Freact%40v2.0.0)
- Zag: "machine APIs are completely unstyled"; each machine is an npm package; adapters per framework; Ark wraps with components and has Styling/Composition/Animation/Forms guides. — [Zag intro](https://zagjs.com/overview/introduction), [Ark llms.txt](https://ark-ui.com/llms.txt)
- shadcn/ui is the dominant styled layer: copies Tailwind components into your repo atop Radix, Base UI (default since 2 Jul 2026 per Dbggr) or React Aria (third base since July). — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/); [Base UI quick start](https://base-ui.com/react/overview/quick-start)
- Presence-based exit animations are a common pain point; Radix Select added presence-based exit animations in 2025/26; RAC has built-in `entering`/`exiting` states; Ark has Presence utility. — [Radix releases](https://www.radix-ui.com/primitives/docs/overview/releases), [React Aria](https://react-aria.adobe.com/), [Ark llms.txt](https://ark-ui.com/llms.txt)

### Inferences
- A StyleObject-first kit can consume any of these: the contract is (a) which element receives className/style, (b) which `data-*` attributes/CSS variables represent state. Zag's prop-getter model and RAC's render props are the most mapping-friendly for non-CSS style systems because state is available as values, not only selectors.
- `asChild` vs `render` vs slot composition are incompatible; a kit that abstracts primitives should own a single "as"/render contract.

### Gaps
- No comparison of CSS-in-JS runtime overhead per library.

## 4. Multi-framework story

### Takeaway
React-only: Radix, Base UI, React Aria/Spectrum, Headless UI (React is current; Vue lagging). Multi-framework: Zag.js/Ark UI (React, Solid, Vue, Svelte; Zag also vanilla). A new Vercel "UI SDK" (beta, Nov 2026) claims React, Vue, Svelte, Solid, Web Components.

### Cited Findings
- Ark UI: React, Solid, Svelte, Vue with parity per page. — [Ark llms.txt](https://ark-ui.com/llms.txt)
- Zag GitHub description: "React, Solid, Vue, Svelte or Vanilla." Intro page says React, Solid, Vue 3 (older copy). — [Zag GitHub](https://github.com/chakra-ui/zag), [Zag intro](https://zagjs.com/overview/introduction)
- Headless UI: React v2 active; Vue package has not released v2 (latest 1.7.x; Unreleased list shows virtual Combobox pending). — [Vue CHANGELOG](https://github.com/tailwindlabs/headlessui/blob/main/packages/@headlessui-vue/CHANGELOG.md)
- Base UI: React only (`@base-ui/react`, React 17+). — [Base UI About](https://base-ui.com/react/overview/about.md)
- React Aria Components: React only; client-only packaging since 1.1 requires a wrapper module under RSC; Base UI/Radix ship `'use client'`. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)
- UI SDK (Vercel Labs) 0.1.0-beta.2 (13 Nov 2026): React, Vue, Svelte, Solid, Web Components; Ark UI is "closest existing rival to its multi-framework pitch". — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)
- Radix is React-only; community ports (Radix Vue / Reka UI, Svelte Bits UI) exist from my background knowledge but I did not source them in this pass.

### Inferences
- If the kit must target more than React, Zag/Ark is the only mature, production-grade choice found; its machine-plus-prop-getter API is the natural fit for adapters.

### Gaps
- Web Components support in Zag/Ark was not verified (Zag mentions Vanilla only).
- Reka UI / Bits UI not researched; no sources collected.

## 5. Known gaps, deprecations, complaints; implications for StyleObject-first kit

### Takeaway
Radix maintenance slowed sharply in 2025–2026; the ecosystem's default (shadcn/ui) moved to Base UI. All headless libs omit data grids, charts and (except RAC/Ark) date/color widgets. These are things a StyleObject-first kit must own or peer with TanStack Table etc.

### Cited Findings
**Radix maintenance**
- Mid-2025 commentary: 549 open issues, 104 open PRs, lost original maintainers, Radix now maintained by WorkOS with limited staffing; shadcn's view: "still mature… battle tested… code doesn't stop working." — [Theo transcript, 2025-06-25](https://rosetta.to/u/t3dotgg/watch-this-if-you-use-shadcn-ui) (commentary, not primary)
- npm: `radix-ui` 1.4.3 on 13 Aug 2025; next stable 1.5.0 on 6 Jun 2026; one maintainer ~83% of 2026 commits; 12 stable versions in 2026 clustered in June, July, October. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/) (self-computed; one other source says 774 open issues and last substantive release Nov 2025, conflicting with the Dbggr timeline — [A2R ADR 011](https://research.a2r.com/en/docs/a2r-workspaces/architecture/adr/011-shadcn-ui), low-quality source)
- Radix releases in June–July 2026 fix React 19.2 issues, Toast/Tooltip/Dialog/Slider/Form bugs, and added controlled Context Menu `open`. — [Radix releases](https://www.radix-ui.com/primitives/docs/overview/releases)
- Specific long-standing bug examples cited in community: tooltip-in-popover auto-open (radix-ui/primitives#2248), Select in forms (#3135). — [shadcn Discussion #6248](https://github.com/shadcn-ui/ui/discussions/6248)
- Radix is the smallest bundle in Dbggr's test (44.7 KB gzip for 7 widgets vs 62.5 KB RAC and 87.3 KB Base UI). — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)

**Base UI**
- Became shadcn/ui default 2 Jul 2026; "Radix is not being deprecated"; migration not drop-in (Select/Combobox/portals differ; `asChild`→`render`; `Content`→`Positioner`+`Popup`; Select.Value shows raw value unless `items` passed). — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/), [shadcn Discussion #6248](https://github.com/shadcn-ui/ui/discussions/6248)
- Package renamed from `@base-ui-components/react` to `@base-ui/react`. — [Base UI About](https://base-ui.com/react/overview/about.md)
- No i18n translation strings shipped; no date/table/tree. — [Untitled UI](https://www.untitledui.com/blog/base-ui-vs-react-aria)
- Largest bundles in Dbggr test; ~19.3M weekly downloads late Sep 2026 (Untitled UI) / 30.3M week to 13 Nov (Dbggr) — differing windows.

**React Aria**
- API diverges (`onPress` vs `onClick`; Trigger/Modal/Dialog composition); bigger conceptual surface; RSC wrapper needed; Toast still "unstable". — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/), [React Aria llms.txt](https://react-aria.adobe.com/llms.txt)
- Names tested screen readers (VoiceOver, JAWS, NVDA, TalkBack); 30+/34 locale bundles. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/), [Untitled UI](https://www.untitledui.com/blog/base-ui-vs-react-aria)
- Independent a11y audit of these libraries 2024–26: none found. — [Dbggr](https://dbggr.dev/articles/headless-react-ui-libraries-compared/)

**Headless UI**
- Narrow catalog, Tailwind-oriented; last React release Apr 2026 (bug fixes only); Vue stuck pre-v2. — [CHANGELOG](https://github.com/tailwindlabs/headlessui/blob/main/packages/%40headlessui-react/CHANGELOG.md), [Vue CHANGELOG](https://github.com/tailwindlabs/headlessui/blob/main/packages/@headlessui-vue/CHANGELOG.md)
- v2 deprecated `RadioGroup.Option` (→ `Radio`) and the `active` prop (→ `focus`). — [v2.0.0 release](https://github.com/tailwindlabs/headlessui/releases/tag/%40headlessui%2Freact%40v2.0.0)

**Zag/Ark**
- Zag introduced to fix useEffect/useMemo orchestration bugs in Chakra UI React and Vue; "state machines" model. — [Zag intro](https://zagjs.com/overview/introduction)
- No community complaints found in sources; not independently analyzed.

**What all leave out (data grid, charts, dates)**
- Headless UI, Radix and Base UI have no data grid/table; recommended pairing is TanStack Table (headless, framework adapters) with own markup. — [Wingo UI](https://wingo-ui.com/blog/mui-alternatives), [TanStack Table docs](https://tanstack.com/table/latest/docs/framework/react/quick-start)
- React Aria has Table (sorting, selection, column resizing) + Virtualizer but "not a full data-grid engine" (per search synthesis; not primary). — [Wingo UI](https://wingo-ui.com/blog/mui-alternatives)
- Charts: none of the six catalogs list charting components (see catalogs above). Absence confirmed by catalog inspection, not by an explicit statement.
- Styling, theming/tokens, icons, and animation (beyond presence/data-attrs) are left to the app; Base UI quick start directs users to shadcn/ui for pre-styled components. — [Base UI quick start](https://base-ui.com/react/overview/quick-start)

### Inferences (for a StyleObject-first kit)
- Own: style contract/tokens, theming, variants, icon system, layout primitives (Stack/Grid/Box), typography, and the mapping from primitive `data-*`/state to StyleObject variants. These are never provided by headless libs.
- Peer (do not rebuild): overlay positioning/focus/dismiss (Floating UI via Base UI/Radix/Ark), a11y-heavy widgets (Combobox, Menu, Date/Calendar, Select), i18n/calendars, data tables via TanStack Table, virtualization (TanStack Virtual / RAC Virtualizer), charts via a separate lib.
- Radix is a risk for new dependencies (maintenance cadence); Base UI is the momentum choice for React; React Aria is the choice if dates/tables/i18n are required; Ark/Zag if multi-framework.
- Pick one composition contract (`render`/`asChild`/slots) at the kit boundary to insulate against swapping the underlying primitive.

### Gaps
- No evidence gathered on GitHub star counts (the GitHub fetch tool returned zeros) or on Ark/Zag release cadence beyond "20 releases in 2026".
- Reka UI / Bits UI / Melt UI (Vue/Svelte ports) and Web Components-native headless libs (e.g., Shoelace/Web Awesome — styled) not researched.
- Source reliability caution: Dbggr and Untitled UI figures (bundle sizes, downloads, commit shares) are self-measured by third parties; Untitled UI sells React Aria-based kits; Wingo UI is a vendor.
