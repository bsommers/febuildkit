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

// ---------------------------------------------------------------------------
// Real jigsaw outline (SVG path in normalised 0..1 element coordinates)
// ---------------------------------------------------------------------------

/**
 * Fraction of the element box reserved on each side for outward tabs.
 * The piece body spans `PUZZLE_INSET .. 1 - PUZZLE_INSET`. Tab depth is
 * `0.295 * body` (about 0.18), which fits inside the inset.
 */
export const PUZZLE_INSET = 0.19;

type Pt = readonly [number, number];
type Seg =
  | { k: "L"; to: Pt }
  | { k: "C"; c1: Pt; c2: Pt; to: Pt };

/**
 * One edge in its canonical frame: u runs 0..1 along the edge, v is the
 * outward bulge (positive = tab). Neck narrows near u=0.44..0.57, the head
 * flares to a rounded knob. Deliberately asymmetric (organic look).
 */
const TAB: readonly Seg[] = [
  { k: "L", to: [0.36, 0] },
  { k: "C", c1: [0.43, 0.005], c2: [0.46, 0.035], to: [0.44, 0.085] },
  { k: "C", c1: [0.425, 0.13], c2: [0.355, 0.15], to: [0.355, 0.205] },
  { k: "C", c1: [0.355, 0.265], c2: [0.425, 0.295], to: [0.5, 0.295] },
  { k: "C", c1: [0.58, 0.295], c2: [0.65, 0.255], to: [0.645, 0.2] },
  { k: "C", c1: [0.64, 0.15], c2: [0.585, 0.13], to: [0.565, 0.085] },
  { k: "C", c1: [0.545, 0.035], c2: [0.57, 0.005], to: [0.64, 0] },
  { k: "L", to: [1, 0] },
];

function fmt(n: number): string {
  const v = Math.round(n * 10000) / 10000;
  return String(Object.is(v, -0) ? 0 : v);
}

/** Reverse a segment chain that starts at `start` (end becomes new start). */
function reverseSegs(start: Pt, segs: readonly Seg[]): Seg[] {
  const froms: Pt[] = [];
  let from: Pt = start;
  for (const s of segs) {
    froms.push(from);
    from = s.to;
  }
  const out: Seg[] = [];
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    out.push(
      s.k === "L"
        ? { k: "L", to: froms[i] }
        : { k: "C", c1: s.c2, c2: s.c1, to: froms[i] },
    );
  }
  return out;
}

/**
 * Closed SVG path `d` for a jigsaw piece, in normalised 0..1 coordinates of
 * the element box (body inset by {@link PUZZLE_INSET}). Flat edges are
 * straight lines; tab/blank edges are cubic-bezier knobs. Complementary edges
 * of neighbours trace the identical curve, so boards interlock with no gaps.
 * Built only from numbers; unknown edge values resolve to flat.
 */
export function puzzlePiecePath(edges?: unknown): string {
  const e = normalisePuzzleEdges(edges);
  const I = PUZZLE_INSET;
  const L = 1 - 2 * I;

  // Physical (u along edge, v outward) -> element coordinates per side.
  const map: ((u: number, v: number) => Pt)[] = [
    (u, v) => [I + u * L, I - v * L], // top (left->right)
    (u, v) => [1 - I + v * L, I + u * L], // right (top->bottom)
    (u, v) => [I + u * L, 1 - I + v * L], // bottom (physical left->right)
    (u, v) => [I - v * L, I + u * L], // left (physical top->bottom)
  ];

  const side = (i: number, kind: PuzzleEdgeKind): string => {
    const sign = kind === "tab" ? 1 : -1;
    let segs: Seg[] =
      kind === "flat"
        ? [{ k: "L", to: [1, 0] }]
        : TAB.map((s): Seg =>
            s.k === "L"
              ? { k: "L", to: [s.to[0], s.to[1] * sign] }
              : {
                  k: "C",
                  c1: [s.c1[0], s.c1[1] * sign],
                  c2: [s.c2[0], s.c2[1] * sign],
                  to: [s.to[0], s.to[1] * sign],
                },
          );
    // Clockwise traversal of bottom/left runs against the physical frame.
    if (i >= 2) segs = reverseSegs([0, 0], segs).map((s) => s);
    const tr = (p: Pt) => map[i](p[0], p[1]);
    return segs
      .map((s) => {
        const t = tr(s.to);
        if (s.k === "L") return `L${fmt(t[0])} ${fmt(t[1])}`;
        const a = tr(s.c1);
        const b = tr(s.c2);
        return `C${fmt(a[0])} ${fmt(a[1])} ${fmt(b[0])} ${fmt(b[1])} ${fmt(t[0])} ${fmt(t[1])}`;
      })
      .join("");
  };

  return `M${fmt(I)} ${fmt(I)}${side(0, e[0])}${side(1, e[1])}${side(2, e[2])}${side(3, e[3])}Z`;
}

