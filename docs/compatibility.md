---
type: Compatibility Statement
title: Lugas Supported Combinations
status: current
tags:
- compatibility
- release
- bun
---

# Compatibility

The table reflects the matrix declared in `compatibility.yml` for `main`
and pull requests. `verify:compatibility-report` binds each row and cell to
that declaration. A ✅ marks a required CI cell, not a historical pass;
passing evidence for Bun 1.5.0 comes from CI on the exact head of the
adopting change. Published releases keep their own historical evidence.
Unsupported combinations are explicit; a declared runtime line does not
imply that every individual patch has been tested.

## Runtime (server core + CLI + testing helpers)

Each platform's matrix cells run `tests/cli/` for process spawning, signals,
and timeouts. The 1.4.x latest patch selector resolves at run time; CI
archives the exact version per cell.

| Server core / CLI | Declared selector | Exact version | Linux x86-64 | Linux arm64 | Windows x64 |
|---|---|---|---|---|---|
| Server core | **1.4.0** | 1.4.0 | ✅ | ✅ | ✅ |
| Server core | **1.4.x** latest patch | recorded in CI summary per run | ✅ | ✅ | ✅ |
| Server core | **1.5.0** | 1.5.0 | ✅ | ✅ | ✅ |

macOS is **not** part of the matrix and is not claimed as supported. It was
replaced by arm64 Linux (#482) after the macOS runner pool repeatedly
cancelled cells with zero steps — no macOS evidence was being produced, so
the previous ✅ could not be backed. Historical macOS results for beta.6
remain in the attested packet and in
[`reports/m6-compatibility.md`](reports/m6-compatibility.md); they do not
apply to later candidates.

[ADR-0039](okf/decisions/0039-bun-1-5-adoption.md) supports stable patches
in the Bun 1.4 and 1.5 lines. The matrix exercises the 1.4.0 floor, the
latest 1.4 patch, and the 1.5.0 CI pin. Other patches are not separate
matrix cells.

## Type checking

| Toolchain | Version | Status |
|---|---|---|
| TypeScript | **7.0.2** (pinned devDependency) | ✅ verified (typecheck + `.test-d.ts` type suites, linux-x64) |

Other TypeScript versions are untested; strict-mode flags in use include
`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`.

## Validators (Standard Schema v1)

| Validator | Declared range | Exact version tested (lock-resolved) | Status |
|---|---|---|---|
| Zod | ^4.4.3 | 4.4.3 | ✅ unit/integration/fuzz suites (linux-x64) |
| Valibot | ^1.4.2 | 1.4.2 | ✅ unit/integration suites (linux-x64) |
| Any Standard Schema v1 implementation | spec ^1.1.0 | 1.1.0 | ✅ structural conformance suite (linux-x64) |

Validator coverage on arm64 and Windows follows the CI matrix (typecheck +
conformance + security only); validator-specific integration suites execute
on x86-64 Linux CI. macOS is not covered by the matrix and is not claimed.

## Browser client (`lugas/client`)

| Environment | Status |
|---|---|
| Prebuilt browser artifact (`lugas/client/browser` → `build/lugas-client.esm.js`) | ✅ shipped in the packed tarball; same-origin real-browser execution verified — see [`reports/issues/M7-005.md`](reports/issues/M7-005.md) |
| Bun.build browser target → standalone Node execution with fetch stub | ✅ (linux-x64 CI; no Bun global references permitted by graph check) |
| Real browsers in the per-OS compatibility matrix | ⚠️ not part of the 9-cell matrix — the automation-driven same-origin lane (`tests/browser/`, zero-dependency CDP driver) executes in the Linux verify gate and skips cleanly where no browser binary exists |

## Explicit non-goals / unsupported

- Node.js running the server core or CLI (client bundles remain runtime-neutral).
- Bun 1.3 and earlier, Bun 1.6 and later, and prerelease versions.
- Windows path behaviors beyond what Bun itself normalizes.

## How this was verified

- Current matrix declaration: `.github/workflows/compatibility.yml` —
  3 OS × 3 Bun selectors = 9 cells (ubuntu-latest, ubuntu-24.04-arm,
  windows-latest). Check exact-head CI for results.
- Historical Bun 1.4-only matrix: green on `bd656a5` and `1e96d14`
  ([run 47222234638](https://github.com/ther12k/lugas/actions/runs/47222234638),
  14 steps executed in every cell). These runs do not verify Bun 1.5.
  Historical M6 evidence (including the retired macOS cells) remains in
  [`docs/reports/m6-compatibility.md`](reports/m6-compatibility.md).
  The later asset-security matrix run
  [34087764865](https://github.com/ther12k/lugas/actions/runs/34087764865)
  tested PR head `418aca29ce8984b7671795e68c9b9867cc543d89`; the landed merge
  baseline is separately `6d335bfa5ffd572dfca15fb14947127d88d57d21`.
  These are distinct provenance fields, and the asset run does not replace the
  historical M6 matrix result.
  Pre-PR M6 candidate evidence remains
  [33000006619](https://github.com/ther12k/lugas/actions/runs/33000006619) @ `5324aee`.
- Historical local deep verification (`bun run verify`, including the
  performance gate): Linux x86-64, Bun 1.4.0, and TypeScript 7.0.2.
- Matrix cells run: `bun install --frozen-lockfile`, `bun run build`,
  `bun run verify:compatibility-report`, `bun run typecheck`, and unit,
  conformance, static, CLI, and security tests.
