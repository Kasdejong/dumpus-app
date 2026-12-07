import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures/test";

const visibleLinks = (page: Page, selector: string) =>
  page.locator(selector).filter({ visible: true });

test("the access screen offers the file method alone, as recommended", async ({
  page,
}) => {
  await page.goto("/onboarding/access/");

  await expect(
    visibleLinks(page, 'a[href^="/onboarding/access/file"]'),
  ).toHaveCount(1);
  for (const method of ["link", "email", "demo"]) {
    await expect(
      visibleLinks(page, `a[href^="/onboarding/access/${method}"]`),
    ).toHaveCount(0);
  }
  await expect(
    page.getByText("Recommended", { exact: true }).filter({ visible: true }),
  ).toHaveCount(1);
  // The badge is linked to the file method's anchor as its description.
  await expect(
    visibleLinks(page, 'a[href^="/onboarding/access/file"]'),
  ).toHaveAccessibleDescription("Recommended");
});

for (const method of ["link", "email", "demo"]) {
  test(`opening the removed ${method} method ends on the access screen with no form`, async ({
    page,
  }) => {
    await page.goto(`/onboarding/access/${method}/`);

    await expect(page).toHaveURL(/\/onboarding\/access\/$/);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await expect(page.locator('button[type="submit"]')).toHaveCount(0);
  });
}

test("a loading link from an old build ends on the access screen", async ({
  page,
}) => {
  await page.goto("/onboarding/loading/?packageLink=x");

  await expect(page).toHaveURL(/\/onboarding\/access\/$/);
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

test("a device with a pending link-mode load in storage lands on the access screen", async ({
  page,
}) => {
  await page.goto("/onboarding/access/");
  await page.evaluate(() => {
    localStorage.setItem(
      "config",
      JSON.stringify({
        version: 2,
        state: {
          config: {
            premium: false,
            timeRange: "lifetime",
            goToOnboardingAccess: false,
            loadingData: {
              packageLink: "https://click.discord.com/ls/click?upn=abc",
              backendURL: "https://api.dumpus.app",
            },
            packages: [],
            selectedID: null,
          },
        },
      }),
    );
  });
  await page.goto("/onboarding/");

  await expect(page).toHaveURL(/\/onboarding\/access\/$/, { timeout: 20_000 });
  await expect(page.locator(".animate-spin-slow")).toHaveCount(0);
  await expect(page.getByText("An error occurred...")).toHaveCount(0);
});
