import { describe, expect, it, vi } from "vitest";
import {
  createControllableState,
  getComboboxProps,
  getDialogProps,
  getFocusTrapIndex,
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
  it("getFocusTrapIndex wraps Tab/Shift+Tab at boundaries", () => {
    expect(getFocusTrapIndex({ key: "Tab" }, 2, 3)).toBe(0);
    expect(getFocusTrapIndex({ key: "Tab" }, 1, 3)).toBeNull();
    expect(getFocusTrapIndex({ key: "Tab", shiftKey: true }, 0, 3)).toBe(2);
    expect(getFocusTrapIndex({ key: "Tab", shiftKey: true }, 1, 3)).toBeNull();
    expect(getFocusTrapIndex({ key: "Enter" }, 0, 3)).toBeNull();
    expect(getFocusTrapIndex({ key: "Tab" }, 0, 0)).toBeNull();
  });
});

describe("tabs", () => {
  const items = [{ id: "a" }, { id: "b", disabled: true }, { id: "c" }];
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
  it("roving arrow keys skip disabled items and wrap", () => {
    const onValueChange = vi.fn();
    const onFocusTab = vi.fn();
    const t = getTabsProps({ value: "a", onValueChange, onFocusTab, items });
    const preventDefault = vi.fn();
    t.getTab("a").onKeyDown({ key: "ArrowRight", preventDefault });
    expect(preventDefault).toHaveBeenCalled();
    expect(onFocusTab).toHaveBeenCalledWith("c");
    expect(onValueChange).toHaveBeenCalledWith("c");
    t.getTab("a").onKeyDown({ key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith("c");
    t.getTab("c").onKeyDown({ key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith("a");
    t.getTab("a").onKeyDown({ key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith("c");
  });
  it("vertical orientation uses ArrowUp/ArrowDown and respects manual mode", () => {
    const onValueChange = vi.fn();
    const onFocusTab = vi.fn();
    const t = getTabsProps({
      value: "a",
      orientation: "vertical",
      activationMode: "manual",
      onValueChange,
      onFocusTab,
      items,
    });
    expect(t.tablist["aria-orientation"]).toBe("vertical");
    t.getTab("a").onKeyDown({ key: "ArrowRight" });
    expect(onFocusTab).not.toHaveBeenCalled();
    t.getTab("a").onKeyDown({ key: "ArrowDown" });
    expect(onFocusTab).toHaveBeenCalledWith("c");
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
  it("handles keyboard navigation, disabled skipping, Enter, Escape, and click", () => {
    const items = [
      { id: "o1", label: "One" },
      { id: "o2", label: "Two", disabled: true },
      { id: "o3", label: "Three" },
    ];
    const onHighlightChange = vi.fn();
    const onOpenChange = vi.fn();
    const onSelect = vi.fn();
    const c = getComboboxProps({
      open: true,
      inputValue: "",
      highlightedId: "o1",
      items,
      onHighlightChange,
      onOpenChange,
      onSelect,
    });
    c.input.onKeyDown({ key: "ArrowDown" });
    expect(onHighlightChange).toHaveBeenCalledWith("o3");
    c.input.onKeyDown({ key: "ArrowUp" });
    expect(onHighlightChange).toHaveBeenLastCalledWith("o3");
    c.input.onKeyDown({ key: "Home" });
    expect(onHighlightChange).toHaveBeenLastCalledWith("o1");
    c.input.onKeyDown({ key: "End" });
    expect(onHighlightChange).toHaveBeenLastCalledWith("o3");
    c.input.onKeyDown({ key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("o1");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    c.getOption("o2").onClick();
    expect(onSelect).toHaveBeenCalledTimes(1);
    c.getOption("o3").onClick();
    expect(onSelect).toHaveBeenLastCalledWith("o3");
    c.input.onKeyDown({ key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
