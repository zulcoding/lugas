import { expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import { defineApp } from "../../src/core/app";

const fixture = fileURLToPath(new URL("../fixtures/security/serve-fallback-error.ts", import.meta.url));

test("serve defaults to production and redacts Bun's custom fetch error response", async () => {
  // In-process bun:test handles a raw Bun.serve throw differently. A standalone
  // server exercises the actual HTTP response, with Bun 1.4's dev default armed.
  const proc = Bun.spawn([process.execPath, fixture], {
    env: { ...process.env, NODE_ENV: "development" },
    stdout: "pipe",
    stderr: "pipe",
    timeout: 4_000,
  });
  const [stdout, stderr, exit] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (exit !== 0) throw new Error(`serve probe exited ${exit}: ${stderr}`);
  const result = JSON.parse(stdout);
  expect(result.status).toBe(500);
  expect(result.body).not.toContain("BUN15-FALLBACK-SECRET");
  expect(result.body).not.toContain("bun15FallbackStackMarker");
  expect(result.contentType ?? "").not.toContain("text/html");
  expect(result.development).toBe(false);
});

test("serve honors explicit development: true", async () => {
  const server = defineApp({ routes: {} }).serve({
    hostname: "127.0.0.1",
    port: 0,
    development: true,
    fetch: () => new Response("ok"),
  });
  try {
    expect(server.development).toBe(true);
    const res = await fetch(server.url, { signal: AbortSignal.timeout(3_000) });
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("ok");
  } finally {
    server.stop(true);
  }
});
