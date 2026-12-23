/**
 * Pure version assertion used by verify.ts (ADR-0039).
 * Accepts only stable X.Y.Z versions without suffixes or leading zeros.
 * Bun.version may look stable on a prerelease; only Bun.revision exposes it.
 */
export function assertSupportedBunVersion(version: string, revision?: string): void {
  if (!/^1\.[45]\.(?:0|[1-9][0-9]*)$/.test(version) || revision?.includes("-")) {
    const revisionDetail = revision === undefined ? "" : ` (revision ${JSON.stringify(revision)})`;
    throw new Error(
      `Lugas requires Bun 1.4.x or 1.5.x (stable X.Y.Z only); current version is ${JSON.stringify(version)}${revisionDetail}. ` +
      `Bun-native semantics are part of the Lugas contract.`,
    );
  }
}

export function checkBunVersion(): void {
  try {
    assertSupportedBunVersion(Bun.version, Bun.revision);
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
