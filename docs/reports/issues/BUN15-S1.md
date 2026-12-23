# BUN15-S1 — Bun 1.5 adoption, slice 1

## Baseline and assumptions

- Worktree `agent/bun15-slice1` started clean at `origin/main` `d0c0cff`; local runtime is Bun 1.4.4 on Linux x64.
- The Bun guard accepted only minor 1.4 and ignored malformed patch segments; its old tests called a wrapper that did not read their version arguments. CI pinned 1.4.0 with two Bun selectors across three OS lanes.
- `app.serve()` inherited Bun's development default when omitted. A standalone Bun 1.4.4 loopback probe under `NODE_ENV=development` confirmed a throwing custom `fetch` returned a 500 HTML development page containing the synthetic error marker. Explicit `development: false` returned a redacted plain-text 500.
- Owner direction authorizes stable Bun patches in minors 1.4 and 1.5. Local results do not qualify 1.5.0, the multi-platform matrix, or beta.9. Publish/tag and PR495 benchmark/baseline edits are out of scope.

## Outcome, files, and acceptance mapping

| Area | Files | Result |
|---|---|---|
| Runtime guard and metadata | `scripts/check-bun-version.ts`, `tests/unit/bun-version.test.ts`, `package.json` | Pure guard accepts stable 1.4.x and 1.5.x only. Malformed versions, whitespace, leading zeroes, prerelease and build suffixes are rejected; no test invokes the process-exit wrapper. Workspace engines matches `>=1.4.0 <1.6.0`; no runtime dependency, lockfile, package-manager, or typings change. |
| CI and compatibility evidence | `.bun-version`, `.github/workflows/compatibility.yml`, `scripts/verify-compatibility-report.ts`, `tests/unit/compat-verifier-mutations.test.ts`, `docs/compatibility.md` | Pin 1.5.0; declare 1.4.0, 1.4.x latest patch, 1.5.0 on each existing runner. The verifier requires three OS lanes and a nonempty, dynamically sized Bun axis. It requires patch/latest annotations for all `1.<minor>.x` mentions and retains broad-semver rejection and matrix/doc binding. The adopting change's exact-head CI is the evidence, not the static table marks. |
| Version decision and user guidance | `docs/okf/decisions/0039-bun-1-5-adoption.md`, `docs/okf/decisions/index.md`, `docs/beta-compatibility-policy.md`, `README.md`, `docs/getting-started.md`, `.github/ISSUE_TEMPLATE/{bug-report,feature-request}.yml`, `CHANGELOG.md` | Accepted ADR and supported patch policy; updated requirements and Unreleased notes. OKF `MANIFEST.md` and `SHA256SUMS.md` are original bundle snapshots, not live verifier inputs; no regeneration tool found or update required. |
| Secure serve default | `src/internal/serve.ts`, `src/internal/prepared-app.ts`, `tests/security/serve-development.test.ts`, `tests/fixtures/security/serve-fallback-error.ts` | Omitted `development` explicitly maps to `false`; `true` still works. The loopback test uses a standalone process because the test runner treats raw Bun handler throws differently. It checks a genuine native 500 for absence of a synthetic secret, stack marker, and HTML development page. The fixture and the opt-in test stop their port-0 listeners in `finally`. |
| Evidence | `docs/reports/issues/BUN15-S1.md` | This report. |

The existing stale-Valibot mutation initially passed incorrectly after adding Bun 1.5.0: the verifier's document-wide match found `1.5.0` in the runtime rows instead of checking the Valibot version. The verifier now compares the validator version cells to their lock resolutions; the Valibot mutation is unchanged and rejects the stale row. The undeclared-row mutation now inserts 1.5.9 because 1.5.0 is a declared selector.

## Security and compatibility decisions

