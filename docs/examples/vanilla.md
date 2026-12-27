# Vanilla `StyleObject`

[← Walkthroughs](README.md)

Core-only usage — no React.

```ts
import { frameStyles, frameClassName, toCssText, dividerLineStyles } from "@bsommers/framekit";

const el = document.createElement("div");
Object.assign(el.style, frameStyles({ shape: "rounded", variant: "brutal", elevation: "lg" }));
el.className = frameClassName({ shape: "rounded", variant: "brutal" });
```

Expected (spec §15): `boxShadow` equals the shadow stack
`var(--fk-variant-shadow, 0 0 #0000), var(--fk-elevation-shadow, 0 0 #0000)`; the variant shadow contains `4px 4px 0 0`.

`Object.assign` onto `el.style` does not apply custom properties; use `setProperty` for `--fk-*` keys or serialise:

```ts
const css = toCssText(frameStyles({ shape: "ticket", variant: "glass", elevation: "glow" }));
// escape before placing in an HTML attribute
```

Dividers:

```ts
dividerLineStyles({ variant: "dashed" });   // borderTop: "1px dashed #cbd5e1" (neutral)
dividerLineStyles({ variant: "fade", thickness: 2 }); // height: 2px
```

Vue: `:style="frameStyles({ ... })"`. See [React](react.md), [Chakra](chakra.md), [how-to](../how-to.md).
