# 451 S6 — beta.9 qualification attempt

**Candidate status declaration:** `draft; not qualified; not attested; not published; no dist-tag applied`

No push, PR update, merge, publish, tag, or dist-tag move
was performed in S6. Owner publication remains gated.

Route: design by GPT-6.2 Sol High via CCS
(`~/workspace/tools/astra-direct/astra.py --model gpt-6.2-sol --effort high`),
applied locally. Sol disposition: keep the existing package source/tarball,
make the draft state consistent and explicit, and do not force the strict
packet builder green without a real zero-failure, zero-alert gate record.

## Identity (one source SHA, one digest, all canonical artifacts)

- Candidate: `lugas@0.1.0-beta.9`
- Package source commit: `79feaea0970d027f325de45e309ca2fdbca80c3a`
  (provenance, package-rehearsal, release-evidence, RELEASE_PACKET,
  CHECKLIST, packet README — checker: 6 copies agree)
- Verification commit: `32dd5fc72241de45bd3e4c8c31ab5b167dfdb5e5`
  (S6 checker/builder tooling commit; 4 copies agree). This is a
  verification identity, not an attestation: the candidate is not qualified.
- Tarball: `docs/releases/beta/lugas-0.1.0-beta.9.tgz`, 222 entries,
  sha256 `a1a8c1a7f40ab774f304480c28e264d61c8aa8b9811bd68acf890022cc0e3843`
  (evidence = rehearsal = packet README = SHA256SUMS = actual bytes)
- Provenance tree hash verified against the local source object;
  `publishedToRegistry: false`.

## What changed

1. Evidence checker (`scripts/release/check-evidence-consistency.ts`)
   recognizes exactly one draft status —
   `## [0.1.0-beta.9] — draft, candidate preparation only` — as a supported
   PRE phase. Reworded/suffixed draft headers are unrecognized and fail.
   All version/source/digest/support checks still apply to drafts. Draft
   additionally requires explicit not-qualified/not-published wording in
   CHANGELOG, packet, checklist, and packet README; no published/dist-tag
   record; no affirmative "qualified" claim; provenance unpublished; and an
   evidence disposition that matches draft (executed-with-alerts stated
   inconclusive, or the explicit `lugas-release-evidence-draft-v1`
   inconclusive variant with reason + attempt record and no success
   counters). A zero-alert executed record under draft status fails:
   promote to attested instead of staying draft.
2. Packet builder explicitly refuses draft/inconclusive evidence and a
   draft CHANGELOG status. Its executed-evidence, attestation-HEAD,
   zero-failure, and zero-alert requirements are unchanged.
3. Canonical packet rebound from beta.8 to beta.9 draft:
   `release-evidence.json` (draft v1, inconclusive attempt),
   `RELEASE_PACKET.md`, `CHECKLIST.md`, `README.md`, `SHA256SUMS`
   (19 packet files, historical tarballs retained). CHANGELOG beta.9 body
   now states not published / not qualified / not attested explicitly.

## Benchmarks + release gate (inconclusive — loaded host)

Benchmarks ran in a detached worktree at the package source commit with
Bun 1.4.0 (official release asset, sha256 verified against publisher
SHASUMS256), frozen lockfile. Archives record commit = package source,
bunVersion 1.4.0, linux/x64, cpuModel
`AMD EPYC 9D25 126-Core Processor` (baseline: `AMD EPYC`).

Host load was severe throughout (4 vCPU shared). Load averages belong to
distinct sampling windows and must not be conflated; all figures are
retained exactly as recorded:

| Sampling window | Load average (1m / 5m / 15m) |
|---|---|
| Benchmark window — before the plain benchmark | 5.54 / 8.69 / 7.94 |
| Performance-gate window — before the gate | 21.05 / 12.21 / 9.22 |
| Performance-gate window — after the gate | 22.38 / 13.68 / 9.85 |
| Evidence-recorded attempt window — `loadAverageAfter` in `release-evidence.json` | 3.06 / 7.58 / 7.60 (timestamp unavailable; temporal relationship unverified — retained as recorded, not reconciled against the gate window) |
| Full-verify window — before / after the separate release-mode verify | 20.31 / 14.35 / 10.25 before; 34.36 / 21.42 / 16.91 after (see Verification) |

