import { expect, loadPackage, test } from "./fixtures/test";

const SLIDE_2_EN =
  "Dumpus processes your package on this device: it isn't uploaded anywhere.";

test("the trust dialog says the package stays on the device and points to GitHub issues", async ({
  page,
}) => {
  await page.goto("/onboarding/access/");
  await page
    .getByText("Why should I trust the app?")
    .filter({ visible: true })
    .first()
    .click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(
    "Your package is processed on this device and isn't uploaded anywhere.",
  );
  await expect(
    dialog.locator('a[href="https://github.com/Kasdejong/dumpus-app/issues"]'),
  ).toHaveCount(1);
  await expect(dialog).not.toContainText(/self-host|host your own/i);
  await expect(dialog).not.toContainText("contact@dumpus.app");
  await expect(page.locator('a[href*="contact@dumpus.app"]')).toHaveCount(0);
});

test("intro slide 2 says the package is processed on the device", async ({
  page,
}) => {
  await page.goto("/onboarding/intro/2/");

  await expect(
    page.getByRole("heading", { name: "Can I trust Dumpus?" }),
  ).toBeVisible();
  await expect(page.getByText(SLIDE_2_EN)).toBeVisible();
  await expect(page.getByText(/processing server/i)).toHaveCount(0);
});

test.describe("in French", () => {
  test.use({ locale: "fr-FR" });

  test("slide 2 keeps its French title and falls back to the English description", async ({
    page,
  }) => {
    await page.goto("/onboarding/intro/2/");

    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(
      page.getByRole("heading", { name: "Peut-on faire confiance à Dumpus ?" }),
    ).toBeVisible();
    await expect(page.getByText(SLIDE_2_EN)).toBeVisible();
  });
});

test("a demo package saved on the device still shows the exit-demo banner", async ({
  page,
}) => {
  // A demo needs no server to open: a stored package marked "demo" is one.
  // The bytes are a real package's; only the saved package id marks the demo.
  await loadPackage(page);
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem("config")!);
    saved.state.config.packages[0].package_id = "demo";
    localStorage.setItem("config", JSON.stringify(saved));
  });
  await page.goto("/overview/");

  await expect(
    page.getByRole("button", { name: "Exit demo and get started!" }),
  ).toBeVisible({ timeout: 30_000 });
});
