import { describe, it, expect } from "vitest";
import { theme } from "../../src/theme";

describe("theme", () => {
  it("is undefined or a named theme", () => {
    expect(theme === undefined || typeof theme.name === "string").toBe(true);
  });
});
