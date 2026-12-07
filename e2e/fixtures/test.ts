import { test as base, expect, type Page } from "@playwright/test";
import { FakeApi } from "./api";
import { buildPackageZip } from "./package-zip";

export { expect };

export const test = base.extend<{
  api: FakeApi;
  /** Console errors a test expects, matched by text; any other still fails it. */
  expectedConsoleErrors: RegExp[];
}>({
  expectedConsoleErrors: [[], { option: true }],
  api: async ({ context }, use) => {
    const api = new FakeApi();
    await api.install(context);
    await use(api);
    expect(api.requests, "requests to dumpus or AWS hosts").toEqual([]);
    expect(api.unexpected, "requests to unmocked hosts").toEqual([]);
  },
  // Depends on `api` so the mocks are in place before the first navigation.
  page: async ({ page, api, expectedConsoleErrors }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.stack ?? `${error}`));
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      if (expectedConsoleErrors.some((re) => re.test(message.text()))) return;
      errors.push(`${message.text()} (${message.location().url})`);
    });
    await use(page);
    expect(errors, "page errors and console errors").toEqual([]);
  },
});

/** Loads the package of `fixtures/package-zip.ts` through the file input, on the device. */
export async function loadPackage(page: Page, fromChooser = false) {
  // After the last package is deleted the app keeps a full load on the chooser.
  if (fromChooser) {
    await page.getByRole("link", { name: /Open your package file/ }).click();
  } else {
    await page.goto("/onboarding/access/file/");
  }
  await page.locator('input[type="file"]').setInputFiles({
    name: "package.zip",
    mimeType: "application/zip",
    buffer: buildPackageZip(),
  });
  await expect(page).toHaveURL(/\/overview\/$/, { timeout: 30_000 });
  await closeRecap(page);
}

/** Closes the recap that a device's first package opens on. */
export async function closeRecap(page: Page) {
  const recap = page.getByRole("dialog", { name: "Share your recap" });
  await recap.getByRole("button", { name: "Close" }).click();
  // It leaves the accessibility tree as it starts closing, while its cards,
  // with the page's numbers, stay in the page until the transition ends.
  await expect(page.locator('[role="dialog"]')).toHaveCount(0);
}

/** Value of the stat card labelled `label`. */
export function stat(page: Page, label: string) {
  return page
    .getByText(label, { exact: true })
    .filter({ visible: true })
    .locator("xpath=preceding-sibling::*[1]");
}
