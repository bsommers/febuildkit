# 06 · Extending core

[← User guide](README.md) · [BUILD-SPEC](../BUILD-SPEC.md)

Core changes affect every adapter. Keep them data-driven and tested.

## Add a shape

1. Open `src/core/shapes.ts`.  
2. Add one entry with `kind: "radius" | "clip" | "mask"` and a `style` StyleObject.  
3. Use `bw`, `mix`, and CSS vars (`--fk-cut`) as existing shapes do.  
4. `shapeNames` updates automatically via `Object.keys`.  
5. Extend `tests/core.test.ts` coverage; run `npm run check`.  
6. Bump documented count (17 → N) in README / `running.md`.

Clip/mask shapes cut borders and outer shadows — pair with fill variants (`solid`, `subtle`, `glass`, …).

## Add a variant or elevation

- Variants write **only** `--fk-variant-shadow` (and colors/borders).  
- Elevations write **only** `--fk-elevation-shadow`.  
- Never set `boxShadow` directly on a variant — the stack expression owns it.

## Add a tone

```ts
import { createTone } from "@bsommers/framekit";

const tones = { brand: createTone("#0F766E") };
```

Built-in tones live in `src/core/tokens.ts`. Prefer app/theme-level tones for brand colors; keep the repo free of proprietary palettes.

## Add / extend a theme

```ts
import { themes, createTone, type FramekitTheme } from "@bsommers/framekit";

export const acmeTheme: FramekitTheme = {
  ...themes.gis,
  name: "acme",
  canvas: "#F8FAFC",
  tones: {
    ...themes.gis.tones,
    primary: createTone("#0369A1"),
  },
};
```

Ship product themes in the **app** or a private pack, not necessarily in this repo.

## Puzzle edges

```ts
frameStyles({
  shape: "puzzle",
  edges: ["tab", "blank", "tab", "flat"], // top, right, bottom, left
});
```

The frame is masked to the same jigsaw outline as `PuzzlePiece` (body inset 19% on each side). Keep content centred, or lay it out at `puzzleContentInsets(edges)`; `PuzzlePiece` does that for you. Interlocking several frames (overlap by `PUZZLE_INSET` of the size) is consumer-owned; `PuzzleBoard` does it for React.

## Safety checklist

- [ ] Every new interpolated string passes `assertSafeCssValue` / `toLength`  
- [ ] Name lookups use `hasOwn`  
- [ ] No `url(` / quotes in caller-controlled values  
- [ ] Tests cover happy path + unknown name fallback  
