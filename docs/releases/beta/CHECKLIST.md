# LugasJS v0.1.0-beta.9 Pre-Publication Checklist

**Candidate status declaration:** `draft; not qualified; not attested; not published; no dist-tag applied`

| Field | Value |
|---|---|
| Package Source Commit | `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` (tag must point here, after qualification) |
| Verification Commit | `a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e` (repackage checker + gate attempt checkout) |
| Target Package | `lugas@0.1.0-beta.9` |
| Tarball SHA-256 | `0b7d22feb7e3eb8704aed56232f61fc5f1c67aa2efe2f68184eed261db7fbdf3` |
| Registry Target | `https://registry.npmjs.org/` with tag `beta` |

---

## Verified for the Draft Candidate

- [x] **Package Rehearsal:** `release:package:rehearse` passed 34/34 checks with dry-run publication validated (`package-rehearsal.json`); exact tarball `lugas-0.1.0-beta.9.tgz` preserved and covered by `SHA256SUMS`.
- [x] **Evidence Consistency:** draft candidate binds one package source commit and one tarball digest across provenance, rehearsal, evidence, packet, checklist, and packet README; checker fail-closed.
- [x] **Consumer Matrix:** clean tarball installs on Bun 1.4.0 and Bun 1.4.4 with TypeScript 7.0.2 — runtime smoke, `tsc --noEmit`, and CLI version all exit 0.
- [x] **Legal & Attribution:** `LICENSE` (Apache-2.0), `NOTICE`, `SECURITY.md`, `GOVERNANCE.md` present.

## Not Yet Satisfied (qualification blockers)

- [ ] **Performance Gate:** host conditions prevented reliable qualification in the 2026-12-18 repackage attempt (cpuModel mismatch; gate exit 1, 2 blocking failures, 5 alerts). Functional evidence clean (rehearsal 34/34, consumers 16/16, exact-tarball Bun 1.4.0/1.4.4). Requires a zero-failure, zero-alert executed gate on a baseline-compatible quiet host with Bun 1.4.0. No performance claim until then.
- [ ] **Packet Builder:** strict builder blocked by design while status is draft / evidence inconclusive. Must go green only with qualifying executed evidence and CHANGELOG status promoted to attested.
- [ ] **Compatibility Matrix:** CI `.github/workflows/compatibility.yml` green across all 6 OS/Bun cells on the artifact commit (owner re-verifies at publication).
- [ ] **No Open P0/P1:** issue tracker free of open P0/P1 defects at publication time.
- [ ] **Owner Release Gate Sign-Off:** owner approval recorded at publication time.

---

## Post-Approval Execution (Owner Only — DO NOT RUN while draft)

Only after every blocker above is satisfied and the strict packet is assembled (after qualification, with the CHANGELOG status promoted to attested together with the executed evidence). The full beta.8 publication procedure is restored below for beta.9, unchanged in substance and still owner-only:

