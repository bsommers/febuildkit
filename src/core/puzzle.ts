import { hasOwn } from "./css.js";
import type { StyleObject } from "./types.js";

/** Edge kinds allowed in a puzzle piece. Anything else resolves to "flat". */
export const puzzleEdgeKinds = ["tab", "blank", "flat"] as const;
export type PuzzleEdgeKind = (typeof puzzleEdgeKinds)[number];

/** Order: [top, right, bottom, left]. */
export type PuzzleEdges = [
  PuzzleEdgeKind,
  PuzzleEdgeKind,
  PuzzleEdgeKind,
  PuzzleEdgeKind,
];

const EDGE_ALLOW: Record<PuzzleEdgeKind, true> = {
  tab: true,
  blank: true,
  flat: true,
};

/** Knob radius token. Constant string, never user input. */
const K = "var(--fk-cut, 12px)";

const EDGE_CENTER: Record<number, string> = {
  0: `50% ${K}`, // top
  1: `calc(100% - ${K}) 50%`, // right
  2: `50% calc(100% - ${K})`, // bottom
  3: `${K} 50%`, // left
};

const ALL_FLAT: PuzzleEdges = ["flat", "flat", "flat", "flat"];

function normaliseEdge(v: unknown): PuzzleEdgeKind {
  if (typeof v === "string" && hasOwn(EDGE_ALLOW, v)) {
    return v as PuzzleEdgeKind;
  }
  return "flat";
}

/** Coerce arbitrary input to a safe 4-tuple. Non-arrays become all-flat. */
export function normalisePuzzleEdges(edges: unknown): PuzzleEdges {
  if (!Array.isArray(edges)) return [...ALL_FLAT] as PuzzleEdges;
  return [
    normaliseEdge(edges[0]),
    normaliseEdge(edges[1]),
    normaliseEdge(edges[2]),
    normaliseEdge(edges[3]),
  ];
}

/**
 * Mask overlay for a puzzle piece (BUILD-SPEC §14).
 *
 * The body is the inset rectangle `k .. 100% - k`; each tab adds a circle of
 * radius `k` centred on the body edge, each blank subtracts one. Layers are
 * ordered blanks (subtract) → tabs (add) → body, so every subtract acts on
 * the accumulated tabs + body beneath it.
 *
 * `subtract` is used rather than `exclude`: a blank circle centred on the
 * body edge extends outside the body, and XOR would fill that outer half.
 */
export function puzzleMask(edges?: unknown): StyleObject {
  const e = normalisePuzzleEdges(edges);

  const blanks: string[] = [];
  const tabs: string[] = [];
  e.forEach((kind, i) => {
    if (kind === "blank") blanks.push(EDGE_CENTER[i]);
    else if (kind === "tab") tabs.push(EDGE_CENTER[i]);
  });

  const circle = (at: string) =>
    `radial-gradient(circle ${K} at ${at}, #000 99%, transparent 100%)`;

  const images: string[] = [];
  const sizes: string[] = [];
  const positions: string[] = [];
  const repeats: string[] = [];
  const composites: string[] = [];
  const webkitComposites: string[] = [];

  const push = (
    image: string,
    size: string,
    position: string,
    op: "add" | "subtract",
  ) => {
    images.push(image);
    sizes.push(size);
    positions.push(position);
    repeats.push("no-repeat");
    composites.push(op);
    webkitComposites.push(op === "add" ? "source-over" : "source-out");
  };

  for (const at of blanks) push(circle(at), "100% 100%", "0 0", "subtract");
  for (const at of tabs) push(circle(at), "100% 100%", "0 0", "add");
  // Body last: its own operator is never applied, so "add" is a no-op.
  push(
    "linear-gradient(#000 0 0)",
    `calc(100% - 2 * ${K}) calc(100% - 2 * ${K})`,
    "center",
    "add",
  );

  const image = images.join(", ");
  const size = sizes.join(", ");
  const position = positions.join(", ");
  const repeat = repeats.join(", ");
  const composite = composites.join(", ");
  const webkitComposite = webkitComposites.join(", ");

  return {
    maskImage: image,
    maskSize: size,
    maskPosition: position,
    maskRepeat: repeat,
    maskComposite: composite,
    WebkitMaskImage: image,
    WebkitMaskSize: size,
    WebkitMaskPosition: position,
    WebkitMaskRepeat: repeat,
    WebkitMaskComposite: webkitComposite,
  };
}
