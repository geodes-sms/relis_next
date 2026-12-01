import { Socket } from "node:net";
import { request } from "node:https";
import { describe, expect, it } from "vitest";
import { assertTestHostAllowed } from "../../setup/network";

describe("deterministic test network policy", () => {
  it("blocks public fetches before any request can leave the process", async () => {
    await expect(fetch("https://example.test/private")).rejects.toThrow("Test network access blocked");
  });
  it("blocks direct TCP and HTTPS clients, including loopback in unit tests", () => {
    const socket = new Socket();
    try {
      expect(() => socket.connect(443, "example.test")).toThrow("Test network access blocked");
      expect(() => socket.connect({ port: 80, host: "127.0.0.1" })).toThrow("Test network access blocked");
      expect(() => request("https://example.test")).toThrow("Test network access blocked");
    } finally {
      socket.destroy();
    }
  });
  it.each(["localhost", "127.0.0.1", "::1", "[::1]"])("allows the integration loopback endpoint %s", (host) => {
    expect(() => assertTestHostAllowed(host, { allowLoopback: true })).not.toThrow();
  });
  it.each(["example.test", "localhost.example.test", "192.0.2.1", "127.0.0.1.example.test"])(
    "rejects nonlocal integration endpoints: %s",
    (host) => {
      expect(() => assertTestHostAllowed(host, { allowLoopback: true })).toThrow("Test network access blocked");
    },
  );
});
