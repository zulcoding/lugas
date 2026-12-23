---
type: Architecture Decision Record
title: 'ADR-0039 — Adopt Bun 1.5 While Retaining Bun 1.4'
status: accepted
tags:
- adr
- architecture
- bun
- compatibility
- '0039'
---

# ADR-0039 — Adopt Bun 1.5 While Retaining Bun 1.4

## Status

**Accepted** — owner direction, 2026-12-23.

## Context

[Bun 1.5](https://bun.sh/blog/bun-v1.5) makes production the default for
`Bun.serve()`. `NODE_ENV=development` no longer selects development mode;
Bun CLI development modes include `--hot` and `--watch`. Also,
`development: false` no longer implies `reusePort`. `bun build` defaults to
production regardless of `NODE_ENV`; use `--development` for a development
build. `bun test` requires `.resolves` and `.rejects` assertions to be awaited.

Lugas remains Bun-only with a small, explicit API, Bun's native router, no
runtime dependencies, and application-owned Standard Schema validators.

## Decision

- Support Bun 1.4.x and 1.5.x stable releases. The verification guard accepts
  only clean `X.Y.Z` version strings (no leading zeros, suffixes, or
  whitespace). The guard also queries `--revision` from the running Bun
  executable and requires the exact version followed by `+` and a lowercase
  hexadecimal hash. A canary's `Bun.version` can look stable and its
  `Bun.revision` can be a bare hash, so neither alone is enough. If the
  command fails or its output does not match, verification stops. Other
  runtime lines and prereleases are outside this decision. The workspace
  `engines.bun` range is `>=1.4.0 <1.6.0`.
- Pin primary CI to Bun 1.5.0. Keep compatibility lanes for 1.4.0 and the
  latest 1.4 patch, and add 1.5.0 to each existing platform. The matrix
  declaration is not evidence of passing tests; use exact-head results.
- Have `app.serve()` explicitly pass `development: false` unless the
  caller opts into `development: true`. This prevents Bun's development
  error page from being exposed by default on either runtime line. Pass
  `reusePort: false` explicitly by default to keep binds exclusive even
  when Bun 1.4 would imply reuse from `development: false`. Shared-port
  listeners must set `reusePort: true` explicitly where Bun supports it.
  Shared binds were observed on the Linux and Windows compatibility runners.
- Expose `http2?: boolean` as a native Bun 1.5 TLS opt-in. Lugas does not
  enable it or add its own validation. HTTP/1.1 remains available on the
  same listener, so apps may still declare WebSocket routes, but upgrades
  require HTTP/1.1. WebSockets, server push, and trailers are not supported
  over Bun's HTTP/2 path. HTTP/2 TLS smoke coverage is deferred.
- Retain `@types/bun` 1.4.0 and TypeScript 7.0.2; 1.5 typings are unverified.
  Defer `bun check`, `bun compile`/AOT, and new `bun build` output modes to
  separately verified slices. Do not change the release performance gate.

## Consequences

Bun 1.4 remains supported without relying on its environment-sensitive
server default. Developers who need Bun's error page must opt in explicitly.
The matrix grows to nine cells; it is not an exhaustive patch census.

[CI run 51426962570](https://github.com/zulcoding/lugas/actions/runs/51426962570)
observed a multipart `FormData` difference: for a `text/plain` Blob uploaded
as `README.md`, Bun 1.4.4 yields the filename-derived `File.type`
`text/markdown`, whereas Bun 1.5.0 yields `text/plain;charset=utf-8` from
the declared Blob type. Lugas reports Bun's `File.type` verbatim; it does
not infer or normalize the type. The uploads smoke checks the exact value
for the running Bun line.

This decision does not qualify beta.9 or authorize publication or tagging.

## Revisit triggers

Revisit if a supported-line patch breaks native routing, error redaction,
WebSocket upgrades, build outputs, or CLI process semantics. Supporting Bun
1.6 or later requires a new ADR and full verification. Adopt new toolchain
modes only after paired typechecking evidence or a reference-app smoke test,
as applicable; validate TLS negotiation and the HTTP/1.1 fallback before
making stronger HTTP/2 compatibility claims.
