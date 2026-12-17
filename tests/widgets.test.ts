import { describe, expect, it } from "vitest";
import {
  buttonStyles,
  drawerPanelStyles,
  iconButtonStyles,
  metricCardStyles,
  popoverPanelStyles,
  switchTrackStyles,
  widgetCatalog,
} from "../src/widgets/index.js";
import { toCssText } from "../src/core/index.js";

describe("widgets", () => {
  it("exports a rich catalog", () => {
    expect(widgetCatalog.length).toBeGreaterThanOrEqual(35);
    expect(widgetCatalog).toContain("IconButton");
    expect(widgetCatalog).toContain("Drawer");
    expect(widgetCatalog).toContain("Switch");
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

  it("gap widgets produce StyleObjects", () => {
    expect(iconButtonStyles({ size: "sm" }).width).toBe(28);
    expect(switchTrackStyles(true).width).toBe(40);
    expect(drawerPanelStyles("left").left).toBe(0);
    expect(popoverPanelStyles().position).toBe("absolute");
  });
});