- Production default is for Bun's unhandled error response; existing Lugas error-policy wrappers and explicit user `fetch`/`error` behavior were not rewritten. Keep `development: true` local. Production redaction here is of the HTTP response, not server-side logs.
- `http2?: boolean` documents Bun 1.5 TLS opt-in. Allow it alongside WebSocket routes because the same listener still negotiates HTTP/1.1 for upgrades. A blanket rejection would disallow this valid pairing. There is no Lugas diagnostic, negotiation logic, or default change for HTTP/2; actual negotiation and WebSocket interoperability await smoke evidence. Port binding is exclusive by default; shared binds require explicit `reusePort: true` on Linux (see round 2 below).
- `rg` audit of `.resolves`/`.rejects` confirmed each assertion is awaited, including the four multiline sites in `tests/forms/client-form.test.ts`, `tests/unit/benchmark-validity.test.ts`, and `examples/spa-starter/tests/harness.test.ts`. No edits there. Neither library/browser build entrypoint depends on `NODE_ENV` or `--development`; the CI jobs listed below also build on Bun 1.5.0.

## Verification (Linux x86-64, Bun 1.4.4)

| Command | Result |
|---|---|
| `bun run build` | Exit 0: 66 JS + 66 declaration files in `dist/`; browser artifact `build/lugas-client.esm.js` (15,987 bytes). |
| `bun run typecheck` | Exit 0 after build. The initial out-of-order invocation could not resolve self-imports before `dist/` existed; CI already builds first. |
| `bun test tests/unit/bun-version.test.ts tests/unit/compat-verifier-mutations.test.ts tests/security/serve-development.test.ts` | Exit 0: 31 pass, 0 fail across 3 files. Running the new serve tests against an archive of baseline `HEAD` gave 1 pass and 1 expected redaction failure. |
| `bun run verify:compatibility-report` | Exit 0: nine cell bindings, four lock versions, no broad-semver hits, 2/2 minor-line mentions annotated. Running `bun run scripts/verify-compatibility-report.ts` on temporary copies rejected an empty Bun axis and an unannotated `1.5.x` mention (exit 1 each), and accepted a fully bound fourth selector `1.5.x` with `latest patch` annotation (exit 0). |
| `bun run verify:docs` | Exit 0: 0 errors, 0 warnings. No baseline stash needed. |
| `bun run scripts/release/check-evidence-consistency.ts` | Exit 0: 39 pass, no findings/errors. This checks the existing beta.9 packet's consistency; it does not qualify a release. |
| `bun test tests/unit/ tests/security/ tests/conformance/` | Exit 0: 595 pass, 1 skip, 0 fail across 76 files. |
| `env -u LUGAS_PERF_RELEASE -u LUGAS_PERF_DEFERRED bun run verify` | Exit 1: main tests 1,321 pass, 27 skip, 5 fail (all CA-20 dual distribution: `npm` not in PATH). Consumer gate 7 pass, 9 skip, 0 fail. Version, build, typecheck, evidence, docs, diff, and agent-doc checks passed. Development perf check skipped: no local benchmark results archive. |
| `bun test tests/package/dual-distribution/dual-distribution.test.ts` in a temporary `git archive HEAD` extraction with the same local `node_modules` | Exit 1: same five missing-`npm` failures on clean `d0c0cff`, not a slice regression. |
| `git diff --check`; `git diff --exit-code -- bun.lock ':(glob)**/*baseline*' benchmarks` | Both exit 0. |

## Limitations and deferred work

- Local runtime is 1.4.4 only. CI results for `6189203f` and `269baf64` are below; the round 2 fixes need their own exact-head run. Docker has not been exercised. `@types/bun` stays at 1.4.0 pending separate evidence.
- Follow-up slices: pair `bun check` with `tsc`; smoke `bun compile`/AOT on the reference app; smoke HTTP/2 over TLS and HTTP/1.1 WebSocket fallback. New `bun build` output modes are deferred.
- The frozen beta.9 packet and release scripts are untouched. A future release slice must align staging/rehearsal metadata with workspace engines (`scripts/release/package-beta.ts` still stamps the historical floor) and update the packet template's runtime matrix claim before generating new release evidence. Beta.9 remains **not qualified**; publish/tag **HOLD**.

## Working-tree state and handoff

Initial handoff: 17 modified and 4 new files, with no staging, commit, push, PR, tag, or publication in that turn. `bun.lock`, benchmark/baseline files, PR495 files, and the beta.9 packet were untouched. Parent owns review, commit, push, and exact-head CI.

