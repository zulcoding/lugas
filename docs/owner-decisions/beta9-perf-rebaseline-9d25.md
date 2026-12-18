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

Owner: Rizky. Reported approval to attempt rebaseline 2026-12-18 16:16 WIB
(choice: "Fallback: rebaseline perf gate ke host sekarang, owner sign",
recorded in the owner thread; not independently verifiable from this repo).
This is not approval of new floors or of publication. The accepted
scope of this record is only the floors-retained/HOLD decision.

## Context

Beta.9 repackage (package source `a5ab1b4`, upstream `e5f72e2`) is
functionally clean (consumer 16/16; evidence checker reported 39/39
local full clone, CI shallow 38 pass + 1 inconclusive — see
`docs/reports/issues/451-beta9-repackage-2026-12-18.md`, PR #14) but perf gate
`--release` fails. The recorded invocation's 4 blocking diagnostics are
3 stale archive bindings (archive commit ea47f7f != package source
a5ab1b4 for plain-static/plain-json/validated-post) plus typecheck
9,272 ms > 2,500 ms; cpuModel `AMD EPYC 9D25` != baseline v3 `AMD EPYC`
and static/validated medians also miss floors. Moving hosts alone does
not clear stale archive bindings. Baseline/Mia hosts unavailable;
reported approval was to attempt rebaselining on this host only.

## Measurement (2026-12-18, Bun 1.4.4, load 1.65–2.85, 2 rounds × 5 runs)

| scenario | round 1 lugas (raw) | round 2 lugas (raw) | v3 floor |
|---|---|---|---|
| plain-static | 29,907 (32,293) | 27,103 (28,570) | 30,000 |
| plain-json | 27,833 (27,467) | 26,676 (21,235) | 25,000 |
| validated-post | 13,072 (24,969) | 11,822 (25,034) | 15,000 |

Typecheck 9,272 ms vs 2,500 ms budget (3.71x budget). Earlier Bun 1.4.0
run: static 40,818 / json 31,213 / validated 6,297 / typecheck 12,453 ms.
Drift between rounds/versions is large and Raw Bun anchors move too
(21k-32k), but validated-post raw was nearly flat (24,969 -> 25,034)
while Lugas fell (13,072 -> 11,822): this evidence cannot distinguish
host effects from a framework regression. HOLD stands; distinguishing
requires same-host, same-Bun candidate/control reruns.

## Decision

1. **Floors are NOT lowered.** Validated medians sit 12.9%/21.2% below
   the 15,000 floor and typecheck is 3.71x budget on this shared host;
   deriving v4 floors from these contended measurements would weaken
   the gate without a trustworthy anchor. No silent/cosmetic rebaseline.
2. Baseline v3 (`AMD EPYC`, floors 30k/25k/15k, typecheck 2,500 ms)
   remains authoritative.
3. Beta.9 remains **INCONCLUSIVE / NOT QUALIFIED**; publish/tag/dist-tag
   remain HOLD. Packet stays fail-closed.
4. Qualification resumes only on a quiet baseline-compatible host
   (perf `--release` 0 blocking / 0 alerts) or a future owner decision
   with dedicated-host measurements.

Evidence: `docs/reports/issues/451-beta9-perf-rebaseline-2026-12-18.md`.
