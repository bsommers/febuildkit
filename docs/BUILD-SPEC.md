# framekit: consolidated build specification

> **Status:** draft for refinement — first transcribed from scan photos in `raw/` (2026-12-16); gaps filled from `src/` and `tests/` (2026-12-25).  
> **Reference rule:** where the scans were incomplete or stale, the values here describe the current code. The commit the scans named as authoritative (`a2bad1b`) is not in this repository.  
> **Other entry points** (`widgets`, `headless`, `vue`, `solid`, `peers`) are specified in §17.  
> **Section 14** puzzle pieces are implemented (`puzzleMask`, `shape: "puzzle"`, React/Chakra `PuzzlePiece`). The mask and `PuzzlePiece` share one bezier outline whose body is inset `PUZZLE_INSET` (19%) on every side.

This is a single rebuild contract for **framekit**: a framework-agnostic shape + surface styling engine for front-end cards, chips, badges, tickets, coupons, breadcrumbs, panels, dividers, and other framed visuals — with React and Chakra UI v3 adapters, brand themes, a live gallery, and a starter-pack scaffolder.

Each section is the contract (names, types, values, behaviour) plus the acceptance tests that prove it.

---

## 0. Goals and non-goals

### Goals

1. **One source of truth:** every shape, variant, elevation, and tone is a single data entry in `src/core`. React, Chakra, types, gallery, and tests all derive from it. Adding a shape or variant means adding one entry.
2. **Framework-agnostic core output:** a flat CSS-in-JS object (`StyleObject`) usable as a React `style`, Emotion/styled-components object, Vue `:style`, Chakra style object, or (via `toCssText`) a plain CSS declaration string.
3. **Static-system compatible:** geometry and shadows driven by CSS custom properties (`--fk-*`), so the same definitions work in a precompiled recipe (Chakra) or plain CSS.
4. **Safe by default:** every caller-supplied value interpolated into CSS is validated; no name lookup may resolve to an `Object.prototype` member.
5. **Accessible brand themes:** every tone pair is WCAG-contrast-checked (≥ 4.5) by tests.
6. **Ships ESM + CJS + `.d.ts`** for every entry point (plain JS users get autocomplete).

### Non-goals

- No runtime CSS-in-JS engine of its own
- No layout primitives (grid/stack)
- No animation library
- No dark-mode logic in the React adapter (caller supplies dark tones; Chakra gets dark mode via semantic tokens)

---

## 1. Package layout and entry points

**package.json**

- `name`: `"@bsommers/framekit"`
- `type`: `"module"`
- `private`: omitted (`publishConfig.access = "public"`)
- `sideEffects`: `["**/*.css"]`

```
src/core/          framework-free engine          → "@bsommers/framekit"
  types.ts tokens.ts shapes.ts variants.ts
  frame.ts divider.ts puzzle.ts themes.ts css.ts index.ts
src/react/         React bindings ("use client")  → "@bsommers/framekit/react"
  components.tsx context.tsx index.ts
src/chakra/        Chakra v3 bindings ("use client") → "@bsommers/framekit/chakra"
  recipe.ts theme.ts components.tsx index.ts
src/styles.css     optional hover/focus CSS       → "@bsommers/framekit/styles.css"
tests/             vitest (jsdom)
examples/          react-ts, react-js, chakra, vanilla, playground (Vite gallery)
starter/           starter-pack templates + common repo files
scripts/           copy-styles.mjs, create-app.sh, test-starter.sh, publish-pages.sh
docs/              user + API docs
```

### Exports map

Each JS entry: `import` → `.js` / `.d.ts`, `require` → `.cjs` / `.d.cts`.

| Subpath | Built from | Notes |
| --- | --- | --- |
| `.` | `src/core/index.ts` → `dist/index.*` | no React, no `"use client"` |
| `./react` | `src/react/index.ts` → `dist/react.*` | re-exports **all of core** too |
| `./chakra` | `src/chakra/index.ts` → `dist/chakra.*` | |
| `./styles.css` | `src/styles.css` → `dist/styles.css` | copied by `scripts/copy-styles.mjs` (Node, not `cp` — Windows-safe) |
| `./package.json` | | |

**Peer dependencies** (all `optional: true`):

- `react >= 18`
- `react-dom >= 18`
- `@chakra-ui/react >= 3`
- `@emotion/react >= 11`

**Runtime dependencies:** none.

**Node:** `.nvmrc = 24`; `devEngines.runtime = ^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` (`onFail: warn`).

---

## 2. Core types (`src/core/types.ts`)

```ts
type StyleObject = Record<string, string | number | undefined>; // camelCase props + "--custom-props"
type CssLength = string | number; // numbers mean px

interface FrameColors {
  // 9 colour slots every tone provides
  solid: string;    // strong fill (solid / gradient bg)
  contrast: string; // text on solid
  fg: string;       // tinted text (outline / subtle)
  subtle: string;   // faint tinted bg
  muted: string;    // slightly stronger tinted bg
  border: string;   // stroke
  accent: string;   // second gradient stop
  surface: string;  // card/page surface (white in light mode)
  ink: string;      // high-contrast text, brutal borders
}
```

---

## 3. Input safety (`src/core/css.ts`)

Values interpolated into CSS must not add declarations, rules, markup, or resource loads.

```ts
STRUCTURAL = /[;{}<>\\\n\r\f]|\/\*/
RESOURCE   = /\burl\s*\(|\bimage-set\s*\(|\bimage\s*\(|\bexpression\s*\(|@import|javascript:/i
QUOTES     = /["'`]/

isSafeCssValue(v) → !STRUCTURAL && !RESOURCE && !QUOTES
assertSafeCssValue(v, name) → returns v, or throws
  TypeError(`[framekit] Unsafe CSS value for "${name}": …`)
  (also throws if v is not a string)
hasOwn(obj, key) → Object.prototype.hasOwnProperty.call(obj, key)
```

**Rule:** every lookup by name (shape, variant, elevation, tone, radius/space token) goes through `hasOwn`.  
`"toString"`, `"constructor"`, `"__proto__"`, and `"valueOf"` must never resolve to an inherited member.

---

## 4. Tokens (`src/core/tokens.ts`)

| `radii` | value | `space` | value |
| --- | --- | --- | --- |
| `none` | `0px` | `0` | `0px` |
| `sm` | `4px` | `xs` | `4px` |
| `md` | `8px` | `sm` | `8px` |
| `lg` | `12px` | `md` | `16px` |
| `xl` | `16px` | `lg` | `24px` |
| `2xl` | `24px` | `xl` | `32px` |
| `full` | `9999px` | `2xl` | `48px` |

`fromScale(scale, value, name)`: numbers go through `toLength`; own keys of the scale resolve to the token; any other string goes through `toLength` (validated passthrough).

**Built-in `tones`.** Shared slots: `contrast #FFFFFF`, `surface #FFFFFF`, `ink #0F172A`, `subtle #F8FAFC`, `muted #F1F5F9`; `accent` = `solid` unless listed.

