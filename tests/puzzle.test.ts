import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import {
  frameClassName,
  frameStyles,
  puzzleEdgeKinds,
  puzzleMask,
  puzzlePiecePath,
  puzzleBoardEdges,
  PUZZLE_INSET,
  shapeNames,
  shapes,
  toCssText,
  type PuzzleEdgeKind,
  type PuzzleEdges,
  type StyleObject,
} from "../src/core/index.js";
import { PuzzlePiece } from "../src/react/index.js";
import { PuzzlePiece as ChakraPuzzlePiece } from "../src/chakra/index.js";

const KINDS: PuzzleEdgeKind[] = [...puzzleEdgeKinds];

function allCombos(): PuzzleEdges[] {
  const out: PuzzleEdges[] = [];
  for (const t of KINDS)
    for (const r of KINDS)
      for (const b of KINDS)
        for (const l of KINDS) out.push([t, r, b, l]);
  return out;
}

const FLAT: PuzzleEdges = ["flat", "flat", "flat", "flat"];

/** Parse toCssText output back into kebab-case prop -> value. */
function parseCssText(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/([A-Za-z-]+|--[A-Za-z0-9_-]+): ([^;]+);/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

const kebab = (p: string) =>
  p
    .replace(/^Webkit/, "-webkit")
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase();

describe("puzzleMask", () => {
  const decode = (image: unknown): string => {
    const m = /^url\(data:image\/svg\+xml,([^)]*)\)$/.exec(String(image));
    expect(m, String(image).slice(0, 60)).not.toBeNull();
    return decodeURIComponent(m![1]);
  };

  it("is a single stretched SVG layer for all 81 edge combinations", () => {
    const combos = allCombos();
    expect(combos).toHaveLength(81);
    for (const edges of combos) {
      const s = puzzleMask(edges);
      expect(s.maskSize).toBe("100% 100%");
      expect(s.maskRepeat).toBe("no-repeat");
      expect(s.maskComposite).toBeUndefined();
      expect(s.WebkitMaskImage).toBe(s.maskImage);
      for (const [prop, v] of Object.entries(s)) {
        expect(typeof v, `${prop} for ${edges}`).toBe("string");
        expect(String(v), `${prop} for ${edges}`).not.toMatch(/["'`<>;{}\\]/);
      }
      expect(String(s.maskImage)).not.toMatch(/\s/);
    }
  });

  it("embeds the puzzlePiecePath outline", () => {
    for (const edges of allCombos()) {
      const svg = decode(puzzleMask(edges).maskImage);
      expect(svg).toContain('viewBox="0 0 1 1"');
      expect(svg).toContain('preserveAspectRatio="none"');
      expect(svg).toContain(`d="${puzzlePiecePath(edges)}"`);
    }
  });

  it("uses no gradients, external resources or --fk-cut", () => {
    const s = String(puzzleMask(["tab", "blank", "tab", "blank"]).maskImage);
    expect(s).not.toContain("gradient");
    expect(s).not.toContain("fk-cut");
    expect(decode(s)).not.toMatch(/href|<image|<use|<script/i);
  });

  it("unknown edge values become flat", () => {
    const flat = puzzleMask(FLAT);
    expect(puzzleMask(["bogus", "bogus", "bogus", "bogus"] as unknown as PuzzleEdges)).toEqual(flat);
    expect(puzzleMask(["tab", "nope", undefined, null] as unknown as PuzzleEdges)).toEqual(
      puzzleMask(["tab", "flat", "flat", "flat"]),
    );
    expect(puzzleMask(["constructor", "__proto__", "toString", "hasOwnProperty"] as unknown as PuzzleEdges)).toEqual(flat);
    expect(puzzleMask(["TAB", " tab", "blank ", 1] as unknown as PuzzleEdges)).toEqual(flat);
  });

  it("non-array or missing edges are all flat", () => {
    const flat = puzzleMask(FLAT);
    expect(puzzleMask()).toEqual(flat);
    expect(puzzleMask(undefined)).toEqual(flat);
    expect(puzzleMask("tab" as unknown)).toEqual(flat);
    expect(puzzleMask({ 0: "tab" } as unknown)).toEqual(flat);
  });

  it("drops extra array entries and treats short arrays as flat", () => {
    expect(puzzleMask(["tab", "blank"] as unknown as PuzzleEdges)).toEqual(
      puzzleMask(["tab", "blank", "flat", "flat"]),
    );
  });

  it("flat-only mask is the inset body rectangle", () => {
    const svg = decode(puzzleMask(FLAT).maskImage);
    expect(svg).toContain(`d="${puzzlePiecePath(FLAT)}"`);
    expect(puzzlePiecePath(FLAT)).not.toContain("C");
  });

  it("toCssText round-trips every combo", () => {
    for (const edges of allCombos()) {
      const s = puzzleMask(edges);
      const parsed = parseCssText(toCssText(s));
      const expected: Record<string, string> = {};
      for (const [k, v] of Object.entries(s)) expected[kebab(k)] = String(v);
      expect(parsed).toEqual(expected);
    }
  });
});

describe("frameStyles with shape puzzle", () => {
  it("registers puzzle as a mask-kind shape", () => {
    expect(shapeNames).toContain("puzzle");
    expect(shapes.puzzle.kind).toBe("mask");
    expect(frameClassName({ shape: "puzzle" })).toContain("fk-shape-puzzle");
  });

  it("overlays puzzleMask(edges) when shape is puzzle", () => {
    const edges: PuzzleEdges = ["tab", "blank", "flat", "tab"];
    const s = frameStyles({ shape: "puzzle", edges });
    const m = puzzleMask(edges);
    for (const [k, v] of Object.entries(m)) expect(s[k]).toBe(v);
    expect(s.borderRadius).toBe("0px");
  });

  it("defaults to all-flat edges when none are given", () => {
    const s = frameStyles({ shape: "puzzle" });
    expect(s.maskImage).toBe(puzzleMask(FLAT).maskImage);
  });

  it("does not add a puzzle mask for other shapes", () => {
    const s = frameStyles({ shape: "rounded", edges: ["tab", "tab", "tab", "tab"] });
    expect(s.maskImage).toBeUndefined();
    expect(s.WebkitMaskImage).toBeUndefined();
  });

  it("works with variants, elevations and cut", () => {
    const s = frameStyles({
      shape: "puzzle",
      variant: "solid",
      elevation: "lg",
      cut: 8,
      edges: ["blank", "tab", "blank", "tab"],
    });
    expect(s["--fk-cut"]).toBe("8px");
    expect(String(s.maskImage)).toContain("data:image/svg+xml");
    expect(() => toCssText(s)).not.toThrow();
  });

  it("serialises through toCssText", () => {
    const css = toCssText(frameStyles({ shape: "puzzle", edges: ["tab", "flat", "flat", "flat"] }));
    expect(css).toContain("mask-image: url(data:image/svg+xml,");
    expect(css).toContain("-webkit-mask-size: 100% 100%;");
  });

  it("keeps the padding scale (percent padding would follow the parent's width)", () => {
    const edges: PuzzleEdges = ["blank", "tab", "flat", "blank"];
    expect(frameStyles({ shape: "puzzle", edges }).padding).toBe(
      frameStyles({ shape: "rounded" }).padding,
    );
    expect(String(frameStyles({ shape: "puzzle", edges }).padding)).not.toContain("%");
  });
});

describe("PuzzlePiece components", () => {
  it("React PuzzlePiece clips children with an objectBoundingBox clipPath", () => {
    const html = renderToStaticMarkup(
      createElement(PuzzlePiece, { edges: ["tab", "blank", "flat", "flat"] }, "x"),
    );
    expect(html).toContain('clipPathUnits="objectBoundingBox"');
    expect(html).toContain("clip-path:url(#fk-pz-");
    expect(html).toContain("non-scaling-stroke");
    expect(html).toContain("drop-shadow");
  });

  it("Chakra PuzzlePiece emits the puzzle mask inline and no edges attribute", () => {
    const html = renderToStaticMarkup(
      createElement(ChakraPuzzlePiece, { edges: ["tab", "flat", "flat", "flat"] }),
    );
    expect(html).toContain("fk-shape-puzzle");
    expect(html).toContain("mask-image:");
    expect(html).not.toContain("edges=");
  });
});
