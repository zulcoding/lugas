# Beta Compatibility Policy

## Scope

This policy applies to the public API surface exported from `lugas`,
`lugas/client`, and `lugas/testing`.

## Rules

1. **Breaking changes** require: ADR + migration note + minor version bump.
2. **Additive changes** are allowed in any release.
3. **Removals** require one minor release with deprecation warning first.
4. **Diagnostic codes** are frozen; message wording may evolve.

## Bun compatibility

[ADR-0039](okf/decisions/0039-bun-1-5-adoption.md) supports stable Bun 1.4.x
and 1.5.x releases and pins primary CI to 1.5.0. Patch updates within either
supported minor do not require re-review. Bun 1.6 or later requires a new ADR
and a full test suite rerun.
