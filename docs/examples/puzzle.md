# Puzzle

[← Walkthroughs](README.md)

Real jigsaw pieces. Each edge (`[top, right, bottom, left]`) is `"flat"`, a `"tab"` (outward knob) or a `"blank"` (inward socket) drawn as a cubic-bezier jigsaw curve. A tab on one piece and a blank on its neighbour trace the identical curve, so boards interlock with no gaps. Outer borders stay flat. Fill and border follow the selected theme and tone.

Source: [`examples/puzzle/puzzle-board.tsx`](../../examples/puzzle/puzzle-board.tsx) · Tests: `tests/puzzle-path.test.ts`, `tests/puzzle-example.test.ts` · Playground: the "Puzzle board" section.

```tsx
import { PuzzleBoard, PuzzlePiece, puzzleBoardEdges, puzzlePiecePath } from "@bsommers/framekit/react";

// One piece: children are clipped to the jigsaw outline.
<PuzzlePiece edges={["flat", "tab", "blank", "flat"]} tone="primary" size={120}>Ship</PuzzlePiece>

// A 3x2 board (checkerboard seams; pass a seed for random tab directions).
<PuzzleBoard rows={2} cols={3} tone="primary" pieceSize={120} seed={7}
  renderPiece={(r, c) => r * 3 + c + 1} />

// Headless: normalised 0..1 SVG path and complementary edges.
const edges = puzzleBoardEdges(2, 3);      // edges[row][col] = [top, right, bottom, left]
const d = puzzlePiecePath(edges[0][1]);    // closed path, body inset by PUZZLE_INSET
```

`PuzzlePiece` clips with an inline `<clipPath clipPathUnits="objectBoundingBox">`, draws the border as an overlaid non-scaling stroke, and applies `drop-shadow` so the shadow follows the outline. The body is inset by `PUZZLE_INSET` (0.19 of the element box) so tabs fit inside it; `PuzzleBoard` overlaps pieces by that inset. Edges are validated (unknown values become `flat`) and path strings are built only from numbers.

See also: [React](react.md) · [Widgets](widgets.md).