| tone | solid | fg | border | accent |
| --- | --- | --- | --- | --- |
| `neutral` | `#334155` | `#334155` | `#CBD5E1` | `#64748B` |
| `primary` | `#2563EB` | `#1D4ED8` | `#93C5FD` | |
| `success` | `#15803D` | `#166534` | `#86EFAC` | |
| `warning` | `#A16207` | `#854D0E` | `#FDE047` | |
| `danger` | `#DC2626` | `#B91C1C` | `#FCA5A5` | |
| `info` | `#0284C7` | `#0369A1` | `#7DD3FC` | |

**`createTone(solid, overrides = {}) → FrameColors`:** validates `solid` and every defined override, then fills `fg`, `border`, `accent` with `solid` and the shared slots above; overrides win.

**`validateToneSlots(colors, toneName)`:** `assertSafeCssValue` on all nine slots.

**Export:** `radii`, `space`, `tones`, `createTone`, `fromScale`, `validateToneSlots`, types `RadiusName`, `SpaceName`, `ToneName`, `TonePalette`.

---

## 5. Shapes (`src/core/shapes.ts`)

```ts
type ShapeKind = "radius" | "clip" | "mask";
interface ShapeDefinition { kind: ShapeKind; description: string; style: StyleObject }

const R = "var(--fk-radius, 8px)";
const C = "var(--fk-cut, 12px)";
```

- **radius** shapes use `border-radius` (every variant works).
- **clip** / **mask** shapes cut off their own border and outer shadow → pair with fill variants (`solid`, `subtle`, `gradient`, `inset`, `glass`).
- `clip(...)` shapes always also set `borderRadius: "0px"`.

| name | kind | style |
| --- | --- | --- |
| `square` | radius | `borderRadius: 0px` |
| `rounded` | radius | `borderRadius: R` |
| `pill` | radius | `borderRadius: 9999px` |
| `oval` | radius | `borderRadius: 50%` |
| `circle` | radius | `borderRadius: 50%`; `aspectRatio: "1 / 1"` |
| `squircle` | radius | `borderRadius: calc(R * 2.5)`; `cornerShape: squircle` |
| `leaf` | radius | `borderRadius: calc(R * 3) 0px` |
| `tab` | radius | `borderRadius: R R 0px 0px` |
| `blob` | radius | `borderRadius: 30% 70% 70% 30% / 30% 30% 70% 70%` |
| `ticket` | mask | see below |
| `puzzle` | mask | `borderRadius: 0px`; `frameStyles` overlays `puzzleMask(edges)` (§14) |
| `chamfer` | clip | polygon: `C 0, calc(100% - C) 0, 100% C, 100% calc(100% - C), calc(100% - C) 100%, C 100%, 0 calc(100% - C), 0 C` |
| `notched` | clip | `0 0, calc(100% - C) 0, 100% C, 100% 100%, 0 100%` |
| `hexagon` | clip | `C 0, calc(100% - C) 0, 100% 50%, calc(100% - C) 100%, C 100%, 0 50%` |
| `diamond` | clip | `50% 0, 100% 50%, 50% 100%, 0 50%` (ignores cut) |
| `parallelogram` | clip | `C 0, 100% 0, calc(100% - C) 100%, 0 100%` |
| `chevron` | clip | `0 0, calc(100% - C) 0, 100% 50%, calc(100% - C) 100%, 0 100%, C 50%` |

### `ticket` (semicircle notches L/R, radius = cut)

```
ticketMask =
  radial-gradient(circle at 0 50%, transparent C, #000 calc(C + 0.5px)),
  radial-gradient(circle at 100% 50%, transparent C, #000 calc(C + 0.5px))

style:
  borderRadius: R
  maskImage: ticketMask
  maskSize: "51% 100%"
  maskPosition: "left center, right center"
  maskRepeat: no-repeat
  + the same four as WebkitMask*
```

**Export:** `shapes`, `type ShapeName = keyof typeof shapes`, `shapeNames` (keys in declaration order, **17 entries** including `puzzle`).

---

## 6. Variants and elevation (`src/core/variants.ts`)

### 6.1 Shadow stacking contract

```ts
SHADOW_STACK = "var(--fk-variant-shadow, 0 0 #0000), var(--fk-elevation-shadow, 0 0 #0000)"
bw(fallback) = `var(--fk-border-width, ${fallback})`
mix(c, pct, other = "transparent") = `color-mix(in srgb, ${c} ${pct}%, ${other})`
type VariantFn = (c: FrameColors) => StyleObject
```

- Variants write only `--fk-variant-shadow`.
- Elevations write only `--fk-elevation-shadow`.
- So `brutal + lg` shows both. **No variant sets `boxShadow` directly.**

### 6.2 Variants (15)

| name | backgroundColor | color | borderColor | extras |
| --- | --- | --- | --- | --- |
| `solid` | solid | contrast | transparent | |
| `subtle` | subtle | fg | transparent | |
| `surface` | subtle | fg | border | `borderWidth: bw(1px)` |
| `outline` | transparent | fg | border | `borderWidth: bw(1px)` |
| `dashed` | transparent | fg | border | `borderStyle: dashed`; `bw(2px)` |
| `dotted` | transparent | fg | border | `borderStyle: dotted`; `bw(3px)` |
| `double` | transparent | fg | border | `borderStyle: double`; `bw(4px)` |
| `ghost` | transparent | fg | transparent | |
| `elevated` | surface | ink | `mix(border,45)` | `--fk-variant-shadow: 0 1px 3px sh(0.14)` (`sh`: §6.3) |
| `inset` | muted | fg | transparent | `--fk-variant-shadow: inset 0 2px 6px mix(ink, 10)` |
| `glass` | `mix(surface,18)` | inherit | `mix(surface,45)` | `backdropFilter` + `WebkitBackdropFilter: blur(8px)`; `--fk-variant-shadow: 0 8px 32px mix(ink,18)` |
| `gradient` | solid | contrast | transparent | `backgroundColor: solid` fallback; `backgroundImage: linear-gradient(135deg, solid, accent)` |
| `gradientBorder` | transparent | ink | transparent | `bw(2px)` solid; `backgroundImage: linear-gradient(surface, surface), linear-gradient(135deg, solid, accent)`; `backgroundOrigin: border-box`; `backgroundClip: padding-box, border-box` |
| `brutal` | subtle | ink | ink | `bw(2px)`; `--fk-variant-shadow: 4px 4px 0 0 ink` |
| `neumorphic` | muted | fg | transparent | `--fk-variant-shadow: 8px 8px 16px mix(ink,12), -8px -8px 16px mix(surface,80)` |

