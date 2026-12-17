import { describe, expect, it, vi } from "vitest";
import {
  SHADOW_STACK,
  createTone,
  frameClassName,
  frameStyles,
  shapeNames,
  shapes,
  toCssText,
  variantNames,
  dividerLineStyles,
} from "../src/core/index.js";

describe("frameStyles defaults", () => {
  it("applies rounded outline neutral md", () => {
    const s = frameStyles();
    expect(s.borderRadius).toBe("var(--fk-radius, 8px)");
    expect(s["--fk-radius"]).toBe("8px");
    expect(s.padding).toBe("16px");
    expect(s.borderColor).toBe("#CBD5E1");
  });

  it("maps shapes", () => {
    expect(frameStyles({ shape: "square" }).borderRadius).toBe("0px");
    expect(frameStyles({ shape: "pill" }).borderRadius).toBe("9999px");
    expect(frameStyles({ shape: "oval" }).borderRadius).toBe("50%");
    const circle = frameStyles({ shape: "circle" });
    expect(circle.borderRadius).toBe("50%");
    expect(circle.aspectRatio).toBe("1 / 1");
  });

  it("maps radius and padding tokens and raw lengths", () => {
    expect(frameStyles({ radius: "2xl" })["--fk-radius"]).toBe("24px");
    expect(frameStyles({ radius: "1.5rem" })["--fk-radius"]).toBe("1.5rem");
    expect(frameStyles({ radius: 20 })["--fk-radius"]).toBe("20px");
    expect(frameStyles({ padding: 0 }).padding).toBe("0px");
  });

  it("handles chamfer + cut", () => {
    const s = frameStyles({ shape: "chamfer", cut: 20 });
    expect(String(s.clipPath)).toMatch(/^polygon\(/);
    expect(String(s.clipPath)).toContain("var(--fk-cut, 12px)");
    expect(s["--fk-cut"]).toBe("20px");
  });

  it("stacks brutal + lg shadows", () => {
    const s = frameStyles({ variant: "brutal", elevation: "lg" });
    expect(s.boxShadow).toBe(SHADOW_STACK);
    expect(String(s["--fk-variant-shadow"])).toContain("4px 4px 0 0");
    expect(String(s["--fk-elevation-shadow"])).toContain("22px");
  });

  it("honors borderWidth override on dashed", () => {
    const s = frameStyles({ variant: "dashed", borderWidth: 5 });
    expect(s.borderWidth).toBe("var(--fk-border-width, 2px)");
    expect(s["--fk-border-width"]).toBe("5px");
  });

  it("resolves custom tones and falls back unknown", () => {
    const brand = createTone("#112233");
    expect(
      frameStyles({ variant: "solid", tone: "brand" }, { brand })
        .backgroundColor,
    ).toBe("#112233");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fallback = frameStyles({ variant: "solid", tone: "nope" });
    expect(fallback.backgroundColor).toBe("#334155");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("enumerates shapes and variants", () => {
    expect(shapeNames.length).toBeGreaterThanOrEqual(16);
    expect(variantNames.length).toBeGreaterThanOrEqual(15);
    for (const name of shapeNames) {
      expect(["radius", "clip", "mask"]).toContain(shapes[name].kind);
    }
    for (const shape of shapeNames) {
      for (const variant of variantNames) {
        for (const elevation of ["none", "lg", "glow"] as const) {
          const s = frameStyles({ shape, variant, elevation });
          for (const v of Object.values(s)) {
            expect(["string", "number", "undefined"]).toContain(typeof v);
          }
        }
      }
    }
  });
});

describe("toCssText / frameClassName", () => {
  it("serializes", () => {
    expect(
      toCssText({
        backgroundColor: "red",
        WebkitMaskImage: "none",
        "--fk-cut": "4px",
        padding: undefined,
      }),
    ).toBe(
      "background-color: red; -webkit-mask-image: none; --fk-cut: 4px;",
    );
  });

  it("builds class names", () => {
    expect(
      frameClassName({ shape: "pill", variant: "solid", interactive: true }),
    ).toBe("fk-frame fk-shape-pill fk-variant-solid fk-interactive");
  });
});

describe("dividers", () => {
  it("renders line styles", () => {
    expect(dividerLineStyles({ variant: "dashed" }).borderTop).toBe(
      "1px dashed #CBD5E1",
    );
    expect(dividerLineStyles({ variant: "double" }).borderTop).toMatch(
      /^3px double /,
    );
    expect(
      dividerLineStyles({ variant: "dotted", orientation: "vertical" })
        .borderLeft,
    ).toMatch(/dotted/);
    expect(
      dividerLineStyles({ variant: "fade", thickness: 2 }).height,
    ).toBe("2px");
  });
});
