import { describe, expect, test } from "bun:test";
import { assertSupportedBunVersion } from "../../scripts/check-bun-version";

describe("Bun version guard (ADR-0039)", () => {
  for (const version of ["1.4.0", "1.4.4", "1.5.0", "1.5.9"]) {
    test(`accepts ${version}`, () => {
      expect(() => assertSupportedBunVersion(version)).not.toThrow();
    });
  }

  test("accepts stable revisions with build metadata or a bare commit hash", () => {
    expect(() => assertSupportedBunVersion("1.5.0", "1.5.0+hash")).not.toThrow();
    expect(() => assertSupportedBunVersion("1.4.4", "38afee6c84fcf48c0edb2466aa4b27d287a59c30")).not.toThrow();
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
