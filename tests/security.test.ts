import { describe, expect, it } from "vitest";
import {
  createTone,
  frameClassName,
  frameStyles,
  isSafeCssValue,
  toCssText,
  toLength,
} from "../src/core/index.js";

const BAD = [
  "1px; background:url(x)",
  '0" onmouseover="alert(1)',
  "1px}body{display:none",
  "url(evil)",
  "1px /* comment */",
  "expression(alert(1))",
  "1px\nbackground:red",
];

describe("security", () => {
  it("never resolves inherited Object names", () => {
    for (const name of ["toString", "constructor", "__proto__", "valueOf"]) {
      const s = frameStyles({
        shape: name as never,
        variant: name as never,
        elevation: name as never,
        tone: name,
      });
      expect(s.borderRadius).toBe("var(--fk-radius, 8px)");
      expect(frameClassName({ shape: name, variant: name })).toBe(
        "fk-frame fk-shape-rounded fk-variant-outline",
      );
    }
  });

  it("rejects unsafe lengths", () => {
    for (const v of BAD) {
      expect(isSafeCssValue(v)).toBe(false);
      expect(() => toLength(v)).toThrow(TypeError);
      expect(() => frameStyles({ cut: v })).toThrow(TypeError);
      expect(() => frameStyles({ padding: v })).toThrow(TypeError);
      expect(() => frameStyles({ radius: v })).toThrow(TypeError);
      expect(() => frameStyles({ borderWidth: v })).toThrow(TypeError);
    }
  });

  it("createTone rejects unsafe values", () => {
    expect(() => createTone("red; background:url(x)")).toThrow(TypeError);
    expect(() => createTone("#112233", { fg: "url(x)" })).toThrow(TypeError);
    expect(() =>
      frameStyles(
        { tone: "bad" },
        { bad: createTone("#112233") /* can't inject after create */ },
      ),
    ).not.toThrow();
    expect(() =>
      frameStyles(
        { tone: "x" },
        {
          x: {
            solid: "url(x)",
            contrast: "#fff",
            fg: "#000",
            subtle: "#fff",
            muted: "#fff",
            border: "#000",
            accent: "#000",
            surface: "#fff",
            ink: "#000",
          },
        },
      ),
    ).toThrow(TypeError);
  });

  it("toCssText guards", () => {
    expect(() => toCssText({ "bad name": "1" })).toThrow(TypeError);
    expect(() => toCssText({ color: "red; }" })).toThrow(TypeError);
    expect(() => toCssText({ width: NaN })).toThrow(TypeError);
    expect(() => toCssText({ width: Infinity })).toThrow(TypeError);
  });

  it("allows safe calc/clamp/color-mix and ticket+glass+glow", () => {
    expect(isSafeCssValue("calc(100% - 12px)")).toBe(true);
    expect(isSafeCssValue("clamp(1rem, 2vw, 2rem)")).toBe(true);
    expect(
      toCssText(
        frameStyles({ shape: "ticket", variant: "glass", elevation: "glow" }),
      ),
    ).toContain("mask-image");
  });

  it("unit rules", () => {
    expect(
      toCssText({
        gap: 6,
        fontWeight: 500,
        lineHeight: 1.5,
        zIndex: 2,
        margin: 0,
        "--fk-x": 3,
      }),
    ).toBe(
      "gap: 6px; font-weight: 500; line-height: 1.5; z-index: 2; margin: 0; --fk-x: 3;",
    );
  });
});