### 6.3 Elevations (9)

Shadows are theme-aware through custom properties that `themeCssVars` sets (§9):

```ts
sh(a) = `rgb(var(--fk-shadow-rgb, 15 23 42) / calc(${a} * var(--fk-shadow-k, 1)))`
hl(a) = `inset 0 1px 0 0 rgb(255 255 255 / calc(${a} * var(--fk-shadow-hl, 0)))`
gl(b) = `0 0 ${b}px 0 var(--fk-shadow-glow, transparent)`
```

| name | `--fk-elevation-shadow` |
| --- | --- |
| `none` | `0 0 #0000` |
| `xs` | `0 1px 2px 0 sh(0.1), hl(0.04)` |
| `sm` | `0 2px 4px -1px sh(0.16), 0 1px 2px -1px sh(0.12), hl(0.07)` |
| `md` | `0 6px 10px -2px sh(0.2), 0 3px 5px -3px sh(0.16), hl(0.1), gl(8)` |
| `lg` | `0 14px 22px -4px sh(0.24), 0 6px 10px -4px sh(0.18), hl(0.14), gl(14)` |
| `xl` | `0 24px 36px -6px sh(0.28), 0 10px 16px -6px sh(0.2), hl(0.18), gl(22)` |
| `2xl` | `0 40px 64px -10px sh(0.34), 0 18px 28px -8px sh(0.24), hl(0.24), gl(34)` |
| `inner` | `inset 0 3px 6px 0 sh(0.22), inset 0 0 0 1px sh(0.08)` |
| `glow` | `0 0 0 1px mix(solid,35), 0 0 24px 2px mix(solid,45)` (tone-coloured) |

**Export:** `variants`, `variantNames`, `elevations`, `elevationNames`, `VariantName`, `ElevationName`.

### 6.4 Base style and hover

```ts
HOVER_SHADOW =
  "0 12px 20px -6px rgba(15,23,42,0.18), 0 4px 8px -4px rgba(15,23,42,0.12)"

baseFrameStyle = {
  boxSizing: "border-box",
  borderStyle: "solid",
  borderWidth: bw(1px),
  borderColor: "transparent",
  boxShadow: SHADOW_STACK,
  transitionProperty: "box-shadow, transform, background-color, border-color, color",
  transitionDuration: "160ms",
  transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)",
}
```

---

## 7. Frame engine (`src/core/frame.ts`)

```ts
interface FrameOptions {
  shape?: ShapeName;           // default "rounded"
  variant?: VariantName;       // default "outline"
  tone?: ToneName | string;    // default "neutral"
  elevation?: ElevationName;   // default "none"
  radius?: RadiusName | CssLength; // default "md"
  padding?: SpaceName | CssLength; // default "md"
  cut?: CssLength;             // unset → CSS var fallback 12px
  borderWidth?: CssLength;     // unset → variant's own width
  interactive?: boolean;
  edges?: PuzzleEdges;         // only used when shape === "puzzle" (§14)
}

type TonePalette = Record<string, FrameColors>;

const frameDefaults = {
  shape: "rounded",
  variant: "outline",
  tone: "neutral",
  elevation: "none",
  radius: "md",
  padding: "md",
};
```

### 7.1 `resolveTone(tone, palette = tones)`

1. Look in `palette` (own key), then built-in `tones` (own key).
2. If found: validate every slot with `assertSafeCssValue(value, "<tone>.<slot>")` once per palette object (cache in `WeakSet<FrameColors>`) and return it.
3. If not found: unless `process.env.NODE_ENV === "production"` (read defensively via `globalThis.process?.env`), emit  
   `console.warn('[framekit] Unknown tone "<name>", falling back to "neutral".')` once per name (module-level `Set`). Return `tones.neutral`.

### 7.2 `frameStyles(options = {}, palette?) → StyleObject`

1. `o = { ...frameDefaults, ...stripUndefined(options) }` — explicit `undefined` never erases a default.
2. Resolve colours, shape, variant, elevation. Unknown / inherited names → `rounded` / `outline` / `none`.
3. Merge order (later wins): `baseFrameStyle` → `variant(colors)` → `shape.style` → `puzzleMask(edges)` (puzzle only) → `elevation(colors)`, then set:
   - `"--fk-radius"`: `fromScale(radii, o.radius)`
   - `"--fk-focus-ring"`: `colors.solid`
   - `padding`: `fromScale(space, o.padding)`
4. If `cut != null`, set `"--fk-cut": toLength(cut)`. If `borderWidth != null`, set `"--fk-border-width": toLength(borderWidth)`.
5. If `interactive`, set `"--fk-hover-shadow": HOVER_SHADOW` and `cursor: "pointer"`.

### 7.3 `frameClassName({ shape, variant, interactive })`

Returns `"fk-frame fk-shape-<shape> fk-variant-<variant>[ fk-interactive]"`.  
Unknown names replaced by defaults — caller input never reaches the class list.

### 7.4 `toCssText(style) → string`

- Drops `null`, `undefined`, and `""`. Output: `"<prop>: <value>;"` joined by single spaces.
- Property names must match `/^(--[A-Za-z0-9_-]+|[A-Za-z][A-Za-z0-9]*)$/`, else `TypeError`.
- camelCase → kebab-case. Vendor prefixes `Webkit|Moz|ms` → `-webkit-` etc.
- Non-finite numbers throw `TypeError`. Non-zero numbers get `px` unless the property is custom (`--*`) or in **UNITLESS**:  
  `animationIterationCount`, `aspectRatio`, `borderImageSlice`, `columnCount`, `columns`, `flex`, `flexGrow`, `flexShrink`, `fontWeight`, `gridArea`, `gridColumn`, `gridColumnEnd`, `gridColumnStart`, `gridRow`, `gridRowEnd`, `gridRowStart`, `lineHeight`, `opacity`, `order`, `orphans`, `tabSize`, `widows`, `zIndex`, `zoom`.
