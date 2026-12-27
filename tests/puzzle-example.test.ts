import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@bsommers/framekit/react", async () => await import("../src/react/index.js"));

const { PuzzleBoard, pieceEdges } = await import("../examples/puzzle/puzzle-board.js");

describe("puzzle example", () => {
  it("interlocks neighbouring pieces and keeps borders flat", () => {
    const rows = 2;
    const cols = 3;
    const comp = { tab: "blank", blank: "tab" } as const;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const e = pieceEdges(r, c, rows, cols);
        if (c + 1 < cols) expect(pieceEdges(r, c + 1, rows, cols)[3]).toBe(comp[e[1] as "tab" | "blank"]);
        if (r + 1 < rows) expect(pieceEdges(r + 1, c, rows, cols)[0]).toBe(comp[e[2] as "tab" | "blank"]);
      }
    expect(pieceEdges(0, 0, 2, 3)[0]).toBe("flat");
    expect(pieceEdges(0, 0, 2, 3)[3]).toBe("flat");
    expect(pieceEdges(1, 2, 2, 3)[1]).toBe("flat");
    expect(pieceEdges(1, 2, 2, 3)[2]).toBe("flat");
  });

  it("renders one clipped piece per cell", () => {
    const html = renderToStaticMarkup(createElement(PuzzleBoard, { rows: 2, cols: 3 }));
    expect(html.match(/data-piece=/g)).toHaveLength(6);
    expect(html).toContain("clipPathUnits");
  });
});
