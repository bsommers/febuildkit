import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Card,
  Chip,
  Divider,
  FK_FRAME_RECIPE_KEY,
  Frame,
  fkFrameRecipe,
  gisChakraConfig,
  toCssText,
  frameStyles,
} from "../src/chakra/index.js";

afterEach(() => cleanup());

describe("Chakra adapter (assumption Q5)", () => {
  it("exports fkFrame recipe", () => {
    expect(fkFrameRecipe.className).toBe("fk-frame");
    expect(FK_FRAME_RECIPE_KEY).toBe("fkFrame");
  });

  it("Frame sets recipe marker and cut var", () => {
    const { container } = render(
      <Frame cut={16} shape="ticket">
        x
      </Frame>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("fk-frame");
    expect(el.getAttribute("data-recipe")).toBe("fkFrame");
    expect(el.style.getPropertyValue("--fk-cut")).toBe("16px");
    expect(toCssText(frameStyles({ shape: "ticket" }))).toContain("mask-image");
  });

  it("Card/Chip presets and Divider css layering", () => {
    render(
      <>
        <Card>c</Card>
        <Chip>p</Chip>
        <Divider label="and" css={{ marginTop: 8 }} />
      </>,
    );
    expect(screen.getByText("c").className).toContain("fk-variant-elevated");
    expect(screen.getByText("p").tagName).toBe("SPAN");
    expect(screen.getByRole("separator").style.marginTop).toBe("8px");
  });

  it("theme bridge maps gis primary", () => {
    expect(gisChakraConfig.tokens.colors.gis.primary.solid.value).toBe(
      "#A15E3D",
    );
    expect(gisChakraConfig.tokens.radii.card.value).toBe("12px");
  });
});
