import { describe, expect, test } from "bun:test";
import { assertSupportedBunVersion } from "../../scripts/check-bun-version";

describe("Bun version guard (ADR-0039)", () => {
  for (const version of ["1.4.0", "1.4.4", "1.5.0", "1.5.9"]) {
    test(`accepts ${version}`, () => {
      expect(() => assertSupportedBunVersion(version)).not.toThrow();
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
