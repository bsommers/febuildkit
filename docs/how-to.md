# How-to recipes

> Illustrative until `src/` ships. Signatures follow [BUILD-SPEC.md](BUILD-SPEC.md) §7–10.

## Style an element with `frameStyles`

```ts
import { frameStyles } from "framekit";

const style = frameStyles({
  shape: "pill",       // default "rounded"
  variant: "solid",    // default "outline"
  tone: "neutral",
  elevation: "md",     // default "none"
  radius: "lg",
  padding: "2px 10px",
});
```

Explicit `undefined` never erases a default. Unknown names fall back to `rounded` / `outline` / `none`; an unknown tone warns once (non-production) and uses `neutral`.

## Cut shapes and border width

```ts
frameStyles({ shape: "chamfer", variant: "subtle", cut: 20 });       // --fk-cut: 20px
frameStyles({ variant: "dashed", borderWidth: 5 });                   // --fk-border-width: 5px
```

Clip and mask shapes cut off border and outer shadow; pair them with `solid`, `subtle`, `gradient`, `inset` or `glass`.

## Plain CSS output

```ts
import { frameStyles, toCssText, frameClassName } from "framekit";

const css = toCssText(frameStyles({ shape: "ticket", variant: "glass" }));
const cls = frameClassName({ shape: "pill", variant: "solid", interactive: true });
// "fk-frame fk-shape-pill fk-variant-solid fk-interactive"
```

HTML-escape `css` before using it in a `style="…"` attribute.

## React: Frame, Card, Chip

```tsx
import { Frame, Card, Chip } from "framekit/react";
import "framekit/styles.css";

<Frame as="a" href="/x" shape="hexagon" variant="gradient" interactive>Link</Frame>
<Card>Elevated, radius lg, padding lg</Card>
<Chip tone="primary">New</Chip>
```

Card presets: `variant="elevated"`, `radius="lg"`, `padding="lg"`. Chip presets: `as="span"`, `shape="pill"`, `variant="subtle"`, `padding="2px 10px"`.

## Divider

```tsx
import { Divider } from "framekit/react";

<Divider variant="fade" label="What you get" />
<Divider orientation="vertical" variant="dotted" />
```

Variants: `solid`, `dashed`, `dotted`, `double`, `gradient`, `fade`. Core equivalent: `dividerLineStyles({ variant: "dashed" })`.

## Theme with `gis` (public sample theme)

```tsx
import { ThemeRoot, themes, Card } from "framekit/react";

<ThemeRoot theme={themes.gis}>
  <Card tone="primary" variant="solid">Themed</Card>
</ThemeRoot>
```

`gis` primary solid is `#A15E3D`; canvas `#FAFAF8`. Default (non-themed) usage relies on built-in tones (`neutral` at minimum; full list **TBD**, spec §4).

## Custom tone and provider defaults

```tsx
<FramekitProvider defaults={{ shape: "pill" }} tones={{ brand: createTone(/* TBD: §4 */) }}>…</FramekitProvider>
```

`createTone` signature is **TBD**. Inline `defaults`/`tones` objects are safe: the provider keeps stable references.

More: [walkthroughs](examples/README.md), [docs hub](README.md).
