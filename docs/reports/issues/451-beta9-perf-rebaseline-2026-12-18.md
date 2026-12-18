# 451 — beta.9 perf rebaseline attempt (2026-12-18)

Owner sign: Rizky, 2026-12-18 16:16 WIB. Record: ODR-0022
(`docs/owner-decisions/beta9-perf-rebaseline-9d25.md`).

- Host: shared VM, `AMD EPYC 9D25`, 4 vCPU visible / 1.5 CPU shared,
  load 1.65–2.85 during rounds, Bun 1.4.4 (baseline pins 1.4.0).
- Method: 2 rounds × 5 runs, `benchmark-plain.ts` +
  `benchmark-validated.ts`, Raw Bun anchor each round.
- Results (median rps): static 29,907/27,103 (raw 32,293/28,570),
  json 27,833/26,676 (raw 27,467/21,235),
  validated 13,072/11,822 (raw 24,969/25,034).
- Perf gate `--release`: FAIL, 4 blocking (archive commit binding to
  package source `a5ab1b4`, typecheck 9,272 ms > 2,500 ms), 0 alerts;
  client bundle 16,589 B ≤ 25,000 B.
- Decision: floors retained, no v4 baseline from contended host.
  Beta.9 INCONCLUSIVE / NOT QUALIFIED. No publish/tag/dist-tag.
- Next: quiet baseline-compatible host perf 0/0 → strict packet
  builder green → separate owner publish approval `--tag beta-candidate`.
