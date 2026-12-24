# framekit: consolidated build specification

> **Status:** draft for refinement — transcribed from scan photos in `raw/` (2026-12-16).  
> **Reference rule (from source):** wherever this document and prior code differ, the code at commit `a2bad1b` is authoritative.  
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

- `name`: `"framekit"`
- `type`: `"module"`
- `private`: omitted (`publishConfig.access = "public"`)
- `sideEffects`: `["**/*.css"]`

```
src/core/          framework-free engine          → "framekit"
  types.ts tokens.ts shapes.ts variants.ts
  frame.ts divider.ts themes.ts css.ts index.ts
src/react/         React bindings ("use client")  → "framekit/react"
  components.tsx context.tsx index.ts
src/chakra/        Chakra v3 bindings ("use client") → "framekit/chakra"
  recipe.ts theme.ts components.tsx index.ts
src/styles.css     optional hover/focus CSS       → "framekit/styles.css"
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

## 4. Tokens (`src/core/tokens.ts`) — INFERRED (source page missing)

> **[DECISION NEEDED]** Confirm exact radius/space token maps and built-in `tones` against commit `a2bad1b` or a missing scan page.

### Inferred from acceptance tests + `frameDefaults`

| Token | Evidence |
| --- | --- |
| Default `--fk-radius` | `8px` (defaults test; matches `R` fallback) |
| `radius: "md"` | → `8px` |
| `radius: "lg"` | → `12px` (Card test: `--fk-radius 12px`) |
| `radius: "2xl"` | → `24px` |
| Raw length | `"1.5rem"` passes through; `20` → `20px` |
| Default padding (`"md"`) | `16px` |
| `padding: "lg"` | `24px` (Card) |
| `padding: 0` | `0px` |
| Default cut fallback | `12px` (`--fk-cut`) |
| Built-in neutral `border` | `#cbd5e1` |
| Built-in neutral solid (unknown-tone fallback) | `#334155` |

### Expected exports (from build order + engine)

- Scales: `radii`, `space` (and helpers `fromScale`, `toLength`, `createTone`)
- Built-in `tones: TonePalette` with at least `neutral` (and likely semantic tones used by gallery — **confirm list**)
- Types: `RadiusName`, `SpaceName`, `ToneName`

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
| `chamfer` | clip | polygon: `C 0, calc(100% - C) 0, 100% C, 100% calc(100% - C), calc(100% - C) 100%, C 100%, 0 calc(100% - C), 0 C` **[confirm 8-point polygon]** |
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
| `elevated` | surface | ink | `mix(border,45)` | `--fk-variant-shadow: 0 1px 3px rgba(15,23,42,0.12)` **[alpha confirm]** |
| `inset` | muted | fg | transparent | `--fk-variant-shadow: inset 0 2px 6px mix(ink, 10)` **[confirm]** |
| `glass` | `mix(surface,18)` | inherit | `mix(surface,45)` | `backdropFilter` + `WebkitBackdropFilter: blur(8px)`; `--fk-variant-shadow: 0 8px 32px mix(ink,18)` |
| `gradient` | solid | contrast | transparent | `backgroundImage: linear-gradient(135deg, solid, accent)` **[confirm stops]** |
| `gradientBorder` | transparent | ink | transparent | layered `backgroundImage` (surface/…); `backgroundOrigin: border-box`; `backgroundClip: …` **[OCR GAP — full recipe]** |
| `brutal` | subtle | ink | ink | `bw(2px)`; `--fk-variant-shadow: 4px 4px 0 0 ink` |
| `neumorphic` | muted | fg | transparent | `--fk-variant-shadow: 8px 8px 16px mix(muted, …)` **[OCR GAP — full dual shadow]** |

### 6.3 Elevations (9)

| name | `--fk-elevation-shadow` |
| --- | --- |
| `none` | `0 0 #0000` |
| `xs` | `0 1px 2px rgba(15,23,42,0.06)` |
| `sm` | `0 1px 3px rgba(15,23,42,0.10), 0 1px 2px -1px rgba(15,23,42,0.10)` |
| `md` | `0 4px 6px -1px rgba(15,23,42,0.10), 0 2px 4px -2px rgba(15,23,42,0.10)` |
| `lg` | `0 10px 15px -3px rgba(15,23,42,0.10), 0 4px 6px -4px rgba(15,23,42,0.10)` |
| `xl` | `0 20px 25px -5px rgba(15,23,42,0.10), 0 8px 10px -6px rgba(15,23,42,0.10)` |
| `2xl` | `0 25px 50px -12px rgba(15,23,42,0.25)` |
| `inner` | `inset 0 2px 4px 0 rgba(15,23,42,0.08)` |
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
  tone?: ToneName;             // default "neutral"
  elevation?: ElevationName;   // default "none"
  radius?: RadiusName | CssLength; // default "md"
  padding?: SpaceName | CssLength; // default "md"
  cut?: CssLength;             // unset → CSS var fallback 12px
  borderWidth?: CssLength;     // unset → variant's own width
  interactive?: boolean;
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
3. Merge order (later wins): `baseFrameStyle` → `variant(colors)` → `shape.style` → `elevation(colors)`, then set:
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
- Non-zero numbers get `px` unless property is custom (`--*`) or in **UNITLESS** (includes at least):  
  `animationIterationCount`, `aspectRatio`, `columnCount`, `columns`, `flex`, `flexGrow`, `flexShrink`, `fontWeight`, `gridArea`, `gridColumn`, … **[confirm full list]**  
  Also unitless from tests: `lineHeight`, `zIndex`.