```bash
# 0. Preflight — FAIL-CLOSED: any failed command, including the
#    successor-release assertions, aborts before the tag or publish runs.
set -euo pipefail
BETA_VERSION='0.1.0-beta.9'
REGISTRY='https://registry.npmjs.org/'
( cd docs/releases/beta && sha256sum --check SHA256SUMS )
npm whoami --registry="$REGISTRY" >/dev/null     # must be authenticated as the owner
# Record the prior latest BEFORE publishing: step 3/5 assert it is unchanged.
PRIOR_LATEST="$(npm view lugas dist-tags.latest --registry="$REGISTRY")"
test -n "$PRIOR_LATEST"
test "$PRIOR_LATEST" != "$BETA_VERSION"
# Successor-release check: the PACKAGE name is already claimed; what must
# be free is THIS VERSION. A successful, well-formed version-list response
# is REQUIRED — a failed or malformed lookup aborts, never reads as
# "unpublished". Indeterminate ⇒ do not publish.
npm view lugas versions --json --registry="$REGISTRY" |
  node -e '
    const fs = require("node:fs");
    const versions = JSON.parse(fs.readFileSync(0, "utf8"));
    const candidate = process.argv[1];
    if (!Array.isArray(versions) || versions.length === 0 ||
        !versions.every(v => typeof v === "string")) {
      throw new Error("Invalid registry version list; abort.");
    }
    if (versions.includes(candidate)) {
      throw new Error("Candidate already published; stop and verify that release.");
    }
  ' "$BETA_VERSION"
# Reaching here: authenticated + registry reachable + candidate version absent.

# 1. Pin the reviewed source BEFORE the irreversible registry action
git tag -a "v0.1.0-beta.9" "a5ab1b4a69a13d893f6a2597e6c34b15a7b21a8e" -m "LugasJS v0.1.0-beta.9 release candidate"
git push origin "v0.1.0-beta.9"

# 2. Publish the exact tarball preserved in this packet
npm publish ./docs/releases/beta/lugas-0.1.0-beta.9.tgz \
  --access public \
  --tag beta \
  --registry="$REGISTRY"

# 3. Post-publication verification — assert exact values, not just exit 0:
#    beta moved to this candidate AND latest is the recorded prior latest.
test "$(npm view "lugas@$BETA_VERSION" version --registry="$REGISTRY")" = "$BETA_VERSION"
test "$(npm view lugas dist-tags.beta --registry="$REGISTRY")" = "$BETA_VERSION"
test "$(npm view lugas dist-tags.latest --registry="$REGISTRY")" = "$PRIOR_LATEST"
npm view lugas@0.1.0-beta.9 version dist.integrity dist.tarball --registry="$REGISTRY"
npm dist-tag ls lugas --registry="$REGISTRY"

# 4. GitHub release with the packet artifacts attached
gh release create "v0.1.0-beta.9" \
  ./docs/releases/beta/lugas-0.1.0-beta.9.tgz \
  ./docs/releases/beta/SHA256SUMS \
  ./docs/releases/beta/provenance.json \
  ./docs/releases/beta/sbom.json \
  --title "v0.1.0-beta.9" \
  --notes-file ./docs/releases/beta/RELEASE_PACKET.md \
  --prerelease

# 5. Registry acceptance (post-publication) — execute the installed package,
#    not just metadata lookups. Download the registry tarball and compare
#    its SHA-256 to the packet digest, then run the exact-version consumer
#    acceptance: root export, client export, and CLI, and check BOTH
#    dist-tags separately.
cd "$(mktemp -d)"
npm pack "lugas@0.1.0-beta.9" --registry="$REGISTRY"
echo "0b7d22feb7e3eb8704aed56232f61fc5f1c67aa2efe2f68184eed261db7fbdf3  lugas-0.1.0-beta.9.tgz" | sha256sum --check -
bun init -y >/dev/null 2>&1
bun add "lugas@0.1.0-beta.9" --registry="$REGISTRY"
bun -e 'const l = require("lugas"); if (typeof l.defineApp !== "function") process.exit(1); console.log("root export OK");'
bun -e 'const c = require("lugas/client"); if (typeof c.createClient !== "function") process.exit(1); console.log("client export OK");'
test "$(bunx lugas --version)" = "lugas v$BETA_VERSION"
test "$(npm view "lugas@$BETA_VERSION" version --registry="$REGISTRY")" = "$BETA_VERSION"
test "$(npm view lugas dist-tags.beta --registry="$REGISTRY")" = "$BETA_VERSION"
test "$(npm view lugas dist-tags.latest --registry="$REGISTRY")" = "$PRIOR_LATEST"
npm dist-tag ls lugas --registry="$REGISTRY"
cd - >/dev/null
```

*Note: The version-list check in step 0 is not a reservation — npm itself rejects reuse of an existing name+version; re-verify immediately before step 2. Every step above is owner-only and must not run while the candidate status declaration at the top of this checklist still reads draft.*
