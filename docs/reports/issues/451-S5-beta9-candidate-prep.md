# 451 S5 — beta.9 candidate preparation

Preparation only: no publish, tag, dist-tag move, or upstream merge.
Candidate version bumped 0.1.0-beta.8 -> 0.1.0-beta.9 in
scripts/release/candidate-version.ts (single source of truth); CHANGELOG
beta.9 draft section added. Carries CA-26 + CA-22 (upstream #490/#491),
fork S1 audit guard, S2 installed-artifact regression, S3 evidence
consistency. Benchmark comparison inconclusive due to drift; no perf claim.
Owner publish gate remains: rehearsal/packet qualification (S6), owner
publish + registry acceptance (S7), soak (S8), #451 disposition.
