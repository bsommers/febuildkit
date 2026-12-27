import {
  PuzzleBoard as KitPuzzleBoard,
  puzzleBoardEdges,
  type PuzzleEdges,
} from "@bsommers/framekit/react";

/**
 * Edges for the piece at (row, col) of a rows x cols board, order
 * [top, right, bottom, left]. Neighbours always interlock (tab <-> blank);
 * outer borders stay flat.
 */
export function pieceEdges(
  row: number,
  col: number,
  rows: number,
  cols: number,
): PuzzleEdges {
  return puzzleBoardEdges(rows, cols)[row][col];
}

const LABELS = ["Plan", "Build", "Test", "Ship", "Learn", "Repeat"];

/** A real jigsaw board: pieces are clipped to bezier tab/blank outlines. */
export function PuzzleBoard({
  rows = 2,
  cols = 3,
  tone = "primary",
  pieceSize = 140,
}: {
  rows?: number;
  cols?: number;
  tone?: string;
  pieceSize?: number;
}) {
  return (
    <KitPuzzleBoard
      rows={rows}
      cols={cols}
      tone={tone}
      pieceSize={pieceSize}
      renderPiece={(r, c) => LABELS[(r * cols + c) % LABELS.length]}
    />
  );
}
