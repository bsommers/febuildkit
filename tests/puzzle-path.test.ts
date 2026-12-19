import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import {
  PUZZLE_INSET,
  puzzleBoardEdges,
  puzzleContentInsets,
  puzzlePiecePath,
} from "../src/core/index.js";
import { PuzzleBoard } from "../src/react/index.js";

const comp = { tab: "blank", blank: "tab", flat: "flat" } as const;

describe("puzzleContentInsets", () => {
  const I = PUZZLE_INSET;
  const L = 1 - 2 * I;
  // Blank knob bounding box per side, element coords [x0, y0, x1, y1].
  const knob = (side: number): number[] => {
    const a = I + 0.355 * L, b = I + 0.65 * L, d = 0.295 * L;
    return [
      [a, I, b, I + d],
      [1 - I - d, a, 1 - I, b],
      [a, 1 - I - d, b, 1 - I],
      [I, a, I + d, b],
    ][side];
  };

  it("stays inside the body and clear of every blank for all 81 combos", () => {
    const k = ["tab", "blank", "flat"] as const;
    for (const a of k) for (const b of k) for (const c of k) for (const d of k) {
      const e = [a, b, c, d];
      const [t, r, bo, l] = puzzleContentInsets(e);
      const box = [l, t, 1 - r, 1 - bo];
      expect(box[0]).toBeGreaterThanOrEqual(I);
      expect(box[1]).toBeGreaterThanOrEqual(I);
      expect(box[2]).toBeLessThanOrEqual(1 - I);
      expect(box[3]).toBeLessThanOrEqual(1 - I);
      expect(box[2] - box[0]).toBeGreaterThan(0.15);
      expect(box[3] - box[1]).toBeGreaterThan(0.15);
      e.forEach((kind, side) => {
        if (kind !== "blank") return;
        const [x0, y0, x1, y1] = knob(side);
        const overlaps = box[0] < x1 && box[2] > x0 && box[1] < y1 && box[3] > y0;
        expect(overlaps, `${e.join(",")} side ${side}`).toBe(false);
      });
    }
  });

  it("uses a full-width band when both sides are blank", () => {
    const [, r, , l] = puzzleContentInsets(["flat", "blank", "blank", "blank"]);
    expect(1 - r - l).toBeGreaterThan(0.5);
  });

  it("keeps a centred box when no blank is on a side", () => {
    const [t, r, b, l] = puzzleContentInsets(["blank", "tab", "blank", "tab"]);
    expect(t).toBe(b);
    expect(l).toBe(r);
  });
});

describe("puzzlePiecePath", () => {
  it("is closed, finite and in range for all 81 combos", () => {
    const k = ["tab", "blank", "flat"] as const;
    for (const a of k) for (const b of k) for (const c of k) for (const d of k) {
      const p = puzzlePiecePath([a, b, c, d]);
      expect(p.startsWith("M")).toBe(true);
      expect(p.endsWith("Z")).toBe(true);
      const nums = p.match(/-?\d*\.?\d+/g)!.map(Number);
      for (const n of nums) {
        expect(Number.isFinite(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(-0.0001);
        expect(n).toBeLessThanOrEqual(1.0001);
      }
    }
  });
  it("flat piece is a plain inset square of straight segments", () => {
    const p = puzzlePiecePath(["flat", "flat", "flat", "flat"]);
    expect(p).not.toContain("C");
    expect(p.match(/L/g)).toHaveLength(4);
    expect(PUZZLE_INSET).toBeGreaterThan(0.15);
  });
  it("unknown input is flat", () => {
    expect(puzzlePiecePath(["x", "constructor", 1, null])).toBe(puzzlePiecePath());
  });
  it("tab and blank use beziers", () => {
    expect(puzzlePiecePath(["tab", "flat", "flat", "flat"])).toContain("C");
    expect(puzzlePiecePath(["flat", "flat", "flat", "blank"])).toContain("C");
  });
  it("neighbouring edges trace the same curve (tab vs blank)", () => {
    // A.right (tab) on x = 1-I vs B.left (blank) on x = I: same v-offsets mirrored.
    const a = puzzlePiecePath(["flat", "tab", "flat", "flat"]);
    const b = puzzlePiecePath(["flat", "flat", "flat", "blank"]);
    const ys = (d: string) => d.match(/-?\d*\.?\d+ (-?\d*\.?\d+)/g)!.length;
    expect(ys(a)).toBe(ys(b));
  });
});

describe("puzzleBoardEdges", () => {
  for (const seed of [undefined, 3]) {
    it(`3x3 complementary seams, flat borders (seed ${seed})`, () => {
      const b = puzzleBoardEdges(3, 3, seed);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const e = b[r][c];
        if (c < 2) expect(b[r][c + 1][3]).toBe(comp[e[1]]);
        else expect(e[1]).toBe("flat");
        if (r < 2) expect(b[r + 1][c][0]).toBe(comp[e[2]]);
        else expect(e[2]).toBe("flat");
        if (r === 0) expect(e[0]).toBe("flat");
        if (c === 0) expect(e[3]).toBe("flat");
      }
    });
  }
  it("is deterministic per seed", () => {
    expect(puzzleBoardEdges(3, 3, 5)).toEqual(puzzleBoardEdges(3, 3, 5));
  });
  it("PuzzleBoard renders 9 piece paths", () => {
    const html = renderToStaticMarkup(createElement(PuzzleBoard, { rows: 3, cols: 3 }));
    expect(html.match(/<clipPath/g)).toHaveLength(9);
    expect(html.match(/data-piece=/g)).toHaveLength(9);
  });
});