/** Bounds of the TAB control points (so of the curve): u along the edge, v depth. */
const KNOB_U: readonly [number, number] = [0.355, 0.65];
const KNOB_V = 0.295;
const LABEL_PAD = 0.03;

/**
 * Insets `[top, right, bottom, left]` (fractions of the element box) for a
 * content box that no blank cuts into. Candidates are the body pulled in on
 * blank sides only, and, when a side is blank, the full-width band above or
 * below the side knobs (if that edge is not blank). The widest wins; ties keep
 * the centred box.
 */
export function puzzleContentInsets(
  edges?: unknown,
): readonly [number, number, number, number] {
  const e = normalisePuzzleEdges(edges);
  const I = PUZZLE_INSET;
  const L = 1 - 2 * I;
  const flat = I + LABEL_PAD;
  const deep = I + KNOB_V * L + LABEL_PAD;
  const aboveKnobs = 1 - (I + KNOB_U[0] * L - LABEL_PAD);
  const belowKnobs = I + KNOB_U[1] * L + LABEL_PAD;
  const r4 = (n: number) => Math.round(n * 10000) / 10000;

  const ins = e.map((k) => (k === "blank" ? deep : flat));
  let best: number[] = ins;
  const width = (b: number[]) => 1 - b[1] - b[3];
  if (e[1] === "blank" || e[3] === "blank") {
    if (e[0] !== "blank") {
      const top = [flat, flat, aboveKnobs, flat];
      if (width(top) > width(best)) best = top;
    }
    if (e[2] !== "blank") {
      const bottom = [belowKnobs, flat, flat, flat];
      if (width(bottom) > width(best)) best = bottom;
    }
  }
  return [r4(best[0]), r4(best[1]), r4(best[2]), r4(best[3])];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Complementary edges for a `rows x cols` board, indexed `[row][col]`, each
 * `[top, right, bottom, left]`. Outer borders are flat; every shared seam is
 * tab on one side and blank on the other. Without `seed` the seams alternate
 * in a deterministic checkerboard; with a seed they are pseudo-random.
 */
export function puzzleBoardEdges(
  rows: number,
  cols: number,
  seed?: number,
): PuzzleEdges[][] {
  const clamp = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(64, Math.floor(n))) : 0);
  const R = clamp(rows);
  const C = clamp(cols);
  const rnd = seed === undefined || !Number.isFinite(seed) ? null : mulberry32(seed);
  const pick = (r: number, c: number, salt: number): boolean =>
    rnd ? rnd() < 0.5 : (r + c + salt) % 2 === 0;
  const flip = (k: PuzzleEdgeKind): PuzzleEdgeKind =>
    k === "tab" ? "blank" : k === "blank" ? "tab" : "flat";

  const right: PuzzleEdgeKind[][] = [];
  const down: PuzzleEdgeKind[][] = [];
  for (let r = 0; r < R; r++) {
    right.push([]);
    down.push([]);
    for (let c = 0; c < C; c++) {
      right[r].push(c < C - 1 ? (pick(r, c, 0) ? "tab" : "blank") : "flat");
      down[r].push(r < R - 1 ? (pick(r, c, 1) ? "blank" : "tab") : "flat");
    }
  }
  const out: PuzzleEdges[][] = [];
  for (let r = 0; r < R; r++) {
    out.push([]);
    for (let c = 0; c < C; c++) {
      out[r].push([
        r === 0 ? "flat" : flip(down[r - 1][c]),
        right[r][c],
        down[r][c],
        c === 0 ? "flat" : flip(right[r][c - 1]),
      ]);
    }
  }
  return out;
}
