# LugasJS v0.1.0-beta.9 Release Packet

**Candidate Version:** `0.1.0-beta.9`\
**Package Source Commit:** `79feaea0970d027f325de45e309ca2fdbca80c3a`\
**Verification Commit:** `32dd5fc72241de45bd3e4c8c31ab5b167dfdb5e5` (`32dd5fc`)

**Candidate status declaration:** `draft; not qualified; not attested; not published; no dist-tag applied`\
Performance qualification is inconclusive on the S6 attempt host (see §4).\
**Generated:** 2026-12-14T14:19:44Z\
**Runtime:** Bun 1.4.0 / 1.4.x · TypeScript 7.0.2 · Linux x86-64 / Linux arm64 / Windows x64\
**Package:** `lugas` (unscoped) · License: Apache-2.0 · Repo: `ther12k/lugas`

---

## 1. Executive Summary

This packet records the **LugasJS v0.1.0-beta.9** draft candidate: package rehearsal, consumer matrix, and the S6 qualification attempt. The candidate carries the CA-22 serve/lifecycle/route-guard fixes and CA-26 verify-gate fixes. Host conditions prevented reliable qualification: the release-mode performance gate attempt on the S6 host was inconclusive under load (raw Bun comparator collapsed equally), so no performance claim is made and the strict packet builder remains blocked. Functional regressions remain unconfirmed pending a clean rerun (the separate full-verify window recorded four test timeouts and one consumer timeout under load; see §4).

Publication remains strictly gated on owner approval, after a qualifying gate run on a baseline-compatible quiet host.

---

## 2. Release Candidate Metadata & Identity

| Attribute | Value | Reference |
|---|---|---|
| Package Name | **`lugas`** (unscoped) | ODR-0001 |
| Version | **`0.1.0-beta.9`** | draft candidate |
| Package Source Commit | `79feaea0970d027f325de45e309ca2fdbca80c3a` | provenance / rehearsal / evidence |
| Verification Commit | `32dd5fc72241de45bd3e4c8c31ab5b167dfdb5e5` | S6 checker + gate attempt |
| Tarball SHA-256 | `a1a8c1a7f40ab774f304480c28e264d61c8aa8b9811bd68acf890022cc0e3843` | `lugas-0.1.0-beta.9.tgz`, 222 entries |
| License | **Apache-2.0** | ODR-0002, `NOTICE` |

---

## 3. Evidence Index

- [`docs/releases/beta/release-evidence.json`](release-evidence.json) — `lugas-release-evidence-draft-v1`; draft status, source/verification bindings, tarball hash, inconclusive perf-gate attempt
- [`docs/releases/beta/package-rehearsal.json`](package-rehearsal.json) — `lugas-package-rehearsal-v1`; 34/34 checks, dry-run publication validated (not executed)
- [`docs/releases/beta/provenance.json`](provenance.json) — source commit + tree hash, `publishedToRegistry: false`
- [`docs/reports/issues/451-S6-beta9-qualification.md`](../../reports/issues/451-S6-beta9-qualification.md) — S6 qualification attempt record (benchmarks, consumer matrix, builder/verify exits, blocker)
- [`docs/reports/issues/451-S5-beta9-candidate-prep.md`](../../reports/issues/451-S5-beta9-candidate-prep.md) — S5 candidate preparation

---

## 4. Performance & Resource Budgets (Release Mode) — INCONCLUSIVE

The S6 attempt ran the benchmarks at the package source commit with Bun 1.4.0, then the release gate from the verification commit. The host was heavily loaded (4 vCPU shared) and its CPU model string (`AMD EPYC 9D25 126-Core Processor`) differs from the baseline (`AMD EPYC`). Load averages were sampled in distinct sampling windows and must not be conflated; every figure below is retained exactly as recorded, with its window labeled:

