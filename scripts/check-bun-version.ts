/**
 * Pure version assertion used by verify.ts (ADR-0039).
 * Accepts only stable X.Y.Z versions without suffixes or leading zeros.
 */
export function assertSupportedBunVersion(version: string): void {
  if (!/^1\.[45]\.(?:0|[1-9][0-9]*)$/.test(version)) {
    throw new Error(
      `Lugas requires Bun 1.4.x or 1.5.x (stable X.Y.Z only); current version is ${JSON.stringify(version)}. ` +
      `Bun-native semantics are part of the Lugas contract.`,
    );
  }
}

export function checkBunVersion(): void {
  try {
    assertSupportedBunVersion(Bun.version);
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
