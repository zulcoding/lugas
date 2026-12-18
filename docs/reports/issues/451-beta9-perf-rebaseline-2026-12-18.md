# 451 — beta.9 perf rebaseline attempt (2026-12-18)

Reported approval to attempt: Rizky, 2026-12-18 16:16 WIB (no approval of new floors or publication). Record: ODR-0022
(`docs/owner-decisions/beta9-perf-rebaseline-9d25.md`).

- Host: shared VM, `AMD EPYC 9D25`, 4 vCPU visible / 1.5 CPU shared,
  load 1.65–2.85 during rounds, Bun 1.4.4 (baseline pins 1.4.0).
- Method: 2 rounds × 5 runs, `benchmark-plain.ts` +
  `benchmark-validated.ts`, Raw Bun anchor each round.
- Results (median rps): static 29,907/27,103 (raw 32,293/28,570),
  json 27,833/26,676 (raw 27,467/21,235),
  validated 13,072/11,822 (raw 24,969/25,034).
- Perf gate `--release` (archive inputs from rounds above, standalone
  typecheck measurement): FAIL, 4 blocking diagnostics exactly:
  (1) plain-static archive commit ea47f7f != package source a5ab1b4
  (stale binding), (2) plain-json same stale binding, (3) validated-post
  same stale binding, (4) typecheck 9,272 ms > 2,500 ms. 0 alerts;
  client bundle 16,589 B <= 25,000 B bound to package source. Note
  plain-static medians (29,907/27,103) also miss the 30,000 floor and
  validated medians miss 15,000, independent of the binding failure.
- Decision: floors retained, no v4 baseline from contended host.
  Beta.9 INCONCLUSIVE / NOT QUALIFIED. No publish/tag/dist-tag.
- Next: quiet baseline-compatible host perf 0/0 → strict packet
  builder green → separate owner publish approval `--tag beta-candidate`.