- Values matching `/[;{}<>\\\n\r\f]|\/\*/` throw `TypeError`. Quotes allowed (font names).
- Docs must tell callers to **HTML-escape** the result before putting it in a `style="…"` attribute.

### 7.5 `toUnitStyle(style) → Record<string, string | number>`

Drops `undefined`; appends `px` to non-zero numbers except custom and UNITLESS properties. For bindings that don't add units themselves (Vue, Solid).

---

## 8. Dividers (`src/core/divider.ts`)

```ts
dividerVariants = ["solid", "dashed", "dotted", "double", "gradient", "fade"] as const
interface DividerOptions {
  variant?;
  tone?;
  thickness?: CssLength;
  orientation?: "horizontal" | "vertical";
}
```

- `dividerLineStyles(opts, palette?)` → `dividerLineStylesFromColors(opts, resolveTone(opts.tone ?? "neutral", palette))`
- thickness `t = toLength(thickness ?? (variant === "double" ? 3 : 1))`
- base:
  - vertical: `{ alignSelf: "stretch", width: "auto", minHeight: "1em", flexShrink: 0 }`
  - horizontal: `{ width: "100%", height: "auto", flexGrow: 1 }`
- `gradient`: `linear-gradient(<dir>, solid, accent)`
- `fade`: `linear-gradient(<dir>, transparent, border, transparent)`
- `dir` is `to bottom` (vertical) or `to right` (horizontal); line sized by `width: t` or `height: t`, with `border: 0`
- otherwise: `border: 0` plus `borderLeft` (vertical) or `borderTop` = `"<t> <variant> <border>"`
- `dividerLabelledStyles(orientation)`:
  - horizontal: `{ display: "flex", alignItems: "center", gap: 12, width: "100%" }`
  - vertical: `{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, alignSelf: "stretch" }`
- `dividerLabelStyle = { fontSize: "0.8125em", fontWeight: 500, whiteSpace: "nowrap", opacity: 0.75 }`

---

## 9. Brand themes (`src/core/themes.ts`)

```ts
interface FramekitTheme {
  name: string;
  label?: string;          // selector label
  hint?: string;           // selector description
  source: string;          // provenance so drift can be traced
  canvas: string; panel: string; ink: string; mutedText: string;
  fonts: { sans: string; mono: string; display?: string };
  radii: { sm?: string; md?: string; card: string; pill: string };
  tones: TonePalette;
  defaults?: FrameOptions;
  confidentialityText?: string;
  effects?: { glow?: string; scanlines?: string; grid?: string };
  elevation?: { flat?: string; raised?: string; overlay?: string };
  motion?: { fast?: string; base?: string; easing?: string };
  colorScheme: "light" | "dark";
}

themes = { gis, grid, neon, terminal, harbor, ember, glacier, meadow, volt }
// gis = the only public sample brand theme; the other eight are built-in example themes
// (generic palettes, no proprietary brands). Their token values live in src/core/themes.ts.
```

`themeCssVars(theme)` validates every value and returns:

| group | properties | fallback when unset |
| --- | --- | --- |
| shadow | `--fk-shadow-rgb`, `-k`, `-hl`, `-glow` | light `15 23 42` / `1` / `0`; dark `0 0 0` / `2.5` / `1`; glow (40% primary) only for `neon`, `terminal`, `volt`, else `transparent` |
| colour | `--fk-theme-canvas`, `-panel`, `-ink`, `-muted-text` | — |
| font | `--fk-theme-font-sans`, `-mono`, `-display` | display → sans |
| radius | `--fk-theme-radius-sm`, `-md`, `-card`, `-pill` | sm `4px`, md `8px` |
| effects | `--fk-theme-glow`, `-scanlines`, `-grid` | `none` |
| elevation | `--fk-theme-elevation-flat`, `-raised`, `-overlay` | `none`; `0 2px 8px rgba(0,0,0,0.12)`; `0 12px 32px rgba(0,0,0,0.24)` |
| motion | `--fk-theme-motion-fast`, `-base`, `-easing` | `120ms`, `180ms`, `cubic-bezier(0.2, 0, 0, 1)` |
| focus | `--fk-theme-focus-ring` | `0 0 0 2px <canvas>, 0 0 0 4px <primary solid, or ink>` |

Helpers: `themeNames`, `getTheme(name)` (unknown → `gis`), `lightThemeNames`, `darkThemeNames`, `isLightTheme`, `themeSkins`, `mixHex(a, b, t)` (`t` = share of `a`).

### 9.1 *(removed)*

Proprietary brand theme from the source scans was scrubbed. Ship only the public sample theme `gis`, the eight built-in example themes (`grid`, `neon`, `terminal`, `harbor`, `ember`, `glacier`, `meadow`, `volt`; generic palettes, no brand names) plus built-in default tones. The Pages site and playground restyle code blocks and example previews per skin via CSS custom properties (`--code-*` / `--pg-code-*` in `[data-skin]` rules); see PAGES.md.

### 9.1 `gisTheme`

- **Base:** `canvas #FAFAF8`, `panel #FFFFFF`, `ink #201E20`, `mutedText #766D66`
- **Fonts:**  
  - sans: `"Arial Nova", Arial, "Helvetica Neue", Helvetica, sans-serif`  
  - mono: `"SF Mono", Menlo, Consolas, monospace`
- **Display font:** `"Fraunces", Georgia, serif`
- **Radii:** `{ sm: "4px", md: "8px", card: "12px", pill: "9999px" }`
- **Defaults:** `{ tone: "neutral" }`; light scheme; effects `none`; no confidentiality text
- **Elevation:** flat `0 1px 2px rgba(32, 30, 32, 0.08)`, raised `0 2px 8px rgba(32, 30, 32, 0.10)`, overlay `0 12px 32px rgba(32, 30, 32, 0.18)`
- **Motion:** `120ms` / `180ms` / `cubic-bezier(0.2, 0, 0, 1)`
- **Tone derivation:** `contrast` = whichever of canvas, `#FFFFFF`, ink contrasts most with solid; `subtle` = 7% and `muted` = 14% solid mixed into surface; `accent` = fg; surface `#FFFFFF`; ink `#201E20`. Resulting values:

| tone | solid / fg | border | subtle | muted |
| --- | --- | --- | --- | --- |
| neutral (accent `#766D66`) | `#201E20` | `#766D66` | `#EFEFEF` | `#E0DFE0` |
| primary | `#8E4F2E` | `#A8613A` | `#F7F3F0` | `#EFE6E2` |
| success | `#437151` | `#437151` | `#F2F5F3` | `#E5EBE7` |
| warning | `#7F5A00` | `#7F5A00` | `#F6F3ED` | `#EDE8DB` |
| danger | `#B54242` | `#B54242` | `#FAF2F2` | `#F5E5E5` |
| info | `#3F6399` | `#3F6399` | `#F2F4F8` | `#E4E9F1` |
| alt | `#725AA8` | `#725AA8` | `#F5F3F9` | `#EBE8F3` |

