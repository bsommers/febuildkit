// @vitest-environment node
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("reports the source CSS checks as a single JSON line with read-only access", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const stdout = execFileSync(
    process.execPath,
    ["--permission", `--allow-fs-read=${root}`, "scripts/check-css.mjs"],
    { cwd: root, encoding: "utf8", timeout: 5000 },
  );
  expect(stdout).toBe('["12px",false]\n');
});
