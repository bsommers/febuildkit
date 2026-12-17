# Optional peers

framekit is a **UI widget / surface kit**. Heavy domain engines stay optional.

## lumagrid (charts & graphs)

- Repo: https://github.com/bsommers/lumagrid  
- Role: plugin-based data viz (native SVG + D3/Recharts/Nivo/network adapters), transform layer, conformance kit.  
- Bridge: `framekit/peers` → `framekitThemeToLumagrid(theme)` maps `FramekitTheme` into a lumagrid-shaped theme bag without importing lumagrid.  
- Rule: do **not** vendor chart renderers into framekit. Apps depend on both packages when they need charts + UI widgets on one token set.

## TanStack Table (grids)

Recommended headless grid engine for data tables that outgrow `DataTable` StyleObject chrome. Style cells with `framekit/widgets`; behavior from TanStack.

## @ark-ui/{react,vue,solid}

Optional upgrade path when headless stubs are not enough (focus trap, combobox keyboard). See [HEADLESS.md](./HEADLESS.md).

## Chakra / Park UI

Look bridges only — tokens remain in framekit. See [STACK.md](./STACK.md).
