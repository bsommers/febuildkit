# React

> Illustrative until `src/` ships. Requires `react >= 18`.

```tsx
import { FramekitProvider, ThemeRoot, Frame, Card, Chip, Divider, themes } from "framekit/react";
import "framekit/styles.css";

export function App() {
  return (
    <ThemeRoot theme={themes.gis}>
      <h1>Hello framekit</h1>
      <Chip>Get started</Chip>
      <Divider variant="fade" label="What you get" />
      <Card interactive>
        <Chip tone="primary">Tag</Chip> Card body
      </Card>
    </ThemeRoot>
  );
}
```

Without a theme, use `<FramekitProvider defaults={{ tone: "neutral" }}>` and built-in tones.

Notes from the spec:

- `Frame` is polymorphic (`as="a"` keeps `href`), forwards refs, and merges `className`/`style` (user style wins).
- Provider `defaults` and `tones` merge with parents; props win over provider defaults.
- `framekit/react` re-exports all of core.
- `ConfidentialityBanner` renders only if the theme sets `confidentialityText` (`gis` does not).

Back: [walkthroughs](README.md).