- Values matching `/[;{}<>\\\n\r\f]|\/\*/` throw `TypeError`. Quotes allowed (font names).
- Docs must tell callers to **HTML-escape** the result before putting it in a `style="…"` attribute.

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
  source: string; // provenance so drift can be traced
  canvas: string;
  panel: string;
  ink: string;
  mutedText: string;
  fonts: { sans: string; mono: string };
  radii: { card: string; pill: string };
  tones: TonePalette;
  defaults?: FrameOptions;
  confidentialityText?: string;
}

themeCssVars(theme) → {
  "--fk-theme-canvas", "--fk-theme-panel", "--fk-theme-ink", "--fk-theme-muted-text",
  "--fk-theme-font-sans", "--fk-theme-font-mono",
  "--fk-theme-radius-card", "--fk-theme-radius-pill",
  // …confirm full set
}

themes = { gis, grid, neon, terminal, harbor, ember, glacier, meadow, volt }
// gis = the only public sample brand theme; the other eight are built-in example themes
// (generic palettes, no proprietary brands). Per-theme token values beyond gis: TBD.
```

### 9.1 *(removed)*

Proprietary brand theme from the source scans was scrubbed. Ship only the public sample theme `gis`, the eight built-in example themes (`grid`, `neon`, `terminal`, `harbor`, `ember`, `glacier`, `meadow`, `volt`; generic palettes, no brand names) plus built-in default tones. The Pages site and playground restyle code blocks and example previews per skin via CSS custom properties (`--code-*` / `--pg-code-*` in `[data-skin]` rules); see PAGES.md.

### 9.1 `gisTheme`

- **Base:** `canvas #FAFAF8`, `panel #FFFFFF`, `ink #201E20`, `mutedText #766D66`
- **Fonts:**  
  - sans: `"Arial Nova", Arial, "Helvetica Neue", Helvetica, sans-serif`  
  - mono: `"SF Mono", Menlo, Consolas, monospace`
- **Radii:** `{ card: "12px", pill: "9999px" }`
- **Defaults:** `{ tone: "neutral" }`; no confidentiality text
- **Tone base (`gTone`):** contrast `#FFFFFF`, subtle `#FAFAF8`, muted `#FAFAF8`, accent `#201E20`, surface `#FFFFFF`, ink `#201E20`

| tone | solid | fg | border | overrides |
| --- | --- | --- | --- | --- |
| neutral | `#201E20` | `#201E20` | `#E8E4E0` | accent `#766D66`, subtle `#F4F2F0`, muted `#E8E4E0` |
| primary | `#A15E3D` | `#A15E3D` | `#C7754C` | |
| success | `#4A7C59` | `#4A7C59` | `#4A7C59` | |
| warning | `#916700` | `#916700` | `#916700` | muted `#F4F2F0` |
| danger | `#B54242` | `#B54242` | `#B54242` | |
| info | `#4A6FA5` | `#4A6FA5` | `#4A6FA5` | |
| alt | `#7E63B8` | `#7E63B8` | `#7E63B8` | |

### 9.2 Contrast rules (enforced by tests)

WCAG 2.x relative-luminance ratio must be **≥ 4.5** for:

- `ink` and `mutedText` on `canvas` and on `panel`
- per tone: `contrast/solid`, `contrast/accent`, `fg/surface`, `fg/subtle`, `fg/muted`, `fg/canvas`, `ink/subtle`

**Decoration-only colours** (`#C4C4C4`, and other border-only accents) may appear **only** as `border`, never as `solid`, `fg`, `accent`, `subtle`, or `muted`.

---

