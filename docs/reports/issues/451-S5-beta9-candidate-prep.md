# 451 S5 — beta.9 candidate preparation

Preparation only: no publish, tag, dist-tag move, or upstream merge.
Candidate version bumped 0.1.0-beta.8 -> 0.1.0-beta.9 in
scripts/release/candidate-version.ts (single source of truth); CHANGELOG
beta.9 draft section added. Carries CA-26 + CA-22 (upstream #490/#491),
fork S1 audit guard, S2 installed-artifact regression, S3 evidence
consistency. Benchmark comparison inconclusive due to drift; no perf claim.
Owner publish gate remains: rehearsal/packet qualification (S6), owner
publish + registry acceptance (S7), soak (S8), #451 disposition.

Rehearsal 2026-12-14: bun run release:package:rehearse 34/34, tarball
lugas-0.1.0-beta.9.tgz 222 entries, publish dry-run validated (not executed).
Consumer smoke: tarball installed clean, defineApp import ok (Bun 1.4.4;
Bun 1.4.0 cell via CI Compatibility, TS 7.0.2 declared).
Packet builder dry-run FAILS honestly: release evidence still bound to
beta.8 source 1e96d14 — S6 qualification (benchmarks/release-mode verify/
evidence rebind) required before packet. Benchmark inconclusive drift.