| Sampling window | Load average (1m / 5m / 15m) | Source |
|---|---|---|
| Benchmark window — before the plain benchmark | 5.54 / 8.69 / 7.94 | S6 report; also `release-evidence.json` `loadAverageBefore` |
| Performance-gate window — before the gate | 21.05 / 12.21 / 9.22 | S6 report |
| Performance-gate window — after the gate | 22.38 / 13.68 / 9.85 | S6 report |
| Evidence-recorded attempt window — `loadAverageAfter` in `release-evidence.json` | 3.06 / 7.58 / 7.60 | `release-evidence.json` (timestamp unavailable; temporal relationship unverified — retained as recorded, not reconciled against the gate window) |
| Full-verify window — before / after the separate release-mode verify | 20.31 / 14.35 / 10.25 before; 34.36 / 21.42 / 16.91 after | S6 report, Verification section |

Host conditions prevented reliable qualification. Medians collapsed for raw Bun as well as Lugas, so the measurements are void for qualification: **inconclusive, no performance claim**. Functional regressions remain unconfirmed pending a clean rerun.

| Scenario / Metric | Release Floor | Target | S6 Attempt Median | Disposition |
|---|---|---|---|---|
| `plain-static` | 30,000 rps | 60,000 rps | 1,468 rps (raw Bun 1,445) | inconclusive — loaded host |
| `plain-json` | 25,000 rps | 50,000 rps | 747 rps (raw Bun 979) | inconclusive — loaded host |
| `validated-post` | 15,000 rps | 30,000 rps | 344 rps (raw Bun 406) | inconclusive — loaded host |
| Typecheck Duration | — | < 2500ms | 40,418ms under load | inconclusive — loaded host |
| Client Bundle Size | — | < 25,000 B | 16,589 B | within cap |

Gate result: exit 1, 4 blocking failures, 3 cpuModel alerts. The strict packet builder refuses this state by design; it must not be weakened or forced.

---

## 5. Consumer Matrix (exact tarball)

Clean installs of `lugas-0.1.0-beta.9.tgz` (sha256 above) outside the repo, `typescript@7.0.2` exact:

| Bun | Install | Runtime smoke (defineApp + serve + fetch + createClient) | `tsc --noEmit` | CLI |
|---|---|---|---|---|
| 1.4.0 | exit 0 | 200 `{"ok":true}` | exit 0 | `lugas v0.1.0-beta.9` |
| 1.4.4 (1.4.x) | exit 0 | 200 `{"ok":true}` | exit 0 | `lugas v0.1.0-beta.9` |

---

## 6. Compatibility & Platform Support

- **Supported Platforms:** Linux x86-64, Linux arm64, Windows x64. macOS is not matrix-verified and is not claimed (see docs/compatibility.md).
- **Runtime:** Bun 1.4.0 and latest 1.4.x patch release.
- **Type Checking:** TypeScript 7.0.2 pinned strict mode.

---

## 7. Supply Chain & Package Verification

- **Production Dependencies:** **0** (zero runtime dependencies).
- **Tarball Entry Count:** **222** files.
- **Publication Dry-Run:** validated in rehearsal; no publication executed.
- **Artifact Manifest:** `docs/releases/beta/SHA256SUMS` covers every packet file.

---

## 8. Blocker & Next Gate (qualification only — no publication step)

Qualification requires, in order: (1) benchmarks at the package source on a baseline-compatible quiet host with Bun 1.4.0; (2) release gate exit 0 with 0 blocking failures and 0 alerts; (3) CHANGELOG status promoted from draft to attested together with that executed evidence; (4) strict packet builder green, assembling the strict packet. Until steps (1)–(4) complete, this candidate stays draft. Publication is not part of this section; it is authorized separately under §9.

## 9. Publication Authorization (Owner Decision)

No publication is authorized by this draft packet. The owner may authorize and execute publication only after §8 steps (1)–(4) are complete and `CHECKLIST.md` is satisfied; the owner-only publication sequence and registry acceptance then follow `CHECKLIST.md` (Post-Approval Execution). Nothing in §8 depends on publication having happened, so the order is not circular.
