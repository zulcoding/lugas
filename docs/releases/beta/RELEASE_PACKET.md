# LugasJS v0.1.0-beta.9 Release Packet

**Candidate Version:** `0.1.0-beta.9`\
**Package Source Commit:** `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e`\
**Verification Commit:** `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` (`a5ab1b4`)

**Candidate status declaration:** `draft; not qualified; not attested; not published; no dist-tag applied`\
Performance qualification is inconclusive on the 2026-12-18 repackage attempt host (see §4).\
**Generated:** 2026-12-18T09:00:00Z\
**Runtime:** Bun 1.4.0 / 1.4.x · TypeScript 7.0.2 · Linux x86-64 / Linux arm64 / Windows x64\
**Package:** `lugas` (unscoped) · License: Apache-2.0 · Repo: `ther12k/lugas`

---

## 1. Executive Summary

This packet records the **LugasJS v0.1.0-beta.9** draft candidate: package rehearsal, consumer matrix, and the 2026-12-18 repackage qualification attempt. Package source `a5ab1b4` merges upstream main `e5f72e2` (PR #492: reference app, SEC-001/002/003, /preview) into the fork release tooling; `src/` is identical to upstream. Host conditions prevented reliable qualification: cpuModel differs from baseline and the release-mode gate failed (2 blocking, 5 alerts), so no performance claim is made and the strict packet builder remains blocked. Functional evidence is clean: rehearsal 34/34, consumer suites 16/16, exact-tarball clean consumers on Bun 1.4.0 and 1.4.4.

Publication remains strictly gated on owner approval, after a qualifying gate run on a baseline-compatible quiet host.

---

## 2. Release Candidate Metadata & Identity

| Attribute | Value | Reference |
|---|---|---|
| Package Name | **`lugas`** (unscoped) | ODR-0001 |
| Version | **`0.1.0-beta.9`** | draft candidate |
| Package Source Commit | `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` | provenance / rehearsal / evidence |
| Verification Commit | `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` | repackage checker + gate attempt |
| Tarball SHA-256 | `0b7d22feb7e3eb8704aed56232f61fc5f1c67aa2efe2f68184eed261db7fbdf3` | `lugas-0.1.0-beta.9.tgz`, 225 entries |
| License | **Apache-2.0** | ODR-0002, `NOTICE` |

---

## 3. Evidence Index

- [`docs/releases/beta/release-evidence.json`](release-evidence.json) — `lugas-release-evidence-draft-v1`; draft status, source/verification bindings, tarball hash, inconclusive perf-gate attempt
- [`docs/releases/beta/package-rehearsal.json`](package-rehearsal.json) — `lugas-package-rehearsal-v1`; 34/34 checks, dry-run publication validated (not executed)
- [`docs/releases/beta/provenance.json`](provenance.json) — source commit + tree hash, `publishedToRegistry: false`
- [`docs/reports/issues/451-beta9-repackage-2026-12-18.md`](../../reports/issues/451-beta9-repackage-2026-12-18.md) — repackage attempt record; prior S6 attempt in `451-S6-beta9-qualification.md`
- [`docs/reports/issues/451-S5-beta9-candidate-prep.md`](../../reports/issues/451-S5-beta9-candidate-prep.md) — S5 candidate preparation

---

## 4. Performance & Resource Budgets (Release Mode) — INCONCLUSIVE

The repackage attempt ran benchmarks at the package source with Bun 1.4.0 on the shared VM; CPU model (`AMD EPYC 9D25 126-Core Processor`) differs from baseline (`AMD EPYC`), so budgets calibrated on the baseline host cannot qualify here:

| Sampling window | Load average (1m / 5m / 15m) | Source |
|---|---|---|
| Benchmark window | 2.65 / 2.46 / 2.10 | repackage report; `release-evidence.json` `loadAverageBefore` |
| Performance-gate window (pre-gate sample) | 2.93 / 2.51 / 2.08 | repackage report |

Host conditions prevented reliable qualification (cpuModel mismatch; validated-post and typecheck far off budget on shared host), so measurements are void for qualification: **inconclusive, no performance claim**.

| Scenario / Metric | Release Floor | Target | Repackage Attempt Median | Disposition |
|---|---|---|---|---|
| `plain-static` | 30,000 rps | 60,000 rps | 40,818 rps (raw Bun 29,459) | inconclusive — cpu mismatch, below target |
| `plain-json` | 25,000 rps | 50,000 rps | 31,213 rps (raw Bun 33,633) | inconclusive — cpu mismatch, below alert |
| `validated-post` | 15,000 rps | 30,000 rps | 6,297 rps (raw Bun 21,368) | inconclusive — below release floor on this host |
| Typecheck Duration | — | < 2500ms | 12,453ms shared host | inconclusive — shared host |
| Client Bundle Size | — | < 25,000 B | 16,589 B | within cap |

Gate result: exit 1, 2 blocking failures, 5 alerts. The strict packet builder refuses this state by design; it must not be weakened or forced.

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
- **Tarball Entry Count:** **225** files.
- **Publication Dry-Run:** validated in rehearsal; no publication executed.
- **Artifact Manifest:** `docs/releases/beta/SHA256SUMS` covers every packet file.

---

## 8. Blocker & Next Gate (qualification only — no publication step)

Qualification requires, in order: (1) benchmarks at the package source on a baseline-compatible quiet host with Bun 1.4.0; (2) release gate exit 0 with 0 blocking failures and 0 alerts; (3) CHANGELOG status promoted from draft to attested together with that executed evidence; (4) strict packet builder green, assembling the strict packet. Until steps (1)–(4) complete, this candidate stays draft. Publication is not part of this section; it is authorized separately under §9.

## 9. Publication Authorization (Owner Decision)

No publication is authorized by this draft packet. The owner may authorize and execute publication only after §8 steps (1)–(4) are complete and `CHECKLIST.md` is satisfied; the owner-only publication sequence and registry acceptance then follow `CHECKLIST.md` (Post-Approval Execution). Nothing in §8 depends on publication having happened, so the order is not circular.
