// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://relis.example.test/"}
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDeferred } from "@relis/test-utils";
import type { ApiStatus } from "../../../apps/web/src/shared/lib/api-health";
import { ThemeToggle } from "../../../apps/web/src/shared/ui/theme-toggle";
import Home from "../../../apps/web/src/app/page";

const health = vi.hoisted(() => vi.fn());
vi.mock("@/shared/lib/api-health", () => ({ checkApi: health }));
vi.mock("@/shared/lib/config", () => ({ publicConfig: { NEXT_PUBLIC_API_URL: "https://relis.example.test/api" } }));
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  health.mockReset();
  document.cookie = "relis-theme=; Max-Age=0; Path=/";
  document.documentElement.dataset.theme = "light";
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("theme and connectivity component behavior", () => {
  it("switches themes and saves an explicit secure browser preference", async () => {
    await act(async () => root.render(<ThemeToggle initialTheme="light" />));
    const button = container.querySelector("button");
    expect(button?.getAttribute("aria-pressed")).toBe("false");
    await act(async () => button?.click());
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.cookie).toContain("relis-theme=dark");
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    await act(async () => button?.click());
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.cookie).toContain("relis-theme=light");
  });
  it("renders an initial saved dark preference as an active toggle", async () => {
    await act(async () => root.render(<ThemeToggle initialTheme="dark" />));
    expect(container.querySelector("button")?.getAttribute("aria-pressed")).toBe("true");
  });
  it("shows loading until the API response resolves, then English success text", async () => {
    const gate = createDeferred<ApiStatus>();
    health.mockReturnValue(gate.promise);
    await act(async () => root.render(<Home />));
    expect(container.textContent).toContain("Connecting to the API…");
    await act(async () => gate.resolve({ state: "connected", message: "Welcome to ReLiS" }));
    expect(container.textContent).toContain("API connected");
    expect(container.textContent).not.toContain("Connecting to the API…");
  });
  it("retries a failed request through loading and success states", async () => {
    const gate = createDeferred<ApiStatus>();
    health.mockResolvedValueOnce({ state: "error", message: "Unavailable" }).mockReturnValueOnce(gate.promise);
    await act(async () => root.render(<Home />));
    expect(container.textContent).toContain("API unavailable");
    await act(async () => container.querySelector("button")?.click());
    expect(container.textContent).toContain("Connecting to the API…");
    await act(async () => gate.resolve({ state: "connected", message: "Welcome to ReLiS" }));
    expect(container.textContent).toContain("API connected");
  });
  it("presents a safe English fallback if the collaborator unexpectedly rejects", async () => {
    health
      .mockRejectedValueOnce(new Error("private startup detail"))
      .mockRejectedValueOnce(new Error("private retry detail"));
    await act(async () => root.render(<Home />));
    expect(container.textContent).toContain("Unable to connect to the ReLiS API.");
    await act(async () => container.querySelector("button")?.click());
    expect(container.textContent).toContain("Unable to connect to the ReLiS API.");
    expect(container.textContent).not.toContain("private");
  });
  it.each(["resolve", "reject"] as const)(
    "settles an in-flight %s after unmount without a late update or unhandled rejection",
    async (outcome) => {
      const gate = createDeferred<ApiStatus>();
      health.mockReturnValue(gate.promise);
      await act(async () => root.render(<Home />));
      await act(async () => root.unmount());
      await act(async () => {
        if (outcome === "resolve") gate.resolve({ state: "connected", message: "Welcome" });
        else gate.reject(new Error("canceled fixture"));
      });
      expect(container.textContent).toBe("");
      // Replace the disposed root solely so the standard cleanup remains valid.
      root = createRoot(container);
    },
  );
});
