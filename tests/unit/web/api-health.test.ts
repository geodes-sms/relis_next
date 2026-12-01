import { describe, expect, it } from "vitest";
import { createDeferred, createFetchStub } from "@relis/test-utils";
import { checkApi } from "../../../apps/web/src/shared/lib/api-health";

describe("API connectivity response boundary", () => {
  it("accepts the expected health response and records the outgoing request", async () => {
    const stub = createFetchStub(() => Response.json({ status: "ok", message: "Welcome to ReLiS" }));
    await expect(checkApi("https://relis.example.test/api", stub.fetch)).resolves.toEqual({
      state: "connected",
      message: "Welcome to ReLiS",
    });
    expect(stub.requests.map((request) => request.url)).toEqual(["https://relis.example.test/api/health"]);
  });
  it.each([null, {}, { status: "failed", message: "Unavailable" }, { status: "ok", message: 12 }])(
    "rejects malformed or unsuccessful payloads: %j",
    async (payload) => {
      const stub = createFetchStub(() => Response.json(payload));
      await expect(checkApi("https://relis.example.test/api", stub.fetch)).resolves.toMatchObject({ state: "error" });
    },
  );
  it("rejects an HTTP failure even if the body claims success", async () => {
    const stub = createFetchStub(() => Response.json({ status: "ok", message: "Misleading" }, { status: 503 }));
    await expect(checkApi("https://relis.example.test/api", stub.fetch)).resolves.toMatchObject({ state: "error" });
  });
  it("maps an invalid JSON body to a safe English error", async () => {
    const stub = createFetchStub(() => new Response("invalid JSON"));
    await expect(checkApi("https://relis.example.test/api", stub.fetch)).resolves.toEqual({
      state: "error",
      message: "Unable to connect to the ReLiS API.",
    });
  });
  it("keeps an in-flight request pending until its collaborator completes", async () => {
    const gate = createDeferred<Response>();
    const stub = createFetchStub(() => gate.promise);
    const result = checkApi("https://relis.example.test/api", stub.fetch);
    expect(stub.requests).toHaveLength(1);
    gate.reject(new Error("synthetic connection failure containing private details"));
    await expect(result).resolves.toEqual({ state: "error", message: "Unable to connect to the ReLiS API." });
  });
});
