import { describe, expect, it } from "vitest";
import { normalizeDocPath, resolveRelative } from "../site-src/md-viewer.js";

describe("md-viewer path helpers", () => {
  it("accepts relative markdown paths", () => {
    expect(normalizeDocPath("purpose.md")).toBe("purpose.md");
    expect(normalizeDocPath("user-guide/README.md")).toBe("user-guide/README.md");
    expect(normalizeDocPath("docs/purpose.md")).toBe("purpose.md");
  });

  it("rejects traversal and schemes", () => {
    expect(normalizeDocPath("../../etc/passwd.md")).toBeNull();
    expect(normalizeDocPath("https://evil.example/x.md")).toBeNull();
    expect(normalizeDocPath("readme.txt")).toBeNull();
    // Leading slashes are normalized to relative paths inside the docs root.
    expect(normalizeDocPath("/purpose.md")).toBe("purpose.md");
  });

  it("resolves relatives without escaping root", () => {
    expect(resolveRelative("user-guide/README.md", "../purpose.md")).toBe("purpose.md");
    expect(resolveRelative("purpose.md", "../src/main.rs")).toBeNull();
  });
});