`contrast` is `#FFFFFF` for every `gis` tone.

### 9.2 Contrast rules (enforced by tests)

WCAG 2.x relative-luminance ratio must be **≥ 4.5** for:

- `ink` and `mutedText` on `canvas` and on `panel`
- per tone: `contrast/solid`, `contrast/accent`, `fg/surface`, `fg/subtle`, `fg/muted`, `fg/canvas`, `ink/subtle`, `ink/muted`, `ink/surface`

Also enforced: per tone `border/surface` ≥ 3, and the `success` / `warning` / `danger` / `info` solids at least 40 apart (RGB distance).

---

## 10. React adapter (`@bsommers/framekit/react`)

### 10.1 Context (`context.tsx`)

```ts
interface FramekitContextValue {
  defaults: FrameOptions;
  tones: TonePalette;
  theme?: FramekitTheme;
}
// default context: { defaults: {}, tones: builtInTones }
```

`<FramekitProvider theme? defaults? tones? children>`

- Providers nest:
  - `defaults: { ...parent.defaults, ...theme?.defaults, ...defaults }`
  - `tones: { ...parent.tones, ...theme?.tones, ...tones }`
  - `theme: theme ?? parent.theme`
- **Stability:** inline `defaults={{…}}` / `tones={{ brand: createTone(…) }}` must not produce a new context value every render. `useStable(value, depth)` keeps previous reference while entries are equal: depth **1** for defaults, depth **2** for tone palettes (compare slots inside each tone). Value then `useMemo`’d over `[parent, theme, stableDefaults, stableTones]`.
- `useFramekit()` returns the context.
- `<ThemeRoot theme style? className?>` = `FramekitProvider` + `div` with classes `fk-theme fk-theme-<name> [className]` and style `{ ...themeCssVars, backgroundColor: canvas, color: ink, fontFamily: fonts.sans, ...style }`.
- `<ConfidentialityBanner theme? style?>` always calls `useFramekit()` (rules of hooks); uses prop theme falling back to context. Renders nothing without `confidentialityText`. Else: `div role="note" class="fk-confidentiality"` — ink background, `#FFFFFF` text, theme sans font, `0.8125rem`, `letter-spacing: 0.02em`, `padding: 8px 16px`, centred text.

### 10.2 Components (`components.tsx`)

- **Frame:** polymorphic `as` (default `"div"`), `forwardRef`. Props:  
  `FrameOptions & { as?: E } & Omit<ComponentPropsWithoutRef<E>, keyof FrameOptions | "as">`.  
  Options = `{ ...ctx.defaults, ...definedProps }`.  
  `className = frameClassName(options) + user className`,  
  `style = { ...frameStyles(options, ctx.tones), ...userStyle }`. Everything else spread through.
- **Card:** Frame with defaults `variant="elevated"`, `radius="lg"`, `padding="lg"`. Explicit `undefined` keeps the preset.
- **Chip:** defaults `as="span"`, `shape="pill"`, `variant="subtle"`, `padding="2px 10px"`. Base style under user style:  
  `{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.8125rem", fontWeight: 500, lineHeight: 1.5, whiteSpace: "nowrap" }`
- **Divider:** `forwardRef<HTMLDivElement>`, props `DividerOptions & HTMLAttributes & { label?: ReactNode }` (no children). Always `role="separator"` + `aria-orientation` + class `fk-divider`. Without label: single div with line styles. With label: wrapper via `dividerLabelledStyles` containing `span[aria-hidden]` line, span label, `span[aria-hidden]` line.
- **`index.ts`:** exports components, context API, and `export * from "../core"`.

### 10.3 `styles.css` (optional, React only)

```css
.fk-interactive { cursor: pointer; }
.fk-interactive:hover {
  transform: translateY(-2px);
  --fk-elevation-shadow: var(--fk-hover-shadow) !important;
}
.fk-interactive:active { transform: translateY(0); }
.fk-interactive:focus-visible {
  outline: 2px solid var(--fk-focus-ring, #4f46e5);
  outline-offset: 2px;
}
.fk-interactive.fk-variant-brutal:hover {
  transform: translate(-2px, -2px);
  --fk-elevation-shadow: 2px 2px 0 0 currentColor;
}
@keyframes fk-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .fk-interactive, .fk-interactive:hover, .fk-interactive:active {
    transition: none;
    transform: none;
  }
  [style*="fk-spin"], .fk-spinner { animation: none !important; }
}
```

---

## 11. Chakra adapter (`@bsommers/framekit/chakra`)

A thin bridge: the same core `frameStyles` output applied as inline styles. It does not import `@chakra-ui/react` at runtime.

**Files:** `recipe.ts`, `theme.ts`, `components.tsx`, `index.ts` (`"use client"`). `index.ts` also re-exports all of core.

- **`fkFrameRecipe`:** plain object, `className: "fk-frame"`; `base` = the §6.4 base style; one variant `interactive.true` = `{ cursor: "pointer", _hover: { transform: "translateY(-2px)" } }`. `FK_FRAME_RECIPE_KEY = "fkFrame"`. The components do not call it.
- **`Frame`:** `FrameOptions & { as?, className?, style?, css?, children? }`, other props spread; `forwardRef`; `style = { ...frameStyles(options), ...css, ...style }`; sets `data-recipe="fkFrame"`.
- **`Card`, `Chip`, `PuzzlePiece`:** same presets as §10.2; `PuzzlePiece` is `Frame` with `shape="puzzle"`.
- **`Divider`:** as React, plus a `css` prop layered before `style`.
- **`toChakraThemeConfig(theme = gisTheme)`:** `{ tokens: { colors: { gis: { primary: { solid, fg, border } } }, radii: { card, pill } }, semanticTokens: { colors: { "gis-primary-solid" } } }`, values as `{ value }`; falls back to the neutral tone without `primary`. The `gis` key is fixed whatever theme is passed. `gisChakraConfig` is the gis result.

### Acceptance contract (`tests/chakra.test.tsx`)

- Recipe `className` and key; Frame has class `fk-frame`, `data-recipe`, inline `--fk-cut`; ticket styles include `mask-image`.
- Card is `elevated`; Chip is a `span`; Divider `css` is applied.
- Theme bridge: primary solid `#8E4F2E`, card radius `12px`.

