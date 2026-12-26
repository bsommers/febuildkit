import { describe, expect, it } from "vitest";
import { buttonStyles } from "../src/widgets/index.js";
import {
  toVueCssText,
  toVueDividerAttrs,
  toVueFrameAttrs,
  toVueStyle,
  toVueThemeAttrs,
} from "../src/vue/index.js";
import {
  toSolidDividerAttrs,
  toSolidFrameAttrs,
  toSolidStyle,
  toSolidThemeAttrs,
} from "../src/solid/index.js";
import {
  ARK_UI_PEERS,
  framekitTableStyles,
  framekitThemeToLumagrid,
  LUMAGRID_PEER,
  TANSTACK_TABLE_PEER,
} from "../src/peers/index.js";
import { themes } from "../src/core/index.js";

describe("vue adapter", () => {
  it("strips undefined from StyleObject", () => {
    const s = toVueStyle({ color: "red", padding: undefined });
    expect(s).toEqual({ color: "red" });
    expect(toVueCssText(buttonStyles({ tone: "primary" }))).toContain(":");
  });
  it("builds frame, theme, and divider v-bind attrs", () => {
    const frame = toVueFrameAttrs({ shape: "pill", variant: "solid", interactive: true });
    expect(frame.class).toBe("fk-frame fk-shape-pill fk-variant-solid fk-interactive");
    expect(frame.style.borderRadius).toBe("9999px");

    const theme = toVueThemeAttrs(themes.gis);
    expect(theme.class).toBe("fk-theme fk-theme-gis");
    expect(theme.style.backgroundColor).toBe(themes.gis.canvas);
    expect(theme.style["--fk-theme-canvas"]).toBe(themes.gis.canvas);

    const div = toVueDividerAttrs({ orientation: "vertical", variant: "dashed" });
    expect(div.role).toBe("separator");
    expect(div["aria-orientation"]).toBe("vertical");
    expect(div.class).toBe("fk-divider");
  });
});

describe("solid adapter", () => {
  it("maps StyleObject for style prop", () => {
    const s = toSolidStyle(buttonStyles({ tone: "success" }));
    expect(s.display || s.backgroundColor || Object.keys(s).length).toBeTruthy();
  });
  it("builds frame, theme, and divider JSX attrs", () => {
    const frame = toSolidFrameAttrs({ shape: "square", variant: "outline" });
    expect(frame.class).toBe("fk-frame fk-shape-square fk-variant-outline");
    expect(frame.style.borderRadius).toBe("0px");

    const theme = toSolidThemeAttrs(themes.gis);
    expect(theme.class).toBe("fk-theme fk-theme-gis");
    expect(theme.style.color).toBe(themes.gis.ink);

    const div = toSolidDividerAttrs({ variant: "fade" });
    expect(div.role).toBe("separator");
    expect(div["aria-orientation"]).toBe("horizontal");
    expect(div.class).toBe("fk-divider");
  });
});

describe("peer bridges", () => {
  it("maps gis theme into lumagrid-shaped bag", () => {
    const bridge = framekitThemeToLumagrid(themes.gis);
    expect(bridge.name).toBe("gis");
    expect(bridge.background).toBe(themes.gis.canvas);
    expect(bridge.primary).toBe(themes.gis.tones.primary.solid);
    expect(bridge.tones.primary).toEqual(themes.gis.tones.primary);
    expect(LUMAGRID_PEER.package).toBe("lumagrid");
  });
  it("builds TanStack Table style bridge with and without theme", () => {
    const def = framekitTableStyles();
    expect(def.table.borderColor).toBe("#cbd5e1");
    expect(def.headerButton.cursor).toBe("pointer");

    const gis = framekitTableStyles(themes.gis);
    expect(gis.table.backgroundColor).toBe(themes.gis.panel);
    expect(gis.table.color).toBe(themes.gis.ink);
    expect(gis.th.color).toBe(themes.gis.mutedText);
    expect(TANSTACK_TABLE_PEER.package).toBe("@tanstack/react-table");
  });
  it("exports Ark UI optional peer descriptors", () => {
    expect(ARK_UI_PEERS.react.package).toBe("@ark-ui/react");
    expect(ARK_UI_PEERS.vue.package).toBe("@ark-ui/vue");
    expect(ARK_UI_PEERS.solid.package).toBe("@ark-ui/solid");
  });
});

describe("adapter units and React hook exports", () => {
  it("adds px to bare numbers for Vue and Solid bindings", async () => {
    const { toVueStyle } = await import("../src/vue/index.js");
    const { toSolidStyle } = await import("../src/solid/index.js");
    const input = { width: 40, gap: 0, fontWeight: 600, "--fk-x": 3, color: "red", top: undefined };
    const expected = { width: "40px", gap: 0, fontWeight: 600, "--fk-x": 3, color: "red" };
    expect(toVueStyle(input)).toEqual(expected);
    expect(toSolidStyle(input)).toEqual(expected);
  });

  it("exports useCombobox from the React entry", async () => {
    const react = await import("../src/react/index.js");
    expect(typeof react.useCombobox).toBe("function");
  });
});
