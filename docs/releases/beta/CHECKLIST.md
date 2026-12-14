# LugasJS v0.1.0-beta.9 Pre-Publication Checklist

Draft candidate — not qualified, not attested, not published; no dist-tag applied.

| Field | Value |
|---|---|
| Package Source Commit | `79feaea0970d027f325de45e309ca2fdbca80c3a` (tag must point here, after qualification) |
| Verification Commit | `32dd5fc72241de45bd3e4c8c31ab5b167dfdb5e5` (S6 checker + gate attempt checkout) |
| Target Package | `lugas@0.1.0-beta.9` |
| Tarball SHA-256 | `a1a8c1a7f40ab774f304480c28e264d61c8aa8b9811bd68acf890022cc0e3843` |
| Registry Target | `https://registry.npmjs.org/` with tag `beta` |

---

## Verified for the Draft Candidate

- [x] **Package Rehearsal:** `release:package:rehearse` passed 34/34 checks with dry-run publication validated (`package-rehearsal.json`); exact tarball `lugas-0.1.0-beta.9.tgz` preserved and covered by `SHA256SUMS`.
- [x] **Evidence Consistency:** draft candidate binds one package source commit and one tarball digest across provenance, rehearsal, evidence, packet, checklist, and packet README; checker fail-closed.
- [x] **Consumer Matrix:** clean tarball installs on Bun 1.4.0 and Bun 1.4.4 with TypeScript 7.0.2 — runtime smoke, `tsc --noEmit`, and CLI version all exit 0.
- [x] **Legal & Attribution:** `LICENSE` (Apache-2.0), `NOTICE`, `SECURITY.md`, `GOVERNANCE.md` present.

## Not Yet Satisfied (qualification blockers)

- [ ] **Performance Gate:** S6 attempt inconclusive on a loaded shared host (gate exit 1, 4 blocking failures, 3 cpuModel alerts; raw Bun comparator collapsed equally). Requires a zero-failure, zero-alert executed gate on a baseline-compatible quiet host with Bun 1.4.0. No performance claim until then.
- [ ] **Packet Builder:** strict builder blocked by design while status is draft / evidence inconclusive. Must go green only with qualifying executed evidence and CHANGELOG status promoted to attested.
- [ ] **Compatibility Matrix:** CI `.github/workflows/compatibility.yml` green across all 6 OS/Bun cells on the artifact commit (owner re-verifies at publication).
- [ ] **No Open P0/P1:** issue tracker free of open P0/P1 defects at publication time.
- [ ] **Owner Release Gate Sign-Off:** owner approval recorded at publication time.

---

## Post-Approval Execution (Owner Only — DO NOT RUN while draft)

Only after every blocker above is satisfied and the attested packet is assembled:

```bash
set -euo pipefail
BETA_VERSION='0.1.0-beta.9'
REGISTRY='https://registry.npmjs.org/'
( cd docs/releases/beta && sha256sum --check SHA256SUMS )
npm whoami >/dev/null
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
git tag -a "v0.1.0-beta.9" "79feaea0970d027f325de45e309ca2fdbca80c3a" -m "LugasJS v0.1.0-beta.9 release candidate"
git push origin "v0.1.0-beta.9"
npm publish ./docs/releases/beta/lugas-0.1.0-beta.9.tgz \
  --access public \
  --tag beta \
  --registry=https://registry.npmjs.org/
npm view lugas@0.1.0-beta.9 version dist.integrity dist.tarball --registry=https://registry.npmjs.org/
npm dist-tag ls lugas   # REQUIRED: beta -> 0.1.0-beta.9 AND latest unchanged (verify the prior latest)
```