### TBD (described by the source, not implemented)

Chakra colour-palette variables (`var(--chakra-colors-…)`), recipe registration through `useRecipe`, slot recipes, semantic token mapping beyond the above, `FramekitProvider` tone/default support, dark-mode wiring.

---

## 12–13.1 Tooling / CI

- Bundler: **tsup** (`tsup.config.ts`) — ESM + CJS + `.d.ts` + `.d.cts` + sourcemap for `index`, `react`, `chakra`, `widgets`, `headless`, `vue`, `solid`, `peers`.
- Styles copy: `scripts/copy-styles.mjs` (Node, Windows-safe).
- Exports map: as in §1 plus `./widgets`, `./headless`, `./vue`, `./solid`, `./peers`.
- `package.json` scripts: `build`, `test`, `test:watch`, `typecheck`, `check` (`typecheck && test && build`), `test:starter`, `test:pages`, `site:build`.
- `"use client";` banner at top of **`react` and `chakra` bundles only**.

---

## 13.2 Starter pack (`scripts/create-app.sh`)

```
create-app.sh <dir>
  [--template react-ts|react-js|chakra-ts]   (default react-ts)
  [--theme default|gis]                      (default default)
  [--name NAME] [--title TITLE]
  [--framekit link|git|vendor]               (default link)
  [--remote owner/repo]                      private repo + push; implies --git
  [--git]                                    git init -b main + initial commit
  [--no-install]                             skip npm install and verify
  [--dry-run] [-h|--help]
```

Flags also accept `--flag=value`. `FRAMEKIT_GIT_URL` and `FRAMEKIT_GIT_REF` override the git spec (defaults: this repository, `main`).

**Exit codes:** `0` success, `1` failure (including verify gate and non-empty target), `2` usage error.

- Validation: allow-listed enums; `--remote` must match `^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$`; package name from dir basename (lowercased, illegal chars → `-`) must match `^[a-z0-9][a-z0-9._-]*$`. Title derived from name. Owner from `gh api user`, fallback `$USER`.
- Never overwrites: refuses if target exists and is non-empty.
- Dependency specs:
  - **vendor** → `file:vendor/bsommers-framekit-<ver>.tgz` (from `npm pack`; needs `npm ci` first)
  - **git** → `git+https://<forge>/…/framekit.git#<ref>`
  - **link** → relative `file:` path computed on real paths (macOS `/tmp` is a symlink)
- Steps: copy `starter/common` (rename `gitignore` → `.gitignore`); copy template; write `src/theme.{ts,js}` exporting `theme` (`undefined` or `<name>Theme`); Perl token sub via env (`__APP_NAME__`, `__APP_TITLE__`, `__OWNER__`, `__FRAMEKIT_SPEC__`, `__THEME__`, `__TEMPLATE_LABEL__`, `__DATE__`); fail if any `__TOKEN__` remains; drop `vendor/` unless vendor mode; `npm install` and `npm run verify` (unless `--no-install`); `git init -b main` + commit (`--git`); `gh repo create --private --push` (`--remote`).
- Templates each include: `index.html`, `package.json`, Vite config, `src/App`, `src/main` importing `@bsommers/framekit/styles.css`, `tests/smoke/app.test.*`, `tests/unit/*`. App UI: h1 title, pill “Get started”, fade divider “What you get”, three interactive Cards with Chips. Themed → wrap in `ThemeRoot` + `ConfidentialityBanner`.
- Common files: README, AGENTS.md, CONTRIBUTING, SECURITY, CODEOWNERS (`* @<owner>`), `docs/readme.md`, `vendor/README.md`, `scripts/verify.sh`.
- `verify.sh`: tiered runner (lint, smoke, unit, integration, system, perf, stress, torture, security); runs the tiers that have `tests/<tier>/` files (`lint` = `tsc --noEmit` when `tsconfig.json` exists); writes `target/verify/{STATUS,summary.tsv,report.md,junit.xml,<stage>/{status,log,fail.txt}}` (`fail.txt` = last 40 log lines, failures only; JUnit has one case per stage). Flags: `--quick` (lint, smoke, unit), `--tier NAME` (repeatable), `--only NAME` (narrows the selected tiers), `--match PATTERN` (vitest test-name filter), `--failed` (rerun last failures), `--list`, `--status`, `--report`, `--help` (Q25). App verify script: `bash scripts/verify.sh --quick`.
- `scripts/test-starter.sh [templates…]` (`FRAMEKIT_MODE` env): scaffolds every template into a temp dir, rotating themes gis/default; checks expected files, leftover tokens and the link spec; runs install + verify only with `FRAMEKIT_INSTALL=1`; prints PASS/FAIL.

---

## 14. Puzzle pieces (shipped)

Real jigsaw outlines, implemented in `src/core/puzzle.ts` (path generator) and `src/react/puzzle.tsx` (components).

**Edges:** `[top, right, bottom, left]`, each `"tab" | "blank" | "flat"`; unknown values (including inherited names) normalise to `"flat"`.

**Core API**

- `puzzlePiecePath(edges)`: closed SVG path `d` in normalised 0..1 element coordinates. Body = `PUZZLE_INSET .. 1 - PUZZLE_INSET` (`PUZZLE_INSET = 0.19`), so tabs (depth about 0.18) stay inside the element box. Flat edge = straight `L`; tab/blank = classic jigsaw curve (straight run, narrow neck flaring to a rounded head, cubic beziers, slightly asymmetric). Built from numbers only.
- `puzzleContentInsets(edges)`: `[top, right, bottom, left]` insets for a content box that no blank cuts into: the body pulled in on blank sides only, or (when a side is blank) the full-width band above or below the side knobs; the widest wins.
- `puzzleBoardEdges(rows, cols, seed?)`: `[row][col]` edge tuples; outer borders flat, every seam tab on one side and blank on the other (checkerboard, or seeded pseudo-random).
- Complementary edges trace the identical physical curve (bottom/left edges are the reversed chain), so neighbours interlock with no gaps.
- `puzzleMask(edges)`: CSS mask for `shape: "puzzle"`. One layer: `url(data:image/svg+xml,…)` holding the `puzzlePiecePath(edges)` outline (`viewBox="0 0 1 1"`, `preserveAspectRatio="none"`), `mask-size: 100% 100%`, no repeat. The URI is fully percent-encoded (no quotes, spaces or angle brackets), built from numbers only, and references nothing external. `--fk-cut` does not affect it.
- Puzzle frames keep the normal `padding` scale: CSS percent padding resolves against the parent's width, so the content insets cannot be expressed as frame padding. Centre short content, or place it at `puzzleContentInsets(edges)` yourself.
- A masked frame clips its own border and box-shadow; for a stroked outline, a drop shadow and content laid out clear of the blanks, use `PuzzlePiece`. The playground Shapes grid renders the `puzzle` cell with `PuzzlePiece`.

