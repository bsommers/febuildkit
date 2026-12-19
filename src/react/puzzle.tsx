import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  PUZZLE_INSET,
  puzzleBoardEdges,
  puzzleContentInsets,
  puzzlePiecePath,
  resolveTone,
  tones as builtInTones,
  type PuzzleEdges,
} from "../core/index.js";
import { useFramekit } from "./context.js";

export type PuzzlePieceProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  /** `[top, right, bottom, left]`: tab | blank | flat. Unknown values become flat. */
  edges?: PuzzleEdges | readonly string[];
  tone?: string;
  /** `solid` fills with the tone colour; `subtle` with its tint. */
  variant?: "solid" | "subtle";
  /** Element box size in px (tabs included). Omit to fill the parent (square). */
  size?: number;
  children?: ReactNode;
};

/**
 * Real jigsaw piece. Children are clipped to the jigsaw outline with an
 * inline `<clipPath clipPathUnits="objectBoundingBox">`; the border is an
 * overlaid non-scaling stroke path, and `drop-shadow` on the wrapper follows
 * the outline. The body is inset by `PUZZLE_INSET` so tabs stay inside the box;
 * children sit in `puzzleContentInsets(edges)`, clear of every blank.
 */
export const PuzzlePiece = forwardRef<HTMLDivElement, PuzzlePieceProps>(
  function PuzzlePiece(
    { edges, tone, variant = "solid", size, className, style, children, ...rest },
    ref,
  ) {
    const id = useId().replace(/[^A-Za-z0-9_-]/g, "");
    const clipId = `fk-pz-${id}`;
    const ctx = useFramekit();
    const colors = resolveTone(tone, ctx.tones ?? builtInTones);
    const d = puzzlePiecePath(edges);
    const fill = variant === "subtle" ? colors.subtle : colors.solid;
    const ink = variant === "subtle" ? colors.fg : colors.contrast;
    const stroke = `color-mix(in srgb, ${colors.solid} 55%, #000)`;

    const wrapper: CSSProperties = {
      position: "relative",
      width: size ?? "100%",
      aspectRatio: "1 / 1",
      filter: "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35))",
      ...style,
    };
    return (
      <div
        {...rest}
        ref={ref}
        className={["fk-puzzle-piece", className].filter(Boolean).join(" ")}
        style={wrapper}
      >
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={d} />
            </clipPath>
          </defs>
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: fill,
            color: ink,
            clipPath: `url(#${clipId})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: puzzleContentInsets(edges).map((n) => `${n * 100}%`).join(" "),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              overflow: "hidden",
            }}
          >
            {children}
          </div>
        </div>
        <svg
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}
        >
          <path
            d={d}
            fill="none"
            style={{ stroke, strokeWidth: 2, vectorEffect: "non-scaling-stroke", strokeLinejoin: "round" }}
          />
        </svg>
      </div>
    );
  },
);

export type PuzzleBoardProps = {
  rows?: number;
  cols?: number;
  /** Piece element size in px (tabs included). */
  pieceSize?: number;
  tone?: string;
  variant?: "solid" | "subtle";
  /** Pseudo-random tab directions; omit for a checkerboard. */
  seed?: number;
  /** Content for piece (row, col). Defaults to the 1-based index. */
  renderPiece?: (row: number, col: number) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** Grid of jigsaw pieces overlapped so every tab nests in its neighbour's blank. */
export function PuzzleBoard({
  rows = 2,
  cols = 3,
  pieceSize = 120,
  tone = "primary",
  variant = "solid",
  seed,
  renderPiece,
  className,
  style,
}: PuzzleBoardProps) {
  const board = puzzleBoardEdges(rows, cols, seed);
  const pitch = pieceSize * (1 - 2 * PUZZLE_INSET);
  const R = board.length;
  const C = board[0]?.length ?? 0;
  const pieces: ReactNode[] = [];
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      pieces.push(
        <PuzzlePiece
          key={`${r}-${c}`}
          data-piece={`${r}-${c}`}
          edges={board[r][c]}
          tone={tone}
          variant={variant}
          size={pieceSize}
          style={{ position: "absolute", left: c * pitch, top: r * pitch }}
        >
          {renderPiece ? renderPiece(r, c) : r * C + c + 1}
        </PuzzlePiece>,
      );
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: C ? (C - 1) * pitch + pieceSize : 0,
        height: R ? (R - 1) * pitch + pieceSize : 0,
        ...style,
      }}
    >
      {pieces}
    </div>
  );
}
