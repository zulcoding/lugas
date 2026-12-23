import { expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import { defineApp } from "../../src/core/app";
import type { LugasServer, SafeServeOptions } from "../../src/internal/serve";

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

function bindServer(marker: string, options: SafeServeOptions): LugasServer {
  return defineApp({ routes: {} }).serve({
    hostname: "127.0.0.1",
    ...options,
    fetch: () => new Response(marker),
  });
}

async function expectMarker(server: LugasServer, marker: string): Promise<void> {
  const res = await fetch(server.url, { keepalive: false, signal: AbortSignal.timeout(3_000) });
  expect(res.status).toBe(200);
  expect(await res.text()).toBe(marker);
}

test("serve binds a port exclusively by default", async () => {
  const first = bindServer("first", { port: 0 });
  let second: LugasServer | undefined;
  try {
    expect(() => {
      second = bindServer("second", { port: first.port! });
    }).toThrow(/EADDRINUSE|in use/i);
    await expectMarker(first, "first");
  } finally {
    await second?.stop(true);
    await first.stop(true);
  }
});

test("serve shares a port only with explicit reusePort on supported platforms", async () => {
  const first = bindServer("first", { port: 0, reusePort: true });
  let second: LugasServer | undefined;
  try {
    const options = { port: first.port!, reusePort: true };
    if (process.platform !== "linux") {
      // Bun documents reusePort as Linux-only. This opt-in cannot allow a
      // second listener where Bun ignores the option (Windows and macOS).
      expect(() => {
        second = bindServer("second", options);
      }).toThrow(/EADDRINUSE|in use/i);
      await expectMarker(first, "first");
    } else {
      // Check the first before the shared bind and the second after the first
      // stops, rather than relying on kernel load balancing to hit both.
      await expectMarker(first, "first");
      second = bindServer("second", options);
      expect(second.port).toBe(first.port);
      await first.stop(true);
      await expectMarker(second, "second");
    }
  } finally {
    await second?.stop(true);
    await first.stop(true);
  }
});
