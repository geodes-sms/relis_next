import { Socket } from "node:net";
import { vi } from "vitest";

type NetworkPolicy = { allowLoopback: boolean };

/** Permit only explicit local TCP endpoints in integration lanes; unit tests have no network. */
export function assertTestHostAllowed(host: string, policy: NetworkPolicy) {
  if (policy.allowLoopback && ["localhost", "127.0.0.1", "::1", "[::1]"].includes(host)) return;
  throw new Error(`Test network access blocked: ${host}. Inject a fake or use a disposable loopback service.`);
}

function connectionHost(args: unknown[]): string {
  const first = args[0];
  // Node's net.connect passes normalized [options, callback] to Socket.connect.
  if (Array.isArray(first)) return connectionHost(first);
  if (typeof first === "object" && first !== null) {
    if ("host" in first && typeof first.host === "string") return first.host;
    if ("path" in first && typeof first.path === "string") return "IPC socket";
    return "localhost";
  }
  if (typeof first === "string") return "IPC socket";
  return typeof args[1] === "string" ? args[1] : "localhost";
}

/** Guards the Vitest process, including fetch and HTTP clients; child processes need their own policy. */
export function installTestNetworkGuard(policy: NetworkPolicy) {
  const originalConnect = Socket.prototype.connect;
  const originalFetch = globalThis.fetch;
  const connect = vi.spyOn(Socket.prototype, "connect").mockImplementation(function (this: Socket, ...args: unknown[]) {
    assertTestHostAllowed(connectionHost(args), policy);
    return Reflect.apply(originalConnect, this, args) as Socket;
  });
  const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    assertTestHostAllowed(url.hostname, policy);
    return originalFetch(input, init);
  });
  return () => {
    connect.mockRestore();
    fetch.mockRestore();
  };
}