## Delta 1 — uploads smoke on Bun 1.5

On `6189203f`, [Compatibility run 51426962502](https://github.com/zulcoding/lugas/actions/runs/51426962502)
passed 9/9, including Bun 1.5.0 on all three runners. In the separate
[CI run 51426962570](https://github.com/zulcoding/lugas/actions/runs/51426962570),
the primary Bun 1.5.0 verify job reported 1,331 pass / 1 fail:
`examples/uploads/smoke.ts` expected `text/markdown`, but received
`text/plain;charset=utf-8`. For this `FormData` upload of a `text/plain`
Blob named `README.md`, Bun 1.4.4 derives the media type from the filename
while Bun 1.5.0 preserves the declared Blob media type with a charset.
`examples/uploads/app.ts` reports the parsed `File.type` verbatim.

The smoke now expects precisely the observed value for each supported Bun
line. Field, filename, size, and upload-limit assertions are unchanged.
On Bun 1.4.4, `bun run examples/uploads/smoke.ts` printed `uploads-SMOKE-OK`,
`bun run typecheck` passed, `bun run verify:docs` passed with 0 errors and
0 warnings, and `git diff --check` passed. Only the smoke, ADR-0039, and
this report were modified for that delta; no runtime change, commit, or push
in that turn.

## Round 2 — exclusive binds, stable-build guard, and verifier hardening

GitHub Actions exact-head results for `269baf64`: [CI run 51428122519](https://github.com/zulcoding/lugas/actions/runs/51428122519)
passed verify on Bun 1.5.0 (1,332 tests passed, 0 failed);
[Compatibility run 51428122498](https://github.com/zulcoding/lugas/actions/runs/51428122498)
passed 9/9. These runs predate the following fixes and do not verify them:

- `src/internal/{serve,prepared-app}.ts`, `tests/security/serve-development.test.ts`,
  ADR-0039 and Unreleased notes: default `reusePort` explicitly to `false`
  independently of `development`. A Bun 1.4.4 probe with `NODE_ENV=production`
  on the reviewed head allowed a second bind without the option; the new
  exclusive-bind test failed there and passes with the fix. The Linux
  opt-in test proves both listeners can bind simultaneously and checks each
  response without relying on load-balancer scheduling. On Windows/macOS
  the test expects the second bind to fail because Bun ignores the option;
  that branch still needs cross-platform CI.
- `scripts/check-bun-version.ts`, `tests/unit/bun-version.test.ts` and
  ADR-0039: the wrapper passes `Bun.revision`. The guard rejects hyphenated
  revisions even when the version looks stable. Tests accept the version
  plus build-metadata format and a bare revision hash, and reject canary,
  beta, alpha, rc, and other hyphenated revisions. Local `bun -e` printed
  `Bun.version=1.4.4` and the bare `Bun.revision=38afee6c84fcf48c0edb2466aa4b27d287a59c30`.
- `scripts/verify-compatibility-report.ts`, `tests/unit/compat-verifier-mutations.test.ts`:
  reject duplicate OS/Bun entries and bare caret/tilde major.minor claims
  across minor lines. Mutations cover duplicates and `^1.5`, `~1.5`, and
  `^1.6`; the healthy fixture retains the full-patch validator ranges.
- `docs/getting-started.md`: distinguish published beta.8 (Bun 1.4.x) from
  development-branch support for Bun 1.4.x/1.5.x. Beta.9 remains unqualified.

Local Bun 1.4.4 commands for this round: `bun run build`, `bun run typecheck`,
`bun test tests/unit/bun-version.test.ts tests/unit/compat-verifier-mutations.test.ts tests/security/serve-development.test.ts`
(41 pass / 0 fail), `bun run verify:compatibility-report`, `bun run verify:docs`
(0 errors / 0 warnings), `bun run examples/uploads/smoke.ts` (`uploads-SMOKE-OK`),
and `git diff --check` all passed. `bun test tests/unit/ tests/security/ tests/conformance/`
also passed (605 pass / 1 skip / 0 fail). New exact-head CI is pending.
Round 2 is unstaged and uncommitted; no push. The lockfile, benchmark/baseline
files, and release packet are untouched.
