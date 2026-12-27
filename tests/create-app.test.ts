// @ts-nocheck -- uses node builtins; @types/node is not a devDependency
// @vitest-environment node
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCRIPT = resolve(__dirname, "../scripts/create-app.sh");
const run = (...args: string[]) =>
  spawnSync("bash", [SCRIPT, ...args], { encoding: "utf8" });
const tmp = () => mkdtempSync(join(tmpdir(), "fk-create-"));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n: string) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("create-app.sh", () => {
  it("--help exits 0", () => {
    const r = run("--help");
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("--template");
  });

  it("bad args exit 2", () => {
    const base = tmp();
    try {
      expect(run().status).toBe(2);
      expect(run(join(base, "a"), "--template", "vue").status).toBe(2);
      expect(run(join(base, "a"), "--bogus").status).toBe(2);
      expect(run(join(base, "a"), "--remote", "nope").status).toBe(2);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("--dry-run writes nothing", () => {
    const base = tmp();
    try {
      const dir = join(base, "demo");
      const r = run(dir, "--dry-run", "--theme", "gis");
      expect(r.status).toBe(0);
      expect(r.stdout).toContain("dry-run");
      expect(existsSync(dir)).toBe(false);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("refuses non-empty target (exit 1)", () => {
    const base = tmp();
    try {
      mkdirSync(join(base, "x"));
      writeFileSync(join(base, "x", "keep"), "1");
      expect(run(join(base, "x"), "--no-install").status).toBe(1);
      expect(readFileSync(join(base, "x", "keep"), "utf8")).toBe("1");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("scaffolds a gis react-ts app with no leftover tokens", () => {
    const base = tmp();
    try {
      const dir = join(base, "My_App");
      const r = run(dir, "--template", "react-ts", "--theme", "gis", "--no-install");
      expect(r.status, r.stderr + r.stdout).toBe(0);
      for (const f of [
        "package.json", "index.html", ".gitignore", "CODEOWNERS", "scripts/verify.sh",
        "src/App.tsx", "src/main.tsx", "src/theme.ts", "tests/smoke/app.test.tsx",
      ]) expect(existsSync(join(dir, f)), f).toBe(true);
      expect(existsSync(join(dir, "gitignore"))).toBe(false);
      expect(existsSync(join(dir, "vendor"))).toBe(false);
      const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      expect(pkg.name).toBe("my_app");
      expect(pkg.dependencies["@bsommers/framekit"]).toMatch(/^file:/);
      expect(readFileSync(join(dir, "src/theme.ts"), "utf8")).toContain("gisTheme");
      for (const f of walk(dir)) {
        expect(readFileSync(f, "utf8"), f).not.toMatch(/__[A-Z][A-Z_]*__/);
      }
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});

describe("starter verify.sh flags (no install)", () => {
  const VERIFY = resolve(__dirname, "../starter/common/scripts/verify.sh");

  it("lists, narrows and reports without running tests", () => {
    const base = tmp();
    try {
      mkdirSync(join(base, "scripts"));
      mkdirSync(join(base, "tests", "smoke"), { recursive: true });
      mkdirSync(join(base, "tests", "unit"), { recursive: true });
      writeFileSync(join(base, "tests", "smoke", "a.test.js"), "");
      writeFileSync(join(base, "tests", "unit", "b.test.js"), "");
      const script = join(base, "scripts", "verify.sh");
      writeFileSync(script, readFileSync(VERIFY, "utf8"));
      const v = (...args: string[]) =>
        spawnSync("bash", [script, ...args], { encoding: "utf8" });

      expect(v("--list").stdout).toBe("smoke\nunit\n");
      expect(v("--list", "--only", "unit").stdout).toBe("unit\n");
      expect(v("--only", "nope").status).toBe(2);
      expect(v("--failed").status).toBe(2);
      expect(v("--report").stdout.trim()).toBe("no run");
      expect(v("--bogus").status).toBe(2);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
