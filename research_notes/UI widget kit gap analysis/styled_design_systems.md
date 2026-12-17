# Styled / themeable / copy-paste UI kits and design systems (2024–2026)

## Q1. What widget categories do these kits emphasize, and which components are near-universal vs niche?

### Takeaway
All kits cover forms, overlays, navigation, feedback, data display and layout. Chakra v3 (Ark/Zag-based) and Mantine go widest, with date, color, file, tree, tour and rich-text widgets. shadcn/ui is the narrowest core catalog, and its registry directory extends it. Fluent 2 and MUI Material focus on the enterprise/Material core set.

### Cited Findings
**shadcn/ui** (copy-paste; catalog page, Dec 2026)
- Component list: Accordion, Alert, Alert Dialog, Aspect Ratio, Attachment, Avatar, Badge, Breadcrumb, Bubble, Button, Button Group, Calendar, Card, Carousel, Chart, Checkbox, Code Block (new), Collapsible, Combobox, Command, Context Menu, Data Table, Date Picker, Dialog, Direction, Drawer, Dropdown Menu, Empty, Field, Hover Card, Input, Input Group, Input OTP, Item, Kbd, Label, Marker, Menubar, Message, Message Scroller, Native Select, Navigation Menu, Pagination, Popover, Progress, Questionnaire, Radio Group, Resizable, Scroll Area, Select, Separator, Sheet, Sidebar, Skeleton, Slider, Spinner, Switch, Table, Tabs, Textarea, Toast, Toggle, Toggle Group, Tooltip, Trace (new), Typography. — [shadcn components](https://ui.shadcn.com/docs/components)
- The page points to a "registry directory for community-maintained components" for anything missing. — [shadcn components](https://ui.shadcn.com/docs/components)
- Recent additions are AI/chat-oriented (Attachment, Bubble, Message, Message Scroller, Trace, Questionnaire, Code Block) alongside classic widgets. — [shadcn components](https://ui.shadcn.com/docs/components)
- Notable composites: Sidebar (with its own tokens), Chart (with `chart-1..5` tokens), Data Table, Command, Resizable, Input OTP, Direction (RTL provider). — [shadcn theming](https://ui.shadcn.com/docs/theming), [shadcn components](https://ui.shadcn.com/docs/components)

**Chakra UI v3** (npm library; docs overview)
- It lists roughly 110 items, including non-visual helpers. Forms: Checkbox, Checkbox Card, Radio, Radio Card, Switch, Slider, Segmented Control, Number Input, Password Input, Pin Input, Tags Input, Editable, Field, Fieldset, File Upload, Select, Native Select, Combobox, Listbox, Color Picker, Date Input, Date Picker, Rating, Rich Text Editor (Tiptap), Clipboard. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)
- Overlay/disclosure: Dialog, Drawer, Popover, Hover Card, Tooltip, Toggle Tip, Menu, Command, Floating Panel, Tour, Action Bar, Toast, Overlay Manager. Navigation: Breadcrumb, Pagination, Navigation Menu, Steps, Tabs-like, Link, Skip Nav, Tree View. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)
- Data display: Table, DataList, Stat, Status, Tag, Badge, Timeline, Progress, Progress Circle, Calendar, Carousel, Marquee, QR Code, Code Block, Format Byte, Format Number, Empty State, Avatar, Skeleton. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)
- Layout primitives are first-class: Box, Flex, Grid, SimpleGrid, Stack, Wrap, Center, AbsoluteCenter, Container, Float, Bleed, Group, Splitter. Utilities: Portal, Presence, For, Show-style conditionals, Client Only, Environment Provider (iframes, Shadow DOM, Electron), Locale Provider, Theme (force light/dark subtree), Visually Hidden. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)

