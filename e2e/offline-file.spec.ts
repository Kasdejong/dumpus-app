import { expect, loadPackage, stat, test } from "./fixtures/test";

test("the file method says the package stays on the device and links nowhere to dumpus.app", async ({
  page,
}) => {
  await page.goto("/onboarding/access/file/");

  await expect(
    page
      .getByText(/processed on this device and not uploaded/i)
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
  await expect(page.locator('a[href*="dumpus.app"]')).toHaveCount(0);
});

test("a freshly loaded package shows no reprocess banner", async ({ page }) => {
  await loadPackage(page);

  await expect(page.getByText(/update my stats/i)).toHaveCount(0);
  await expect(page.getByText(/A newer version can read more/i)).toHaveCount(0);
});

// The app logs the failed open before it shows the message under test.
test.describe("a package whose bytes are gone", () => {
  test.use({ expectedConsoleErrors: [/PACKAGE_MISSING/] });

  test("a saved package whose bytes were deleted asks to open the file again", async ({
    page,
  }) => {
    await loadPackage(page);
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("dumpus");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const tx = open.result.transaction("packages", "readwrite");
            tx.objectStore("packages").clear();
            tx.oncomplete = () => {
              open.result.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        }),
    );
    await page.goto("/overview/");

    await expect(
      page
        .getByText(
          "This package is no longer stored on this device. Open its file again to see your stats.",
        )
        .filter({ visible: true }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      page.getByRole("button", { name: "Add a new package" }),
    ).toBeVisible();
  });
});

test("a loaded package keeps working offline, with no internet notice", async ({
  page,
  context,
}) => {
  await loadPackage(page);
  // Load the routes first: a static export has no service worker to cache them.
  await page
    .getByRole("link", { name: "Top", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/top\/dms\/$/);
  await page
    .getByRole("link", { name: "Overview", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/overview\/$/);
  await context.setOffline(true);
  // A full reload is impossible: the static server is offline too, and the
  // app has no service worker. Client-side navigation and the app's own
  // connectivity handling are what this covers.
  await page
    .getByRole("link", { name: "Top", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/top\/dms\/$/);
  await page
    .getByRole("link", { name: "Overview", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/overview\/$/);
  await expect(stat(page, "messages sent")).toHaveText("6");
  await expect(page.getByText(/No Internet/i)).toHaveCount(0);
  await expect(page.getByText(/Internet access is necessary/i)).toHaveCount(0);
});
