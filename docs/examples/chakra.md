# Chakra UI v3

[← Walkthroughs](README.md)

Requires `@chakra-ui/react >= 3` and `@emotion/react >= 11`. Chakra is an optional **bridge** — tokens still live in framekit (`@bsommers/framekit/chakra`).

Current behaviour (spec §11):

- `Frame` applies the core `frameStyles` output inline, with class `fk-frame` and `data-recipe="fkFrame"`.
- `Card`, `Chip`, `Divider` (with a `css` prop) and `PuzzlePiece` mirror the React presets.
- `gisChakraConfig` / `toChakraThemeConfig(theme)` expose primary colours and radii as Chakra-style tokens.
- Chakra colour-palette variables and `useRecipe` registration are **TBD**.

```tsx
import { Card, Chip } from "@bsommers/framekit/chakra";

<Card><Chip tone="primary">New</Chip></Card>;
```

Back: [walkthroughs](README.md), [architecture](../architecture.md).
