import { describe, expect, it } from "vitest";
import { buttonStyles } from "../src/widgets/index.js";
import { toVueStyle, toVueCssText } from "../src/vue/index.js";
import { toSolidStyle } from "../src/solid/index.js";
import {
  framekitThemeToLumagrid,
  LUMAGRID_PEER,
} from "../src/peers/index.js";
import { themes } from "../src/core/index.js";

describe("vue adapter", () => {
  it("strips undefined from StyleObject", () => {
    const s = toVueStyle({ color: "red", padding: undefined });
    expect(s).toEqual({ color: "red" });
    expect(toVueCssText(buttonStyles({ tone: "primary" }))).toContain(":");
  });
});

describe("solid adapter", () => {
  it("maps StyleObject for style prop", () => {
    const s = toSolidStyle(buttonStyles({ tone: "success" }));
    expect(s.display || s.backgroundColor || Object.keys(s).length).toBeTruthy();
  });
});

describe("lumagrid peer bridge", () => {
  it("maps gis theme into lumagrid-shaped bag", () => {
    const bridge = framekitThemeToLumagrid(themes.gis);
    expect(bridge.name).toBe("gis");
    expect(bridge.background).toBe(themes.gis.canvas);
    expect(bridge.primary).toBe(themes.gis.tones.primary.solid);
    expect(bridge.tones.primary).toEqual(themes.gis.tones.primary);
    expect(LUMAGRID_PEER.package).toBe("lumagrid");
  });
});
