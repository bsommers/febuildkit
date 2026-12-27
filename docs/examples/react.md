# React

[← Walkthroughs](README.md)

Requires `react` / `react-dom` ≥ 18.

```tsx
import {
  ThemeRoot,
  Frame,
  Card,
  Chip,
  Divider,
  Button,
  themes,
} from "@bsommers/framekit/react";
import "@bsommers/framekit/styles.css";

export function App() {
  return (
    <ThemeRoot theme={themes.harbor /* or themes.gis | ember | glacier | meadow | volt */}>
      <h1>Hello framekit</h1>
      <Button tone="primary">Save</Button>
      <Chip>Get started</Chip>
      <Divider variant="fade" label="What you get" />
      <Card interactive>
        <Chip tone="primary">Tag</Chip> Card body
      </Card>
      <Frame as="a" href="/docs" shape="pill" variant="outline" interactive>
        Docs
      </Frame>
    </ThemeRoot>
  );
}
```

Without a theme, use `<FramekitProvider defaults={{ tone: "neutral" }}>` and built-in tones.

Notes from the spec:

- `Frame` is polymorphic (`as="a"` keeps `href`), forwards refs, and merges `className`/`style` (user style wins).
- Provider `defaults` and `tones` merge with parents; props win over provider defaults.
- `@bsommers/framekit/react` re-exports all of core.
- `ConfidentialityBanner` renders only if the theme sets `confidentialityText` (`gis` does not).

Back: [walkthroughs](README.md).
