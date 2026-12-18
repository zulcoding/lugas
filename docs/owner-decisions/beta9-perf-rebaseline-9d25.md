---
type: Owner Decision Record
title: 'ODR-0022: beta.9 Perf Rebaseline Attempt on Shared AMD EPYC 9D25 Host — Floors Retained, Not Qualified'
status: accepted
tags:
- owner-decision
- release
- performance
- rebaseline
---

# ODR-0022: beta.9 Perf Rebaseline Attempt — Floors Retained

Owner: Rizky. Signed 2026-12-18 16:16 WIB (choice: "Fallback: rebaseline
perf gate ke host sekarang, owner sign").

## Context

Beta.9 repackage (package source `a5ab1b4`, upstream `e5f72e2`) is
functionally clean (consumer 16/16, evidence 39/39) but perf gate
`--release` exits 1 on this shared VM: cpuModel `AMD EPYC 9D25` ≠ baseline
v3 `AMD EPYC`, validated-post and typecheck blocking. The baseline host
and Mia's host are unavailable; owner authorized rebaselining to this host.

## Measurement (2026-12-18, Bun 1.4.4, load 1.65–2.85, 2 rounds × 5 runs)

| scenario | round 1 lugas (raw) | round 2 lugas (raw) | v3 floor |
|---|---|---|---|
| plain-static | 29,907 (32,293) | 27,103 (28,570) | 30,000 |
| plain-json | 27,833 (27,467) | 26,676 (21,235) | 25,000 |
| validated-post | 13,072 (24,969) | 11,822 (25,034) | 15,000 |

Typecheck 9,272 ms vs 2,500 ms budget. Earlier Bun 1.4.0 run: static
40,818 / json 31,213 / validated 6,297 / typecheck 12,453 ms. Drift
between rounds and versions is large; Raw Bun anchor also moves
(21k–32k), proving host contention, not a framework regression signal.

## Decision

1. **Floors are NOT lowered.** A v4 baseline derived from this shared,
   contended host would cut validated-post ~47% and typecheck ~73%,
   destroying the gate's meaning. No silent or cosmetic rebaseline.
2. Baseline v3 (`AMD EPYC`, floors 30k/25k/15k, typecheck 2,500 ms)
   remains authoritative.
3. Beta.9 remains **INCONCLUSIVE / NOT QUALIFIED**; publish/tag/dist-tag
   remain HOLD. Packet stays fail-closed.
4. Qualification resumes only on a quiet baseline-compatible host
   (perf `--release` 0 blocking / 0 alerts) or a future owner decision
   with dedicated-host measurements.

Evidence: `docs/reports/issues/451-beta9-perf-rebaseline-2026-12-18.md`.