**React:** `PuzzlePiece` (props `edges`, `tone`, `variant: "solid" | "subtle"`, `size`) clips content with an inline `<clipPath clipPathUnits="objectBoundingBox">` (id from `useId`), draws the border via an overlaid `vector-effect: non-scaling-stroke` path in the tone colour, and uses `filter: drop-shadow` on the wrapper. Children are laid out in `puzzleContentInsets(edges)`. `PuzzleBoard` (`rows`, `cols`, `pieceSize`, `tone`, `seed`, `renderPiece`) positions pieces with pitch `pieceSize * (1 - 2 * PUZZLE_INSET)` so tabs nest into blanks.

**Tests:** all 81 edge combos give closed, finite, in-range paths; flat piece is straight segments only; 3x3 board seams complementary (checkerboard and seeded) with flat borders; PuzzleBoard renders one clip path per piece; for all 81 combos the content box stays inside the body and clear of every blank knob; for all 81 combos `puzzleMask` is one stretched SVG layer that embeds `puzzlePiecePath(edges)` and contains no quotes, whitespace or angle brackets; puzzle frames keep the non-percent padding scale.

---

## 15. Acceptance tests (rebuild done when all pass)

### Core (`tests/core.test.ts`)

- Defaults: `borderRadius = var(--fk-radius, 8px)`, `--fk-radius 8px`, `padding 16px`, `borderColor #cbd5e1`
- square `0px`, pill `9999px`, oval/circle `50%`, circle `aspectRatio 1 / 1`
- radius `2xl` → `24px`; `1.5rem` passes; `20` → `20px`; padding `0` → `0px`
- chamfer: `clipPath` starts with `polygon(` and contains `var(--fk-cut, 12px)`; `cut: 20` → `--fk-cut 20px`
- brutal+lg: `boxShadow === SHADOW_STACK`; variant shadow contains `4px 4px 0 0`; elevation contains `22px`
- dashed + `borderWidth: 5`: `borderWidth = var(--fk-border-width, 2px)`, `--fk-border-width 5px`
- custom tone resolves; unknown → neutral `#334155` + warn once
- every shape × variant × elevation → only string/number; ≥16 shapes, ≥15 variants; every shape has valid kind
- `toCssText({ backgroundColor:"red", WebkitMaskImage:"none", "--fk-cut":"4px", padding: undefined })` →  
  `background-color: red; -webkit-mask-image: none; --fk-cut: 4px;`
- `frameClassName({ shape:"pill", variant:"solid", interactive:true })` →  
  `fk-frame fk-shape-pill fk-variant-solid fk-interactive`
- dividers: dashed → `1px dashed #cbd5e1`; double → `3px double …`; vertical dotted → `borderLeft`; fade `thickness: 2` → `height 2px`

### Security (`tests/security.test.ts`)

- Inherited names never resolve for any lookup
- Rejected by `isSafeCssValue` / `toLength` / `frameStyles` cut|padding|radius|borderWidth:  
  `1px; background:url(..)`, `0" onmouseover="alert(1)`, `1px}body{display:none`, `url(...)`,  
  `1px /* comment */`, `expression(alert(1))`, `1px\nbackground:red`
- `createTone` rejects unsafe solid/override; unsafe custom palette throws when resolved
- `toCssText` rejects bad property names and `;` or `}` in values; `NaN` / `Infinity` lengths throw
- Still allowed: `calc(100% - 12px)`, `clamp(1rem, 2vw, 2rem)`, `color-mix(...)` tones, quoted font names, and  
  `toCssText(frameStyles({ shape:"ticket", variant:"glass", elevation:"glow" }))`
- Injected shape name in `frameClassName` → `fk-frame fk-shape-rounded fk-variant-outline`
- Units: `{ gap:6, fontWeight:500, lineHeight:1.5, zIndex:2, margin:0, "--fk-x":3 }` →  
  `gap: 6px; font-weight: 500; line-height: 1.5; z-index: 2; margin: 0; --fk-x: 3;`

### React (`tests/react.test.tsx`, `tests/adapters.test.tsx`)

- Frame: class list + inline styles (`--fk-hover-shadow` when interactive); polymorphic (`as="a"` keeps `href`); forwards refs; merges className/style
- Provider defaults/tones apply; props win. Card: elevated, padding `24px`, `--fk-radius 12px`. Chip: span, inline-flex, pill. Presets survive explicit `undefined`; explicit values win
- Divider: `role=separator`, `aria-orientation`, label
- Provider stability: equal inline defaults/tones do not re-render consumer; real change does

### Chakra (`tests/chakra.test.tsx`)

- As in §11 acceptance bullets

### Themes (`tests/themes.test.ts`)

- Every §9.2 contrast pair ≥ 4.5 for shipped themes; gis tokens match §9.1
- ThemeRoot + gis: primary solid `#8E4F2E`, `--fk-theme-canvas #FAFAF8`
- Confidentiality banner: only when `confidentialityText` is set (gis has none by default)
- Chakra theme config as in §11

### Starter (`tests/create-app.test.ts`, no install)

- `--help` exits 0
- Bad template/theme/framekit/remote or no args → exit 2
- Non-empty target → exit 1, untouched
- `--dry-run` writes nothing
- Each template × theme scaffolds expected files, theme export, package name, git spec, CODEOWNERS; no leftover `__TOKENS__`; no `gitignore` or `vendor/` in git mode

### Release gate

- `npm run check` passes
- `npm run test:starter` passes
- `npm audit --audit-level=high` clean
- Published `dist/` contains `index|react|chakra` as `.js` / `.cjs` / `.d.ts` / `.d.cts`, plus `styles.css`
- `"use client";` at top of `react.js` and `chakra.js` **only**

---

## 16. Build order

1. `types`, `css`, `tokens` — unit tests: scales, `createTone`, `toLength`, safety  
2. `shapes`, `variants` / elevations / base, `frame` (`frameStyles`, `resolveTone`, `frameClassName`, `toCssText`), `divider` — core + security tests  
3. `themes` — contrast tests  
4. React context + components + `styles.css` — React + adapter tests  
5. Chakra recipe, components, theme bridge — Chakra + theme tests  
6. tsup, copy-styles, exports map, CI — `npm run check`  
7. Playground + examples, then `publish-pages.sh`  
8. Starter pack (templates, common, `create-app.sh`, `test-starter.sh`) — starter tests  
9. Docs (README, `docs/`, user guide)  
10. Optional: puzzle pieces (§14)