**Mantine** (npm library)
- Site claims "more than 120 customizable components and 70 hooks", plus extensions: rich text editor (TipTap), notifications system, Spotlight (Ctrl+K command palette), Embla carousel, charts, modals manager, dates. — [Mantine home](https://mantine.dev/)
- Separate `@mantine/form` (useForm, 6.3kb min+gz, zod/schema validation, nested/list values) and Mantine UI (120+ premade responsive blocks, free). — [Mantine home](https://mantine.dev/)
- Combobox is a composable primitive used to build Select, MultiSelect, Autocomplete, TagsInput, creatable select, and transfer-list-like patterns. — [Mantine home](https://mantine.dev/)
- Stepper (with `Stepper.Completed`) is part of core. — [Mantine core](https://mantine.dev/core/package/)
- Theme-aware components include ActionIcon, Alert, Avatar, Badge, Button, Chip, NavLink, ThemeIcon, Checkbox, Radio, Tabs, SegmentedControl, Stepper, Pagination, Progress, Indicator, Timeline, Spotlight and date components. — [Mantine theme object](https://mantine.dev/theming/theme-object/)

**MUI Material** (npm library; all-components page, grouped)
- Inputs: Autocomplete, Button, Button Group, Checkbox, FAB, Radio Group, Rating, Select, Slider, Switch, Text Field, Transfer List, Toggle Button. — [MUI components](https://mui.com/material-ui/all-components/)
- Data display and feedback: Avatar, Badge, Chip, Divider, Icons, List, Table, Tooltip, Typography; Alert, Backdrop, Dialog, Progress, Skeleton, Snackbar. — [MUI components](https://mui.com/material-ui/all-components/)
- Surfaces and navigation: Accordion, App Bar, Card, Paper, Bottom Navigation, Menu, Image List. The list was truncated in the fetch, so Tabs, Drawer, Stepper, Pagination, Breadcrumbs etc. were not verified. — [MUI components](https://mui.com/material-ui/all-components/)
- MUI says it uses Material Design as a reference "where practical" and does not implement every spec. Guideline-mapping labels (MD1/MD2/"No guidelines") appear per component. — [MUI components](https://mui.com/material-ui/all-components/)
- Date pickers, DataGrid and charts are separate MUI X packages. I found no cited source for this in this session; see Gaps.

**Fluent 2 / Fluent UI React v9** (npm library)
- Official Fluent 2 React page lists: Accordion, Avatar, Avatar group, Badge, Breadcrumb, Button, Card, Carousel, Checkbox, Combobox, Dialog, Divider, Drawer, Dropdown, Field, Fluent provider, Icon, Image, Info label, Input, Label, Link, List, Menu, Message bar, Nav, Persona, Popover, Progress bar, Radio group, Rating, Searchbox, Select, and more (truncated). — [Fluent 2 React](https://fluent2.microsoft.design/components/web/react/)
- A search synthesis, not directly verified on the page, adds Skeleton, Slider, SpinButton, Spinner, Switch, TabList, Tag, Text, Textarea, Toast, Toolbar, Tooltip, Tree. — [Fluent 2 React via search synthesis](https://fluent2.microsoft.design/components/web/react/)
- Distinctive enterprise widgets: Persona, Avatar group, Info label, Message bar, Nav, Toolbar, SpinButton, Tree. — [Fluent 2 React](https://fluent2.microsoft.design/components/web/react/)

**Park UI** (copy-paste, built on Ark UI and Panda CSS)
- Park UI says it has "a large collection of components" built on Ark UI. I could not retrieve its component index because the fetch timed out. — [Park UI introduction](https://park-ui.com/docs/introduction)
- Its docs say it ships a Figma Kit. — [Park UI introduction](https://park-ui.com/docs/introduction)

**Ant Design**
- The overview page returned no component list when fetched (the page is JS-rendered). A version string of 6.4.0 and a ProForm mention appeared. — [Ant overview](https://ant.design/components/overview/)

**Adoption**
- State of React 2025: MUI has 57.2% "used it" and shadcn/ui 56.1%. shadcn/ui rose from 20% to 56% in two years. — [State of React 2025 libraries](https://2025.stateofreact.com/en-US/libraries/)
- The UI-library page also lists Ant Design, Chakra UI, Headless UI, Radix, React Bootstrap, React Aria, Mantine, Magic UI and HeroUI. It says the average respondent has used 2.3 libraries, and that a large share use none. — [State of React 2025 UI libraries](https://2025.stateofreact.com/en-US/libraries/component-libraries/)
- Base UI is described as a notable headless entrant, with many Radix veterans on the team. Free-text mentions included Fluent UI, Ark UI, daisyUI and PrimeReact. — [State of React 2025 UI libraries](https://2025.stateofreact.com/en-US/libraries/component-libraries/)

### Inferences
- Near-universal core, appearing in at least shadcn, Chakra, Fluent and MUI (and Mantine per its feature claims): Button, Input/Text field, Textarea, Checkbox, Radio group, Switch, Select, Slider, Dialog, Popover, Tooltip, Menu, Tabs, Accordion, Avatar, Badge, Card, Table, Progress, Skeleton, Spinner, Toast/Snackbar, Breadcrumb, Pagination, Divider/Separator, Alert/Message bar, Carousel (Fluent, Chakra, shadcn, Mantine ext).
- Common but not universal: Combobox/Autocomplete, Drawer/Sheet, Calendar/Date Picker, Command palette, Navigation Menu, Sidebar, Stepper/Steps, Tree, Rating, Number input/SpinButton, Field wrapper (shadcn, Chakra, Fluent all have a Field).
- Niche or differentiating: Tour, Floating Panel, Splitter/Resizable, Color Picker, QR Code, Marquee, Rich Text Editor, Timeline, Transfer List, Persona, Kbd, Clipboard, File Upload, Tags Input, OTP/Pin Input, chat/AI blocks (shadcn).
- Chakra v3 and shadcn both treat layout primitives differently: Chakra ships them as components, while shadcn leaves layout to Tailwind classes. The shadcn list has no Box/Stack/Grid.
- A StyleObject kit probably gets the most value from the "common but not universal" tier. Those are widgets where behavior and a11y are hard, such as Combobox, Calendar, Command and Tree.

### Gaps
- Ant Design's full component list and Mantine's per-component list were not retrieved; JS-rendered pages returned little.
- Park UI's component index was not retrieved (fetch timeout).
- I did not find the rest of MUI's list (Tabs, Drawer, Stepper, etc.) in this session, and I have no cited source for MUI X.
- No per-widget usage-frequency data exists in State of JS/React beyond library-level usage.

## Q2. How do theming and token systems work (CSS vars, recipes, Tailwind, Panda)?

### Takeaway
There are five models. Semantic CSS variables plus Tailwind `@theme inline` (shadcn). A Panda-style token/recipe `system` (Chakra v3, Park UI). A JS theme object with CSS variables and class overrides (Mantine). A seed→map→alias token derivation with algorithms (Ant). Typed token objects compiled to CSS vars through Griffel (Fluent). MUI sits between a JS theme and CSS variables.

### Cited Findings
**shadcn/ui**
- Semantic CSS variables such as `background`, `foreground`, `primary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `chart-1..5` and sidebar tokens. They are defined in `:root` and `.dark`, then exposed to Tailwind with `@theme inline`. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Naming convention: surface token plus `-foreground` pair (`primary` / `primary-foreground`). — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Colors are in OKLCH. `--radius` is the single base from which `radius-sm` … `radius-4xl` are derived with `calc()`. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Dark mode overrides the same tokens under `.dark`, with a custom variant `@custom-variant dark (&:is(.dark *))`. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Base colors: Neutral, Stone, Zinc, Mauve, Olive, Mist, Taupe. `components.json` has `style` (e.g. `base-nova`), `tailwind.cssVariables`, `baseColor`. A non-variable mode emits raw Tailwind utilities like `bg-zinc-950 dark:bg-white`, and is an install-time choice. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Presets: `shadcn init --preset`, `shadcn apply <code> --only theme|font`, and `shadcn preset decode/resolve/url/open`. A visual builder, shadcn/create, generates presets. — [shadcn CLI](https://ui.shadcn.com/docs/cli), [shadcn theming](https://ui.shadcn.com/docs/theming)

**Chakra UI v3**
- Built around the Panda CSS API: `defineConfig` → `createSystem(defaultConfig, config)` → `<ChakraProvider value={system}>`. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- Theme keys: `breakpoints`, `keyframes`, `tokens`, `semanticTokens`, `textStyles`, `layerStyles`, `animationStyles`, `recipes`, `slotRecipes`. Config also has `cssVarsRoot`, `cssVarsPrefix`, `globalCss`, `preflight` (with a scope option), `conditions` (custom selectors and container queries) and `strictTokens`. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- Tokens compile to CSS vars (`var(--chakra-colors-red-200)`). Semantic tokens always resolve to a CSS var, because their value changes with the theme. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- The `system` is a "framework-agnostic JavaScript styling engine". It exposes `css()` (style object → CSS object, e.g. for emotion), `cva`, `sva` (slot recipes), `splitCssProps`, `isValidProperty` and `breakpoints.up/down/only`. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- `typegen` CLI generates token types. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- v2→v3 changes: removed `@emotion/styled` and `framer-motion`, kept `@emotion/react`; added a snippets CLI (`npx @chakra-ui/cli snippet add`); replaced the `as` prop with `asChild`; removed `ColorModeProvider`/`useColorMode` in favour of `next-themes`. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)
- v3 Modal is now compound `Dialog` with `Dialog.Positioner` plus a Portal. AlertDialog becomes `Dialog` with `role=alertdialog`. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)

**Park UI**
- Panda preset extension. Uses Radix Colors: 12 shades per mode (24 total) instead of 50–950. One accent plus one gray, chosen at `init`; added later with `npx @park-ui/cli add teal`. — [Park UI theming](https://park-ui.com/docs/theming)
- Five shared variants: `solid`, `subtle`, `surface`, `outline`, `plain`. Primary components (Button, Input, Select) and secondary components (Badge, Checkbox, Switch) share heights per size. A `md` Button and a `md` Input are both 40px. — [Park UI theming](https://park-ui.com/docs/theming)
- Nested radius tokens `l1`, `l2`, `l3`. — [Park UI theming](https://park-ui.com/docs/theming)
- Ark UI recommends Panda `defineSlotRecipe` with `accordionAnatomy.keys()` slots, and Panda conditions like `_open`. For Tailwind it recommends `data-[state=open]:`. — [Ark UI styling](https://v4.ark-ui.com/react/docs/guides/styling)

**Mantine**
- A `MantineTheme` object (colors with 10 shades, `primaryColor`, `primaryShade {light, dark}`, `radius`, `defaultRadius`, `spacing`, `fontSizes`, `breakpoints`, `shadows`, `headings`, `focusRing: auto|always|never`, `cursorType`, `respectReducedMotion` default `false`, `components`, `other`). `createTheme` and `mergeThemeOverrides` produce deep-merged overrides. — [Mantine theme object](https://mantine.dev/theming/theme-object/)
- `autoContrast` plus `luminanceThreshold` (default 0.3) auto-pick light/dark text on filled variants. `variantColorResolver` customizes how colors apply per variant. — [Mantine theme object](https://mantine.dev/theming/theme-object/)
- `theme.components` sets per-component `defaultProps`, `classNames` and `styles` (the Styles API). `focusClassName` and `activeClassName` override focus/active styling globally. — [Mantine theme object](https://mantine.dev/theming/theme-object/)
- Styling is native `.css` files with no runtime. `postcss-preset-mantine` gives `@mixin light`, `@mixin dark` and `@mixin rtl`. Styling hooks are `data-*` attributes (`data-disabled`, `data-position`) and CSS vars like `--mantine-radius-xl`. — [Mantine home](https://mantine.dev/)
- It says it is compatible with Emotion, Vanilla Extract, Sass or any other styling solution. — [Mantine home](https://mantine.dev/)

**MUI Material**
- `ThemeProvider` plus `createTheme`. CSS theme variables are opt-in via `cssVariables`, and expose `theme.vars`. — [MUI CSS variables](https://mui.com/material-ui/customization/css-theme-variables/overview/)
- Benefits: no dark-mode SSR flicker, unlimited color schemes beyond light/dark, cross-tab sync, and debuggable tokens. Trade-offs: larger HTML, longer FCP, shorter TTI for dark mode. — [MUI CSS variables](https://mui.com/material-ui/customization/css-theme-variables/overview/)
- `theme.applyStyles('dark', …)` replaces `theme.palette.mode` checks. It works with Pigment CSS, MUI's zero-runtime CSS-in-JS. With `cssVariables: true` its styles have higher specificity than plain styles. — [MUI dark mode](https://mui.com/material-ui/customization/dark-mode/)

**Ant Design**
- Theme via `ConfigProvider theme={{ token, algorithm, components, cssVar, hashed, zeroRuntime, inherit }}`. — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- Three-layer derivation: Seed Token → Map Token (derived by algorithm) → Alias Token. Algorithms are `defaultAlgorithm`, `darkAlgorithm` and `compactAlgorithm`, composable as an array (e.g. dark + compact). — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- Component tokens override only global tokens by default. In v5.8+ they can opt into algorithms. Nested `ConfigProvider` gives local themes that inherit from the parent. `zeroRuntime` (v6.0.0+) stops runtime style generation. — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- Static methods (`message.xxx`, `Modal.xxx`) do not pick up `ConfigProvider` context. You need `useModal` or the `App` component. — [Ant customize theme](https://ant.design/docs/react/customize-theme)

**Fluent 2**
- Styles are written as CSS-in-JS with Griffel (`makeStyles`). `FluentProvider theme={webLightTheme}` injects CSS variables, and `tokens.*` resolve to `var(--…)`. — [Fluent 2 develop](https://fluent2.microsoft.design/get-started/develop/), [Fluent design tokens](https://github.com/microsoft/fluentui/blob/master/docs/architecture/design-tokens.md)
- Token categories: color, spacing (vertical/horizontal), border radius, font, line height, stroke, shadow, duration and easing curves. Themes: `webLightTheme`, `webDarkTheme`, `teamsLightTheme`, `teamsDarkTheme`, `teamsHighContrastTheme`. — [Fluent design tokens](https://github.com/microsoft/fluentui/blob/master/docs/architecture/design-tokens.md)
- Fluent's repo rule says hard-coded values "break theming, high contrast mode, and dark mode". — [Fluent design tokens](https://github.com/microsoft/fluentui/blob/master/docs/architecture/design-tokens.md)

### Inferences
- The industry is converging on CSS custom properties as the runtime contract (shadcn, Chakra, Park, Mantine, MUI opt-in, Ant cssVar, Fluent). The authoring layer varies: Tailwind classes, Panda recipes, CSS modules, or JS objects.
- Recipes with slots (Chakra `sva`, Panda `defineSlotRecipe`) are the clearest precedent for a "StyleObject per part, per variant" model.
- Ant's seed→map→alias derivation and Park's shared sizing/variant contract address consistency in different ways. A small kit can copy Park's contract without the algorithm machinery.
- shadcn's `foreground` pairing and Mantine's `autoContrast` are cheap, high-value contrast guardrails.

### Gaps
- Chakra token categories in detail (e.g. `recipes` examples) and Ant's `cssVar` option defaults were not read in full.
- No source in this session on Tailwind-only kits (e.g. daisyUI, HeroUI).

## Q3. Which features beyond components matter (CLI, blocks, dark mode, RTL, density, motion)?

### Takeaway
shadcn's differentiator is distribution and tooling: a CLI plus a registry, presets, migrations and RTL transforms. Mantine's is a full toolkit of hooks, form library and blocks. MUI and Ant stress SSR-safe color schemes and density algorithms. Fluent stresses high-contrast themes and tokens.

### Cited Findings
**Copy-paste vs npm model**
- shadcn/ui and Park UI distribute source code. Park says it takes "a different approach from traditional component libraries by distributing components as source code rather than shipping them as an NPM package", via a CLI or copy from the docs. — [Park UI introduction](https://park-ui.com/docs/introduction)
- shadcn CLI commands: `init`, `add` (with `--dry-run`, `--diff`, `--view`), `apply`, `preset`, `view`, `search`/`list`, `build`, `docs`, `info`, `migrate`, `eject`. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- `init` supports templates (next, vite, start, react-router, laravel, astro), a base choice (`base`, `radix`, `aria`), `--rtl`, `--monorepo`, `--pointer` and `--css-variables`. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- shadcn registries: `shadcn build` reads `registry.json` and emits JSON to `public/r`. Namespaced registries are addressed like `@acme/auth` and `@v0/dashboard`. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- `eject` inlines `shadcn/tailwind.css` and removes the `shadcn` dependency. The docs say it is irreversible. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- Migrations: `cn`, `icons` (lucide, tabler, hugeicons, phosphor, remixicon, radix), `base-color`, `radix` (to unified `radix-ui` package), `rtl`. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- Park UI CLI: `npx @park-ui/cli init` and `add <component>` (also color palettes); Lucide icons by default. — [Park UI installation](https://park-ui.com/docs/installation)
- Chakra v3 is an npm library with a CLI `snippet add` for copy-in compositions (e.g. Provider, color mode). That makes it a hybrid. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)
- Mantine, MUI, Ant and Fluent are npm-library models. Mantine says it has docs `llms.txt`, agent skills and an MCP server. MUI has a "theming agent skill". — [Mantine home](https://mantine.dev/), [MUI CSS variables](https://mui.com/material-ui/customization/css-theme-variables/overview/)

**Dark mode / color-scheme**
- shadcn: `.dark` class override. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- MUI: the `colorSchemes` API gives automatic system-preference switching, cross-tab sync, optional disabling of transitions on change (`disableTransitionOnChange`), `defaultMode` (`light`/`dark`/`system`), pluggable `storageManager`, and `InitColorSchemeScript` against SSR flicker. `mode` is `undefined` on first render to avoid hydration mismatch. — [MUI dark mode](https://mui.com/material-ui/customization/dark-mode/)
- MUI says to test with emulated `prefers-color-scheme`. — [MUI dark mode](https://mui.com/material-ui/customization/dark-mode/)
- Mantine: `defaultColorScheme="dark"` on the provider, `useMantineColorScheme`, and `primaryShade` per scheme. — [Mantine home](https://mantine.dev/), [Mantine theme object](https://mantine.dev/theming/theme-object/)
- Chakra v3 uses `next-themes`, and has a `Theme` component to force light or dark on a subtree. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration), [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)
- Fluent has separate dark and high-contrast (Teams) themes. — [Fluent design tokens](https://github.com/microsoft/fluentui/blob/master/docs/architecture/design-tokens.md)
- I found no cited use of the CSS `color-scheme` property or `light-dark()` in these docs. See Gaps.

**RTL / direction**
- shadcn: `rtl: true` in `components.json`; the CLI converts `left-*`/`right-*` to `start-*`/`end-*`, flips supported icons with `rtl:rotate-180`, and maps animations (`slide-in-from-right` → `slide-in-from-end`). A `Direction` component and `DirectionProvider` exist. Auto-transform works only for the new styles (`base-nova`, `radix-nova`). — [shadcn RTL](https://ui.shadcn.com/docs/rtl)
- shadcn notes a known `tw-animate-css` problem with logical slide utilities. The workaround is to pass `dir` to portal content (`PopoverContent dir="rtl"`). — [shadcn RTL](https://ui.shadcn.com/docs/rtl)
- Mantine: `@mixin rtl` in PostCSS. Chakra: `Locale Provider`. — [Mantine home](https://mantine.dev/), [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)

**Density / size**
- Ant has a `compactAlgorithm`, composable with dark. — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- Park UI has standardized size scales (xs–2xl), with matched heights across components. — [Park UI theming](https://park-ui.com/docs/theming)
- MUI: no dense-mode source retrieved. See Gaps.

**Motion**
- Mantine has `respectReducedMotion` in the theme, default `false`. — [Mantine theme object](https://mantine.dev/theming/theme-object/)
- Chakra v3 has `Presence` for enter/exit animation, plus `keyframes` and `animationStyles` in the theme. It dropped `framer-motion`. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview), [Chakra theming](https://www.chakra-ui.com/docs/theming/overview), [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)
- Fluent exposes `duration*` and `curve*` tokens. — [Fluent design tokens](https://github.com/microsoft/fluentui/blob/master/docs/architecture/design-tokens.md)
- MUI can disable transitions on color-scheme switch. — [MUI dark mode](https://mui.com/material-ui/customization/dark-mode/)

**Focus / a11y**
- Mantine `focusRing: auto` (keyboard-only, `:focus-visible`), plus `focusClassName`. — [Mantine theme object](https://mantine.dev/theming/theme-object/)
- Chakra: `Skip Nav Link`, `Visually Hidden`. — [Chakra components](https://www.chakra-ui.com/docs/components/concepts/overview)
- shadcn's `ring` token drives focus rings. — [shadcn theming](https://ui.shadcn.com/docs/theming)

**Dialog (Modern Web Guidance angle)**
- Chakra v3 Dialog is compound (`Root/Backdrop/Positioner/Content/Header/Body/Footer/CloseTrigger`) with `role=alertdialog` for destructive confirmations, and `initialFocusEl`. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)
- shadcn separates Dialog, Alert Dialog, Drawer and Sheet. — [shadcn components](https://ui.shadcn.com/docs/components)
- Fluent: "A dialog is a supplemental surface… require someone to take an action"; Drawer is a distinct edge-sliding surface. — [Fluent 2 React](https://fluent2.microsoft.design/components/web/react/)
- Ant: static `Modal.xxx` methods lose React context, so Ant recommends `useModal` or `App`. — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- None of the fetched docs say whether their dialog is built on the native `<dialog>` element. I did not verify this.

**Blocks / templates**
- Mantine UI offers 120+ free premade components/blocks. shadcn registries expose dashboard/auth blocks via `@v0/dashboard`-style names. — [Mantine home](https://mantine.dev/), [shadcn CLI](https://ui.shadcn.com/docs/cli)
- Park UI offers a Figma Kit. — [Park UI introduction](https://park-ui.com/docs/introduction)

### Inferences
- shadcn's real moat is distribution and AI-oriented tooling (CLI `docs`, `view`, `search`, presets and a registry protocol), not the widget set.
- Logical properties and direction-aware animation are the cheapest RTL strategy. shadcn's `tw-animate-css` issue shows that portals and animations are where RTL breaks.
- Reduced-motion is weakly handled by the kits surveyed. Only Mantine documents an opt-in (default off), so a kit that defaults to honouring `prefers-reduced-motion` would be ahead.
- Preset codes, `apply --only theme` and `eject` are good precedents for adapter swap and theme portability.

### Gaps
- No evidence on `prefers-reduced-motion` in shadcn, Chakra, MUI, Ant or Fluent docs (not found in fetched pages).
- No evidence on `color-scheme` CSS property or `light-dark()` usage in any kit.
- No evidence on native `<dialog>` / Popover API / `inert` usage in any kit's current implementation.
- shadcn blocks and templates page was not fetched. Ant density beyond `compactAlgorithm` and MUI density were not verified.

## Q4. What would a StyleObject + multi-adapter kit learn from them without becoming a second MUI?

### Takeaway
Copy the contracts, not the catalog size. Use a small semantic token set with foreground pairing, shared size and variant scales, slot-based style objects, and a registry or preset flow for distribution. Avoid MUI's accumulated surface: a theme object that controls everything, per-component `styleOverrides`, and a very large catalog.

### Cited Findings
- shadcn expresses its whole theme as about 18 semantic token pairs plus one radius base. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- Chakra's `system` is "framework-agnostic" and can emit CSS objects for emotion/styled-components via `system.css()`, which is a direct precedent for a style-object-to-adapter model. — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview)
- Chakra and Ark's slot recipes plus anatomy are the closest match to "StyleObject per part". — [Chakra theming](https://www.chakra-ui.com/docs/theming/overview), [Ark UI styling](https://v4.ark-ui.com/react/docs/guides/styling)
- Park UI separates headless behavior (Ark) from styling (Panda recipes). The same behavior layer works across several JS frameworks. — [Park UI introduction](https://park-ui.com/docs/introduction)
- Mantine accepts Emotion, Vanilla Extract, Sass and other styling solutions on top of its native CSS. — [Mantine home](https://mantine.dev/)
- shadcn lets you pick a base (`base`, `radix`, `aria`) at `init`, which is a behavior-adapter choice. — [shadcn CLI](https://ui.shadcn.com/docs/cli)
- MUI's cost of generality shows up in docs: a separate `palette` API versus `colorSchemes`, `applyStyles` specificity pitfalls under `cssVariables: true`, and an SSR size/FCP trade-off. — [MUI dark mode](https://mui.com/material-ui/customization/dark-mode/), [MUI CSS variables](https://mui.com/material-ui/customization/css-theme-variables/overview/)
- Ant's static methods losing context is a cautionary example of imperative overlay APIs. — [Ant customize theme](https://ant.design/docs/react/customize-theme)
- Chakra's v3 migration removed emotion/framer-motion dependencies and moved color mode to `next-themes`, in an effort to reduce built-in surface. — [Chakra migration](https://www.chakra-ui.com/docs/get-started/migration)

### Inferences
- Do: semantic token pairs with a CSS-variable output; a shared size and variant contract (Park-style five variants); slot/anatomy-keyed StyleObjects; adapters for Tailwind classes, plain CSS/data-attributes, and Panda-like recipes; a CLI that can emit or eject; RTL via logical properties from day one; contrast helpers.
- Do not: build a runtime theme object that must know every component (Mantine `components`/MUI `styleOverrides`), ship algorithmic palette derivation (Ant), or chase catalog parity with MUI X or Mantine extensions.
- Prioritize the hard-behavior tier from Q1 (combobox, calendar, command, tree, dialog/drawer stack) before niche widgets.
- Modern Web Guidance items to define explicitly, since the kits do not document them: native `<dialog>` and Popover API usage, `prefers-reduced-motion` defaulting to on, and `color-scheme` / `light-dark()` as the dark-mode mechanism.

### Gaps
- These are design inferences, not sourced claims. No primary source in this session addresses StyleObject-style multi-adapter design directly.
- Chakra v2's pre-v3 theming was not covered. No data on bundle-size or runtime-cost comparisons was gathered.
