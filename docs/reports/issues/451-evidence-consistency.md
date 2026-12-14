# #451 S3 — Release evidence consistency checker

Astra prod-readiness review (78/100) slice S3: recorded release evidence
must agree with itself, so a fix or claim cannot silently drift between
the candidate identity, manifests, packet, and CHANGELOG. No release
orchestrator, no registry lookup, no publication decision.

## Baseline

Fork `main` `8e8e37c` (S1 release-branch audit and S2 installed-artifact
CA-22 regression merged); upstream `e6c253e`. Candidate is the published
`0.1.0-beta.8` (`beta` dist-tag; `latest` recorded at `0.1.0-beta.4`);
CA-22 sits in CHANGELOG `[Unreleased]`, in no candidate yet. Stable
`0.1.0` remains owner HOLD; beta.9 is not dispatched.

## Outcome

One read-only, offline, fail-closed checker,
`scripts/release/check-evidence-consistency.ts` (same exit contract as
the S1 audit: `0` pass, `1` findings, `2` checker error, error wins),
wired into `bun run verify` as the fast local `evidence` check (INCONCLUSIVE renders as INCONCLUSIVE in dev/CI verify and fails release-mode verify) and
covered by synthetic fixture tests. It checks:

1. **Single candidate version** — exactly one `CANDIDATE_VERSION`
   declaration; packager and packet builder import and use it, with no
   hardcoded version literal in their version path.
2. **Manifest vs package** — provenance/inventory/SBOM versions equal
   the candidate; root `package.json` is the private `0.0.0` workspace
   (staged version is the candidate) or the candidate itself; the
   candidate tarball is present in the packet. Historical tarballs
   (beta.1–beta.6) remain allowed and must be digest-covered.
3. **Support claim vs matrix** — the compatibility workflow `os:` list
   is mapped explicitly (unknown runner = finding); the README
   verified-matrix line, packet Supported Platforms, and
   `docs/compatibility.md` header must claim exactly the matrix set.
   Exclusion statements (e.g. "macOS is not matrix-verified") must not
   deny a matrix platform and are not positive claims.
4. **Evidence source SHA/tree** — six copies of the source commit and
   four of the attestation commit must agree as full 40-hex (attestation
   may differ from source); recorded `gitTreeHash` is verified against
   the local Git object when present (no lazy fetch, no replacement
   objects). In a shallow clone the object is absent and the line is
   **INCONCLUSIVE** — counted separately, never folded into PASS, and
   non-blocking so CI stays honest without a full checkout.
5. **Digest consistency** — tarball bytes hash to the digest recorded
   in release evidence, rehearsal, packet README, and `SHA256SUMS`;
   `SHA256SUMS` covers exactly the packet files (no duplicates, no
   traversal, no uncovered file), each matching its bytes.
6. **CHANGELOG** — exactly one `[Unreleased]` (may be empty; fixes are
   not inferred from reports) and one candidate section with an
   explicit status. A published section must carry the full tarball
   sha256 and record the dist-tag state at publication
   (`beta -> candidate`, `latest -> …`; `latest = candidate` requires
   an explicit promotion statement). This is documented state, not a
   live registry check.
7. **Pre/post-publication explicit** — with
   `provenance.publishedToRegistry=false` the packet must label itself
   pre-publication (checklist title, gated-publication statement,
   DO NOT PUBLISH / owner-pending README); that PRE snapshot may
   coexist with a POST CHANGELOG record for the same candidate.
8. **Evidence docs** — CA-22, CA-26, S1, and S2 reports present; the
   S2 successor-candidate (beta.9) registry verification must stay
   explicitly owner-gated, not claimed. SKIP/INCONCLUSIVE semantics of
   the verify gate itself remain pinned by the existing perf-gate plan
   tests (dev SKIP, release-mode fail-closed); this checker does not
   scan historical prose for PASS wording.

## Files changed

- `scripts/release/check-evidence-consistency.ts` (new, owned)
- `tests/release/check-evidence-consistency.test.ts` (new, owned)
- `scripts/verify.ts` (adjacent: one fast local `evidence` check)
- `docs/reports/issues/451-evidence-consistency.md` (this report)

No runtime, public API, version, CHANGELOG, packet, workflow, or
owner-decision change. The attested beta.8 packet bytes are untouched.

## Acceptance mapping

| Astra S3 item | Where |
|---|---|
| Candidate version tunggal | check 1, fixture duplicate/hardcoded |
| Manifest vs package | check 2, fixture manifest/root drift |
| Support claim vs matrix | check 3, fixture macOS claim/dropped platform/unknown runner |
| Evidence source SHA/tree | check 4, fixture copy drift/tree mismatch/absent |
| Digest konsisten | check 5, fixture flipped byte/coverage/traversal |
| CHANGELOG memuat fix candidate | check 6 (candidate section + Unreleased; no CA-22 hardcode) |
| SKIP/INCONCLUSIVE tidak jadi PASS | INCONCLUSIVE counted separately; S2 boundary; perf-gate plan tests |
| Pre/post-publication eksplisit | check 7, fixture missing phase labels |

## Commands and results

- `bun run scripts/release/check-evidence-consistency.ts` — PASS,
  36 checks, tree object-verified locally (`58ea4d19…`).
- `bun test tests/release/check-evidence-consistency.test.ts` —
  18 pass, 0 fail (synthetic fixtures, no network).
- `bun x tsc --noEmit` — exit 0.
- `bun run verify` — see PR CI for the full gate including `evidence`.

## Limitations and deferred work

- Dist-tag state is the documented publication record; live registry
  verification stays owner-gated with publication itself.
- Tree object verification needs the source object locally; shallow CI
  reports INCONCLUSIVE for that one line.
- Claim parsing is pinned to the current claim-block formats; a format
  change fails closed as a finding until the parser is extended.
- Beta.9 candidate assembly, qualification, publish, tag, and dist-tag
  moves remain owner-gated and untouched.
