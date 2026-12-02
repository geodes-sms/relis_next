import { expect, it } from "vitest";
import { createApp } from "../../../apps/api/src/app";
import { loadApiConfig } from "../../../packages/config/src/api";

it("serves the English health/readiness contracts and restricts CORS to the configured origin", async () => {
  const app = createApp(loadApiConfig({ API_CORS_ORIGIN: "https://review.example.test" }));
  expect(await (await app.request("/")).text()).toBe("ReLiS API");
  const health = await app.request("/health", { headers: { Origin: "https://review.example.test" } });
  expect(await health.json()).toEqual({ status: "ok", message: "Welcome to ReLiS", service: "api" });
  expect(health.headers.get("Access-Control-Allow-Origin")).toBe("https://review.example.test");
  const forbidden = await app.request("/health", { headers: { Origin: "https://other.example.test" } });
  expect(forbidden.headers.get("Access-Control-Allow-Origin")).toBeNull();
  expect(await (await app.request("/ready")).json()).toEqual({
    status: "ok",
    service: "api",
    checks: { network: "ok", cors: "ok" },
  });
});