---

## 17. Other entry points

All five build as ESM + CJS + types, with no runtime dependencies and no `"use client"` banner.

### 17.1 `@bsommers/framekit/widgets`

StyleObject factories only (`src/widgets/styles.ts`), built on `frameStyles` with defaults `rounded` / `outline` / `neutral` / `none` / padding `sm`; caller `FrameOptions` override the preset.

- Framed: `buttonStyles` and `iconButtonStyles` (`size: "sm"|"md"|"lg"`), `badgeStyles`, `avatarStyles`, `progressTrackStyles`, `progressFillStyles(pct)` (clamped 0–100), `skeletonStyles`, `alertStyles` (`kind`, default `info`), `inputStyles`, `textAreaStyles`, `selectStyles`, `metricCardStyles`, `tabStyles(active)`, `dialogPanelStyles`, `drawerPanelStyles(side)`, `popoverPanelStyles`, `emptyStateStyles`, `statusDotStyles(tone)`, `productCardStyles`, `calloutStyles`, `codeBlockStyles`, `kbdStyles`, `spinnerStyles` (needs `fk-spin` from `styles.css`), `switchTrackStyles(on)`, `stepStyles("done"|"current"|"todo")`.
- Layout and text: `formFieldStyles`, `labelStyles`, `hintStyles`, `errorStyles`, `tableStyles`, `thStyles`, `tdStyles`, `tabsListStyles`, `breadcrumbStyles`, `timelineItemStyles`, `moneyStyles`, `sparkBarStyles(pct, tone)`, `switchThumbStyles(on)`, `logLineStyles`, `stepperStyles`.
- `widgetCatalog` lists the component names; `@bsommers/framekit/react` provides the components.

**Known limitation:** several text, rule and track colours are fixed light-theme hex values, so they don't follow the tone or a dark theme. `sparkBarStyles` colours from `--fk-focus-ring`, not its `tone` argument.

### 17.2 `@bsommers/framekit/headless`

Framework-free prop bags (roles, ARIA, handlers); no DOM access.

- `createControllableState({ value?, defaultValue?, onChange?, fallback })` → `{ get, set, isControlled }`; `set` ignores equal values (`Object.is`).
- `getDialogProps({ open, titleId, onOpenChange?, describedById?, contentId? })` → `trigger`, `backdrop`, `content`, `title`, `closeButton`. `onOpenChange` receives `{ open, reason }`; Escape, backdrop, trigger and close button have their own reason. Content id defaults to `<titleId>-content`.
- `getFocusTrapIndex(event, currentIndex, count)` → wrap target for Tab / Shift+Tab, else `null`. Custom overlays call it themselves; the prop bags don't trap focus.
- `getTabsProps({ value, items, onValueChange?, idBase?, orientation?, activationMode?, onFocusTab? })` → `tablist`, `getTab(id)`, `getTabPanel(id)`. Arrow keys follow orientation and wrap, Home/End jump, disabled tabs are skipped; `automatic` (default) selects on focus.
- `getComboboxProps({ open, inputValue, highlightedId?, items?, idBase?, onInputChange?, onOpenChange?, onHighlightChange?, onSelect? })` → `input`, `listbox`, `getOption(id, selected?)`. Escape closes; with items, ArrowUp/Down (wrapping), Home, End and Enter navigate and select, skipping disabled items.

`@bsommers/framekit/react` wraps these as `useControllableState`, `useDialog`, `useTabs`, `useCombobox`.

### 17.3 `@bsommers/framekit/vue` and `@bsommers/framekit/solid`

No framework import. Both re-export `frameStyles`, `frameClassName`, `dividerLineStyles`, `toCssText`, `themes`, `themeCssVars`, related types, all of widgets and all of headless. With `Fw` = `Vue` or `Solid`:

- `toFwStyle(style)` = `toUnitStyle(style)`; `toFwCssText(style)` = `toCssText(style)`.
- `toFwFrameAttrs(options?, palette?)` → `{ class, style }`.
- `toFwThemeAttrs(theme)` → `{ class: "fk-theme fk-theme-<name>", style }` with theme variables, canvas background, ink colour, sans font.
- `toFwDividerAttrs(options?, palette?)` → `{ role: "separator", "aria-orientation", class: "fk-divider", style }`.

### 17.4 `@bsommers/framekit/peers`

Plain-data bridges; no peer is imported.

- `framekitThemeToLumagrid(theme)` → `{ name, background, surface, text, mutedText, border, primary, success, warning, danger, fonts, tones }`; missing semantic tones fall back to primary, then neutral.
- `framekitTableStyles(theme?)` → StyleObjects `table`, `thead`, `th`, `tbody`, `tr`, `td`, `empty`, `headerButton`, `sortIndicator`.
- Descriptors: `LUMAGRID_PEER`, `TANSTACK_TABLE_PEER`, `ARK_UI_PEERS` (`react`, `vue`, `solid`).

### 17.5 `@bsommers/framekit/studio` (optional)

Music studio widgets. No other entry imports it, so apps that do not use it pay nothing.

- `@bsommers/framekit/studio` (React): `useAudioPlayer`, `StudioPanel`, `AlbumArt`, `Transport`, `WaveformSeek`, `VolumeFader`, `LevelMeter`, `Visualizer`, `LyricScroller`, `TrackList`.
- Framework-free helpers from the same entry: `formatClock`, `parseLrc`, `spreadLyrics`, `activeLine`, `bandLevels`, `studioCssVars(theme)`, `paletteTheme(name, colors)`.
- `@bsommers/framekit/studio-visualizers`: `visualizers` (`spectrum`, `terrain`, `scope`, `tide`) and `registerVisualizer(id, def)`. Canvas 2D, no dependencies, meant for `import()`.
- `@bsommers/framekit/studio.css`: reads `--fk-theme-*` and `--fks-*`; apply `studioCssVars` on the themed element.

**Tests:** `tests/widgets.test.ts`, `tests/headless.test.ts`, `tests/adapters-peers.test.ts`, `tests/studio.test.tsx`.

---

## Open items

- §11 **TBD** entries.
- §17.1 widget colours that ignore tone and theme.

---

*Transcribed into `docs/BUILD-SPEC.md` from `raw/*.jpg` for iterative refinement.*
