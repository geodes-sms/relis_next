import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import RootLayout from "../../../apps/web/src/app/layout";

const preference = vi.hoisted(() => ({ value: undefined as string | undefined }));
vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({ get: () => (preference.value === undefined ? undefined : { value: preference.value }) }),
}));
vi.mock("next/font/google", () => ({ Geist: () => ({ variable: "sans" }), Geist_Mono: () => ({ variable: "mono" }) }));

it.each([
  [undefined, "light"],
  ["unknown", "light"],
  ["light", "light"],
  ["dark", "dark"],
])("renders cookie %s safely as %s before JavaScript", async (cookie, expected) => {
  preference.value = cookie;
  const html = renderToStaticMarkup(await RootLayout({ children: <p>Review workspace</p> }));
  expect(html).toContain('lang="en"');
  expect(html).toContain(`data-theme="${expected}"`);
  expect(html).toContain(`aria-pressed="${String(expected === "dark")}"`);
  expect(html).toContain("Review workspace");
});
