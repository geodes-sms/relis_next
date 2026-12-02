import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;
beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  if (originalApiUrl === undefined) delete process.env.NEXT_PUBLIC_API_URL;
  else process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
});

describe("browser configuration entry", () => {
  it("validates the literal public environment value exposed to Next.js", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://relis.example.test/api";
    const { publicConfig } = await import("../../../apps/web/src/shared/lib/config");
    expect(publicConfig.NEXT_PUBLIC_API_URL).toBe("https://relis.example.test/api");
  });

  it("fails before rendering when the public URL embeds credentials", async () => {
    process.env.NEXT_PUBLIC_API_URL = "https://fixture:secret@relis.example.test/api";
    const loading = import("../../../apps/web/src/shared/lib/config");
    await expect(loading).rejects.toMatchObject({
      code: "CONFIG_INVALID",
      processName: "web (public)",
      variables: ["NEXT_PUBLIC_API_URL"],
    });
    await expect(loading).rejects.toThrow("Submitted values are never included");
  });
});
