import { describe, expect, it, vi } from "vitest";
import {
  createControllableState,
  getComboboxProps,
  getDialogProps,
  getTabsProps,
} from "../src/headless/index.js";

describe("controllable", () => {
  it("uncontrolled updates and notifies", () => {
    const onChange = vi.fn();
    const s = createControllableState({ fallback: 1, onChange });
    s.set(2);
    s.set(2);
    expect(s.get()).toBe(2);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("controlled keeps value", () => {
    const onChange = vi.fn();
    const s = createControllableState({ value: 1, fallback: 0, onChange });
    s.set(5);
    expect(s.get()).toBe(1);
    expect(onChange).toHaveBeenCalledWith(5);
  });
});

describe("dialog", () => {
  it("builds aria props", () => {
    const p = getDialogProps({ open: true, titleId: "t", describedById: "d" });
    expect(p.content.role).toBe("dialog");
    expect(p.content["aria-labelledby"]).toBe("t");
    expect(p.content["aria-describedby"]).toBe("d");
    expect(p.trigger["aria-expanded"]).toBe(true);
  });
  it("Escape closes, other keys do not", () => {
    const onOpenChange = vi.fn();
    const p = getDialogProps({ open: true, titleId: "t", onOpenChange });
    p.content.onKeyDown({ key: "a" });
    expect(onOpenChange).not.toHaveBeenCalled();
    p.content.onKeyDown({ key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith({ open: false, reason: "escape" });
    p.closeButton.onClick();
    expect(onOpenChange).toHaveBeenLastCalledWith({ open: false, reason: "close-button" });
  });
});

describe("tabs", () => {
  const items = [{ id: "a" }, { id: "b", disabled: true }];
  it("aria-selected and panel linkage", () => {
    const onValueChange = vi.fn();
    const t = getTabsProps({ value: "a", onValueChange, items });
    expect(t.tablist.role).toBe("tablist");
    expect(t.getTab("a")["aria-selected"]).toBe(true);
    expect(t.getTab("b")["aria-selected"]).toBe(false);
    expect(t.getTab("a")["aria-controls"]).toBe(t.getTabPanel("a").id);
    expect(t.getTabPanel("a")["aria-labelledby"]).toBe(t.getTab("a").id);
    expect(t.getTabPanel("b").hidden).toBe(true);
    t.getTab("b").onClick();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("combobox", () => {
  it("exposes expanded/activedescendant", () => {
    const c = getComboboxProps({ open: true, inputValue: "", highlightedId: "o1" });
    expect(c.input["aria-expanded"]).toBe(true);
    expect(c.input["aria-activedescendant"]).toBe("o1");
    expect(c.getOption("o1", true)["aria-selected"]).toBe(true);
  });
});
