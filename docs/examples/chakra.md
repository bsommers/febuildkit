# Chakra UI v3

> Illustrative until `src/` ships. The Chakra contract is **partial** in BUILD-SPEC §11; component names and props below are **TBD**.

Requires `@chakra-ui/react >= 3` and `@emotion/react >= 11`.

Known acceptance behaviour (spec §11):

- Frames carry `fk-frame` and an inline `--fk-cut`.
- Generated CSS has no raw `{colors.…` references; uses `var(--chakra-colors-fg)` and includes `--fk-variant-shadow` and `mask-image`.
- `gradient` uses `linear-gradient(135deg, var(--chakra-colors-color-palette-solid), var(--chakra-colors-color-palette-400))`.
- Interactive frames get a `:hover` rule with `translateY(-2px)`; the recipe is registered as `fkFrame`.
- Card/Chip presets survive `undefined`; Divider `css` prop is layered.
- Theme bridge: `gis` maps to a `gisPrimary` palette (`--chakra-colors-gis-primary-solid: #A15E3D`, `--chakra-radii-card: 12px`).

Sketch (names TBD):

```tsx
import { /* system/theme helper, Frame, Card — TBD */ } from "framekit/chakra";
```

Back: [walkthroughs](README.md), [architecture](../architecture.md).
