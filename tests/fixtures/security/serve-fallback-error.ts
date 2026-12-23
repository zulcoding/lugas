import { defineApp } from "../../../src/core/app";

const server = defineApp({ routes: {} }).serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch: function bun15FallbackStackMarker() {
    throw new Error("BUN15-FALLBACK-SECRET");
  },
});
try {
  const response = await fetch(new URL("/boom", server.url), {
    headers: { Accept: "text/html" },
    signal: AbortSignal.timeout(3_000),
  });
  console.log(JSON.stringify({
    development: server.development,
    status: response.status,
    contentType: response.headers.get("content-type"),
    body: await response.text(),
  }));
} finally {
  server.stop(true);
}
// Bun 1.4 may set a nonzero exit status for the intentional handler throw.
// A failed probe still throws before reaching this line.
process.exit(0);
