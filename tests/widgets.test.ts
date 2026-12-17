import { describe, expect, it } from "vitest";
import {
  buttonStyles,
  metricCardStyles,
  widgetCatalog,
} from "../src/widgets/index.js";
import { toCssText } from "../src/core/index.js";

describe("widgets", () => {
  it("exports a rich catalog", () => {
    expect(widgetCatalog.length).toBeGreaterThanOrEqual(25);
  });

  it("button styles are safe StyleObjects", () => {
    const s = buttonStyles({ tone: "primary", size: "md" });
    expect(s.display).toBe("inline-flex");
    expect(toCssText(s)).toContain("display: inline-flex");
  });

  it("metric card uses elevated frame surface", () => {
    const s = metricCardStyles();
    expect(s.boxShadow).toBeTruthy();
    expect(String(s.padding)).toBeTruthy();
  });
});
