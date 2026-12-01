import { createServer } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { expect, it } from "vitest";

it("permits a disposable local HTTP service while rejecting public fetches", async () => {
  const server = createServer((_request, response) => {
    response.end("synthetic local fixture");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const port = (server.address() as AddressInfo).port;
    expect(await (await fetch(`http://127.0.0.1:${port}/`)).text()).toBe("synthetic local fixture");
    await expect(fetch("https://example.test/")).rejects.toThrow("Test network access blocked");
  } finally {
    const closed = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closed;
  }
});
