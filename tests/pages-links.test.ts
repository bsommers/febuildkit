import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const docsDir = resolve(here, "../docs");
const indexHtml = join(docsDir, "index.html");

describe("GitHub Pages assets", () => {
  it("ships md-viewer bundle and .nojekyll", () => {
    expect(existsSync(join(docsDir, ".nojekyll"))).toBe(true);
    expect(existsSync(join(docsDir, "assets/js/md-viewer.js"))).toBe(true);
    expect(existsSync(join(docsDir, "assets/js/style-selector.js"))).toBe(true);
    expect(existsSync(join(docsDir, "assets/logo.svg"))).toBe(true);
    expect(existsSync(join(docsDir, "assets/icon.svg"))).toBe(true);
    expect(existsSync(join(docsDir, "examples-gallery.html"))).toBe(true);
  });

  it("mounts bilism-style skin selector on hub and gallery pages", () => {
    for (const page of ["index.html", "examples-gallery.html"]) {
      const html = readFileSync(join(docsDir, page), "utf8");
      expect(html).toContain('data-style-selector-mount');
      expect(html).toContain('data-skin="grid"');
      expect(html).toContain("style-selector.js");
      expect(html).toContain("framekit-site-skin");
    }
    const css = readFileSync(join(docsDir, "assets/css/site.css"), "utf8");
    for (const skin of [
      "grid",
      "neon",
      "gis",
      "terminal",
      "harbor",
      "ember",
      "glacier",
      "meadow",
      "volt",
    ]) {
      expect(css).toContain(`data-skin="${skin}"`);
    }
    const selector = readFileSync(join(docsDir, "assets/js/style-selector.js"), "utf8");
    for (const skin of ["harbor", "ember", "glacier", "meadow", "volt"]) {
      expect(selector).toContain(`id: "${skin}"`);
    }
  });

  it("resolves local src/href targets from docs/index.html", () => {
    const html = readFileSync(indexHtml, "utf8");
    const attrs = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)].map((m) => m[1]);
    expect(attrs.length).toBeGreaterThan(10);
    for (const attr of attrs) {
      if (
        attr.startsWith("http://") ||
        attr.startsWith("https://") ||
        attr.startsWith("mailto:") ||
        attr.startsWith("javascript:") ||
        attr.startsWith("?")
      ) {
        continue;
      }
      const target = resolve(docsDir, attr);
      expect(existsSync(target), `Broken link in docs/index.html: ${attr} -> ${target}`).toBe(
        true,
      );
    }
  });

  it("gallery SVGs exist for README embeds", () => {
    for (const name of [
      "pill-solid",
      "ticket-glass",
      "hex-gradient",
      "brutal-card",
      "dialog-overlay",
      "metric-dash",
      "chip-row",
      "puzzle-mask",
    ]) {
      expect(existsSync(join(docsDir, `assets/gallery/${name}.svg`))).toBe(true);
    }
  });
});
