import { spawnSync } from "node:child_process";

/**
 * Pure version assertion used by verify.ts (ADR-0039).
 * Accepts only stable X.Y.Z versions. If provided, the executable's
 * --revision line must match that exact version plus a lowercase hex hash.
 */
export function assertSupportedBunVersion(version: string, revisionOutput?: string): void {
  if (
    !/^1\.[45]\.(?:0|[1-9][0-9]*)$/.test(version) ||
    (revisionOutput !== undefined && !new RegExp(`^${version.replaceAll(".", "\\.")}\\+[0-9a-f]+$`).test(revisionOutput))
  ) {
    const revisionDetail = revisionOutput === undefined ? "" : ` (--revision ${JSON.stringify(revisionOutput)})`;
    throw new Error(
      `Lugas requires Bun 1.4.x or 1.5.x (stable X.Y.Z only); current version is ${JSON.stringify(version)}${revisionDetail}. ` +
      `Bun-native semantics are part of the Lugas contract.`,
    );
  }
}

export function checkBunVersion(): void {
  try {
    // Bun.version can look stable and Bun.revision can be a bare hash even
    // on a canary. Query the same executable rather than looking on PATH.
    const result = spawnSync(process.execPath, ["--revision"], {
      encoding: "utf8",
      timeout: 3_000,
      maxBuffer: 4_096,
    });
    if (result.error || result.status !== 0 || !result.stdout?.trim()) {
      const detail = result.error?.message ??
        (result.status === 0 ? "no output" : result.signal ?? `exit ${result.status}`);
      throw new Error(`Lugas cannot verify the Bun release: bun --revision unavailable (${detail}).`);
    }
    // Strip only the CLI's line ending, not extra whitespace or lines.
    assertSupportedBunVersion(Bun.version, result.stdout.replace(/\r?\n$/, ""));
  } catch (error) {
    console.error((error as Error).message);
    process.exit(1);
  }
}
