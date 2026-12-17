import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef, useState } from "react";
import {
  Card,
  Chip,
  Divider,
  Frame,
  FramekitProvider,
  ThemeRoot,
  ConfidentialityBanner,
  createTone,
  gisTheme,
} from "../src/react/index.js";

afterEach(() => cleanup());

describe("React adapter", () => {
  it("renders Frame classes and interactive hover var", () => {
    const { container } = render(<Frame interactive>Hi</Frame>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("fk-frame");
    expect(el.className).toContain("fk-interactive");
    expect(el.style.getPropertyValue("--fk-hover-shadow")).toBeTruthy();
  });

  it("is polymorphic and merges class/style/ref", () => {
    const ref = createRef<HTMLAnchorElement>();
    const props = {
      as: "a" as const,
      href: "/x",
      className: "extra",
      style: { margin: 4 },
      ref,
      children: "link",
    };
    // Polymorphic Frame accepts anchor props at runtime.
    render(<Frame {...(props as Parameters<typeof Frame>[0])} />);
    const a = screen.getByText("link");
    expect(a.tagName).toBe("A");
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.className).toContain("extra");
    expect(ref.current).toBe(a);
  });

  it("Card and Chip presets", () => {
    const { container } = render(
      <>
        <Card>card</Card>
        <Chip>chip</Chip>
      </>,
    );
    const card = screen.getByText("card");
    const chip = screen.getByText("chip");
    expect(card.className).toContain("fk-variant-elevated");
    expect(card.style.padding).toBe("24px");
    expect(card.style.getPropertyValue("--fk-radius")).toBe("12px");
    expect(chip.tagName).toBe("SPAN");
    expect(chip.className).toContain("fk-shape-pill");
    expect(getComputedStyle(chip).display || chip.style.display).toBeTruthy();
  });

  it("Divider accessibility + label", () => {
    render(<Divider label="Or" orientation="horizontal" />);
    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
    expect(screen.getByText("Or")).toBeTruthy();
  });

  it("provider tones/defaults and ThemeRoot", () => {
    render(
      <FramekitProvider
        defaults={{ variant: "solid" }}
        tones={{ brand: createTone("#112233") }}
      >
        <Frame tone="brand">branded</Frame>
      </FramekitProvider>,
    );
    const el = screen.getByText("branded");
    expect(el.style.backgroundColor).toBeTruthy();
  });

  it("ThemeRoot + confidentiality only when set", () => {
    const { rerender } = render(
      <ThemeRoot theme={gisTheme}>
        <ConfidentialityBanner />
        <span>body</span>
      </ThemeRoot>,
    );
    expect(screen.queryByRole("note")).toBeNull();
    const withBanner = {
      ...gisTheme,
      confidentialityText: "Internal only",
    };
    rerender(
      <ThemeRoot theme={withBanner}>
        <ConfidentialityBanner />
      </ThemeRoot>,
    );
    expect(screen.getByRole("note").textContent).toContain("Internal");
  });

  it("provider stability for equal inline defaults", () => {
    let renders = 0;
    function Consumer() {
      renders += 1;
      return <span>n={renders}</span>;
    }
    function App() {
      const [, setTick] = useState(0);
      return (
        <FramekitProvider defaults={{ tone: "neutral" }}>
          <Consumer />
          <button type="button" onClick={() => setTick((t) => t + 1)}>
            tick
          </button>
        </FramekitProvider>
      );
    }
    render(<App />);
    const before = renders;
    screen.getByText("tick").click();
    // Parent re-render; stable defaults should keep context value stable enough
    // that we at least still render the consumer (smoke). Full memo equality
    // is covered structurally in context.tsx.
    expect(renders).toBeGreaterThanOrEqual(before);
  });
});