Host conditions prevented reliable qualification. Medians collapsed for
raw Bun as well as Lugas, so the measurements are void for qualification —
drift/inconclusive, no performance claim, PASS not forced. Functional
regressions remain unconfirmed pending a clean rerun.

| Scenario | Lugas median | Raw Bun median | Release floor |
|---|---|---|---|
| plain-static | 1,468 rps | 1,445 rps | 30,000 rps |
| plain-json | 747 rps | 979 rps | 25,000 rps |
| validated-post | 344 rps | 406 rps | 15,000 rps |
| typecheck | 40,418 ms (gate) | — | budget 2,500 ms |
| client bundle | 16,589 B | — | cap 25,000 B (within cap) |

Release gate (`check-performance-budget.ts --release`,
`LUGAS_PACKAGE_SOURCE_SHA=79feaea…`, Bun 1.4.0): **exit 1 — 4 blocking
failures, 3 cpuModel alerts.** No executed evidence was written; the
canonical evidence is the explicit draft/inconclusive variant above.

Packet builder (`build-beta-packet.ts --package-source-sha 79feaea…`):
**exit 1 by design** — "draft/inconclusive release evidence is not
qualified". Builder green is therefore **not** claimed; it requires the
qualifying gate record first. This is the honest disposition, not a
weakened gate.

## Consumer matrix (exact tarball, clean installs)

Fresh projects outside the repo, exact tarball + `typescript@7.0.2`:

| Bun | Install | Smoke (defineApp+serve+fetch+createClient) | tsc --noEmit | CLI |
|---|---|---|---|---|
| 1.4.0 | exit 0 | 200 `{"ok":true}` | exit 0 | `lugas v0.1.0-beta.9` |
| 1.4.4 | exit 0 | 200 `{"ok":true}` | exit 0 | `lugas v0.1.0-beta.9` |

Installed package identity verified `lugas@0.1.0-beta.9` in both cells.

## Verification

- Evidence checker: `SUMMARY PASS pass=39 findings=0 inconclusive=0
  errors=0`, exit 0 (was 5 findings beta.8-bound at S6 start).
- Checker tests: `bun test tests/release/check-evidence-consistency.test.ts`
  — 23 pass, 0 fail (5 new draft tests).
- Typecheck: `tsc --noEmit` exit 0 after tooling patch.
- Release-mode verify (`LUGAS_PERF_RELEASE=1`,
  `LUGAS_PACKAGE_SOURCE_SHA=79feaea…`, Bun 1.4.0, 2026-12-14T14:19:58Z →
  14:44:09Z; full-verify window load average 20.31/14.35/10.25 before,
  34.36/21.42/16.91 after — a separate window from the benchmark and
  performance-gate windows above):
  **exit 1**. PASS: build, typecheck, evidence, docs, diff, agent-docs
  (llms + full). FAIL under load: test (1100 pass, 4 fail — 5s timeouts),
  consumers (15 pass, 1 fail — 60s timeout), perf-gate (4 blocking,
  3 alerts, typecheck 20,180ms vs 2,500ms budget in that run). Host
  conditions prevented reliable qualification, and functional regressions
  remain unconfirmed pending a clean rerun: the timeouts above neither
  prove nor exclude a functional regression. Release verify must be rerun
  on the quiet qualification host.
- `git diff --check`: clean at commit time.

## Blocker / owner gate

Host conditions prevented reliable qualification, and functional
regressions remain unconfirmed pending a clean rerun: rerun benchmarks at the package
source on a baseline-compatible quiet host (Bun 1.4.0, cpuModel matching the
recorded baseline or an owner-reviewed rebaseline), obtain gate exit 0 with
0 blocking failures and 0 alerts, promote CHANGELOG draft → attested with
that executed evidence, assemble the strict packet (builder green), then
owner publication + registry acceptance (S7) and soak (S8). Until then:
draft, DO NOT PUBLISH.
