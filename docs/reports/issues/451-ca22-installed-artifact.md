# 451 S2 — Installed-artifact CA-22 regression

Astra prod-readiness review (78/100) slice S2: prove the four CA-22 fixes
survive packaging into the artifact consumers install, not only in source.

## What

One new consumer test in `tests/release/package-consumers/consumers.test.ts`
(already in `CONSUMER_TEST_FILES`, so `verify:consumers` runs it fail-closed
and `bun run verify`/CI include it). It stages a fresh tarball, installs it
into a clean consumer dir, and runs a probe importing only `lugas` with
`--conditions=lugas-dist`. The probe first asserts
`Bun.resolveSync("lugas", cwd)` ends with
`/node_modules/lugas/dist/index.js` — without this, the package `bun`
export condition would silently exercise `src/index.ts` inside the tarball
and a stale/broken `dist` would false-green.

Probe assertions (public API only):
1. Validation order: invalid `maxRequestBodySize` ceiling throws
   `LUGAS_BODY_003` before lifecycle init; bind failure runs no
   init/dispose; immediate retry serves with the service open.
2. Traffic gate: pending async init holds `/work` in flight and
   `/ready` is 503; after init both are 200; a second `serve()` does
   not re-gate a settled gate.
3. Slot keying: same descriptor name under `primaryDb`/`replicaDb`
   resolves distinct values by map key.
4. Health/OpenAPI collision fails closed with `LUGAS_OPENAPI_002` /
   `LUGAS_HEALTH_002` on `error.code`.

Marker `CA22-ARTIFACT-OK` prints only after cleanup; parent asserts exit 0
plus marker and surfaces probe stderr on failure. Watchdog prevents a
hung probe from masking the real failure as a gate timeout.

## Boundaries

- No public API, runtime, version, workflow, or gate-policy change; the
  only gate edit is the subprocess-test count comment (6 -> 7).
- Suite still skips when npm is unavailable (documented); CI has npm, so
  the gate stays fail-closed there. A skip is not evidence.
- This proves the locally packed artifact. Registry beta.9 verification
  remains owner-gated (publish/tag/latest untouched).
