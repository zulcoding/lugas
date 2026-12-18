# 451 — beta.9 repackage dari upstream main + kualifikasi (2026-12-18)

**Candidate status declaration:** `draft; not qualified; not attested; not published; no dist-tag applied`

## Baseline / outcome

- Upstream `ther12k/lugas` main `e5f72e2876f5314b1c541f0d91502004b0ee53be`
  (PR #492 merged: reference app #458, SEC-001/002/003, `/preview`).
- Fork release tooling (S1 audit, S3 evidence checker, beta.9 candidate
  version) is not yet upstream, so package source is the merge commit
  `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` (fork main `d05edae` + upstream
  `e5f72e2`); `src/`, `examples/`, `package.json` diff vs upstream main is
  empty. Conflicts resolved: CHANGELOG kept fork beta.9 draft section,
  `tests/security/body-budgets.test.ts` took upstream wrapper-forwarding test.
- Outcome: **INCONCLUSIVE / NOT QUALIFIED**. Tarball repackaged and bound to
  the new source; perf gate failed on this host; strict packet builder
  fail-closed. No publish/tag/dist-tag.

## Commands / results

| Check | Result |
|---|---|
| `bun run release:package:rehearse` (clean tree, source `a5ab1b4`) | 34/34 PASS, tarball 225 entries, sha256 `0b7d22feb7e3eb8704aed56232f61fc5f1c67aa2efe2f68184eed261db7fbdf3`, dry-run publish validated only |
| `bun run build` + `bun run verify:consumers` | 16/16 PASS (incl. CA-22 installed-tarball regression) |
| Clean consumer exact tarball, Bun 1.4.0 | install OK, serve+fetch 200 `{"ok":true}`, `tsc` 7.0.2 OK, CLI `lugas v0.1.0-beta.9` |
| Clean consumer exact tarball, Bun 1.4.4 | same, all OK |
| Benchmarks Bun 1.4.0 (plain/validated/client-types) | static 40,818 (raw 29,459), json 31,213 (raw 33,633), validated 6,297 (raw 21,368), typecheck 12,453 ms, client bundle 16,589 B |
| `check-performance-budget.ts --release` | exit 1, 2 blocking (validated-post < 15,000 floor; typecheck > 2,500 ms), 5 alerts (cpuModel `AMD EPYC 9D25` ≠ baseline `AMD EPYC`, below target/alert floors) |
| `build-beta-packet.ts --package-source-sha a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` | exit 1 fail-closed: "draft/inconclusive release evidence is not qualified" |
| `check-evidence-consistency.ts` (local full clone) | PASS 39/39 findings=0 inconclusive=0 after rebound to `a5ab1b4` + new digest. Exact-head PR CI checker is INCONCLUSIVE (shallow clone, source object unavailable, pass=38 inconclusive=1) — green Verify is not a full-clone checker pass |

Host: shared VM, load 2.65/2.46/2.10 benchmark window, 2.93/2.51/2.08 sampled in perf-gate window before the gate run (recorded as loadAverageAfter in evidence JSON; timing is pre-gate sample, not post-gate), RAM available
~1.5 GiB. Bun 1.4.4 first attempt also failed the gate (5 blocking: runtime
≠ baseline 1.4.0 + typecheck), recorded here, not used as evidence.

## Acceptance mapping

- Repackage from upstream source: done, bound by provenance/rehearsal/evidence.
- Consumer matrix clean: done (16/16 + exact-tarball 1.4.0/1.4.4).
- Evidence checker: local full clone PASS 39/39; PR CI shallow INCONCLUSIVE (38 pass, 1 inconclusive), not claimed as full pass.
- Perf gate 0/0 on baseline-compatible quiet host: **not met** — this host
  cannot qualify (cpuModel mismatch). Mia host is being asked by Rizky
  directly; rizevarza was RAM-blocked/safety-held.
- Strict packet builder: fail-closed as designed until qualifying evidence.
- Publish/tag/dist-tag: not executed, owner gate.

## Known limitations / deferred

- Perf qualification still needs a baseline-compatible (`AMD EPYC`) quiet
  host with Bun 1.4.0, or an owner-authorized rebaseline/deviation.
- Fork release tooling (S1/S3/candidate-version) still needs upstreaming as
  its own decision; upstream candidate-version still says beta.8.
- Benchmark archives under `benchmarks/results/` are local attempt output,
  not committed as qualification evidence.

## Working-tree state

Branch `chore/451-beta9-repackage-upstream`; artifacts + packet rebound +
this record committed for fork PR review (Dot ≥90 + Sol Max final).
