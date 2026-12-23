import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { assertSupportedBunVersion } from "../../scripts/check-bun-version";

const scriptUrl = new URL("../../scripts/check-bun-version.ts", import.meta.url).href;

// Exercise the exit-on-error wrapper in a separate process, not the test runner.
function runCheck(beforeCheck = "") {
  return spawnSync(process.execPath, ["-e", `
    import { checkBunVersion } from ${JSON.stringify(scriptUrl)};
    ${beforeCheck}
    checkBunVersion();
    console.log("BUN-VERSION-OK");
  `], { encoding: "utf8", timeout: 4_000 });
}

describe("Bun version guard (ADR-0039)", () => {
  for (const version of ["1.4.0", "1.4.4", "1.5.0", "1.5.9"]) {
    test(`accepts ${version}`, () => {
      expect(() => assertSupportedBunVersion(version)).not.toThrow();
    });
  }

  test("accepts stable --revision output for the exact version", () => {
    expect(() => assertSupportedBunVersion("1.5.0", "1.5.0+abc123")).not.toThrow();
    expect(() => assertSupportedBunVersion("1.4.4", "1.4.4+38afee6c8")).not.toThrow();
  });

  for (const output of ["1.5.1+abc123", "abc123", "1x5x0+abc123", "1.5.0+", "1.5.0+xyz", "1.5.0+abc123\n", ""]) {
    test(`rejects invalid --revision output ${JSON.stringify(output)}`, () => {
      expect(() => assertSupportedBunVersion("1.5.0", output)).toThrow("--revision");
    });
  }

  test("checkBunVersion accepts the running executable's --revision output", () => {
    const result = runCheck();
    expect(result.error).toBeUndefined();
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("BUN-VERSION-OK");
  });

  test("checkBunVersion fails closed when --revision cannot run", () => {
    const result = runCheck('process.execPath += ".missing-bun-version-test/bun";');
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("bun --revision unavailable");
    expect(result.stdout).not.toContain("BUN-VERSION-OK");
  });

  for (const label of ["canary.1", "beta.2", "alpha", "rc.1", "nightly"]) {
    const revision = `1.5.1-${label}+f4d77acea`;
    test(`rejects ${label} revisions even when Bun.version is stable-looking`, () => {
      expect(() => assertSupportedBunVersion("1.5.1", revision)).toThrow(revision);
    });
  }

  for (const version of [
    "1.3.9", "1.6.0", "2.0.0", "", "1", "1.5", "a.b.c", "1.5.NaN", "1.5.",
    "1.5.0-beta", "1.5.0+build", "1.5.0.1", "1.5.00", "1.5.0\n", " 1.5.0",
  ]) {
    test(`rejects ${JSON.stringify(version)}`, () => {
      expect(() => assertSupportedBunVersion(version)).toThrow("Lugas requires Bun 1.4.x or 1.5.x");
    });
  }
});