## 10. React adapter (`framekit/react`)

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
  `{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.8125rem", fontWeight: 500, lineHeight: 1.5, whiteSpace: "nowrap" }` **[confirm whiteSpace]**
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
  --fk-elevation-shadow: 2px 2px 0 0 /* … */ ; /* [confirm exact] */
}
@media (prefers-reduced-motion: reduce) {
  .fk-interactive, .fk-interactive:hover, .fk-interactive:active {
    transition: none;
    transform: none;
  }
}
```

---

## 11. Chakra adapter (`framekit/chakra`) — PARTIAL (source pages missing)

> Reconstructed from package layout + acceptance tests. **Fill from missing scans or `a2bad1b`.**

**Expected files:** `recipe.ts`, `theme.ts`, `components.tsx`, `index.ts` (`"use client"`).

### Known acceptance contract

- Frame has `fk-frame` and inline `--fk-cut`.
- Generated CSS contains **no** raw `{colors.…` references; includes `--fk-variant-shadow`, `var(--chakra-colors-fg)`, and `mask-image`.
- Gradient →  
  `linear-gradient(135deg, var(--chakra-colors-color-palette-solid), var(--chakra-colors-color-palette-400))`
- Interactive → `:hover` rule with `translateY(-2px)`; recipe registered as `fkFrame` (`useRecipe`).
- Chakra Card / Chip presets survive `undefined` (same Emotion class as reference); Divider `css` prop is layered.
- Theme bridge: GIS → `gisPrimary` palette;  
  `--chakra-colors-gis-primary-solid: #A15E3D`; `--chakra-radii-card: 12px`.

**[UNKNOWN]** Exact recipe slots, semantic token mapping, component prop APIs, dark-mode wiring.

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
  [--template react-ts|react-js|chakra-ts]
  [--theme default|gis]
  [--name …] [--title …] …
  [--framekit vendor|git|link]
  [--remote owner/repo]
  [--dry-run]
```

> Full flag list truncated in photos — **confirm**.

**Exit codes:** `0` success, `1` failure (including verify gate and non-empty target), `2` usage error.

- Validation: allow-listed enums; `--remote` must match `^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$`; package name from dir basename (lowercased, illegal chars → `-`) must match `^[a-z0-9][a-z0-9._-]*$`. Title derived from name. Owner from `gh api user`, fallback `$USER`.
- Never overwrites: refuses if target exists and is non-empty.
- Dependency specs:
  - **vendor** → `file:vendor/framekit-<ver>.tgz` (from `npm pack`; needs `npm ci` first)
  - **git** → `git+https://<forge>/…/framekit.git#<ref>`
  - **link** → relative `file:` path computed on real paths (macOS `/tmp` is a symlink)
- Steps: copy `starter/common` (rename `gitignore` → `.gitignore`); copy template; write `src/theme.{ts,js}` exporting `theme` (`undefined` or `<name>Theme`); Perl token sub via env (`__APP_NAME__`, `__APP_TITLE__`, `__OWNER__`, `__FRAMEKIT_SPEC__`, `__THEME__`, `__TEMPLATE_LABEL__`, `__DATE__`); fail if any `__TOKEN__` remains; drop `vendor/` unless vendor mode; `npm install`; `npm run verify`; optionally `git init -b main` + commit; optionally `gh repo create --private --push`.
- Templates each include: `index.html`, `package.json`, Vite config, `src/App`, `src/main` importing `framekit/styles.css`, `tests/smoke/app.test.*`, `tests/unit/*`. App UI: h1 title, pill “Get started”, fade divider “What you get”, three interactive Cards with Chips. Themed → wrap in `ThemeRoot` + `ConfidentialityBanner`.
- Common files: README, AGENTS.md, CONTRIBUTING, SECURITY, CODEOWNERS (`* @<owner>`), `docs/readme.md`, `vendor/README.md`, `scripts/verify.sh`.
- `verify.sh`: tiered runner (lint, smoke, unit, integration, system, perf, stress, torture, security); auto-discovers `tests/<tier>/*`; writes `target/verify/{STATUS,summary.tsv,report.md,junit.xml,<stage>/{status,log,fail.txt}}`. Supports `--quick --tier --only --match --failed --list --status --report`. App verify script: `bash scripts/verify.sh --quick`.
- `scripts/test-starter.sh [templates…]` (`FRAMEKIT_MODE` env): scaffolds every template into a temp dir, rotating themes gis/default; install + verify + `npm run build`; prints PASS/FAIL.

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
- brutal+lg: `boxShadow === SHADOW_STACK`; variant shadow contains `4px 4px 0 0`; elevation contains `15px`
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

### Themes (`tests/themes.test.tsx`)

- Every §9.2 contrast pair ≥ 4.5 for shipped themes; gis tokens match §9.1
- ThemeRoot + gis: solid primary `#A15E3D`, parent background `#FAFAF8`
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

## Refinement checklist

Use this when editing the draft:

- [ ] Fill **§4 tokens** from missing page or `a2bad1b` (radii/space maps, built-in tones, `createTone` API)
- [ ] Fill **§11 Chakra** recipe/theme/component contracts
- [ ] Fill **§12–13.1** tsup/CI/`package.json` scripts
- [ ] Restore **OCR GAPs**: neumorphic shadow, gradientBorder recipe, brutal hover elevation string, chamfer polygon point list, UNITLESS full set, create-app full flags
- [ ] Confirm `private` vs publish posture in package.json
- [ ] Decide whether §14 puzzle ships in v1 or later
- [ ] After refinement: strip `INFERRED` / `PARTIAL` / `OCR GAP` markers or convert them into tracked issues

---

*Transcribed into `docs/BUILD-SPEC.md` from `raw/*.jpg` for iterative refinement.*
