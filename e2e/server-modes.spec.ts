import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures/test";

// A plausible link: real UPNs are long url-safe strings.
const LINK = `https://click.discord.com/ls/click?upn=${"u001.AbCdEf0123456789-_".repeat(20)}`;

// The loading page's spinner, which a handled failure replaces.
const spinner = (page: Page) => page.locator(".animate-spin-slow");

/** Ends on the retry link of the error screen, once the retries are spent. */
async function expectErrorScreen(page: Page, retryHref: string) {
  // Past react-query's retries, which take about 7 seconds.
  await expect(
    page.locator(`a[href="${retryHref}"]`).filter({ visible: true }).first(),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page).not.toHaveURL(/\/overview\//);
  await expect(spinner(page)).toHaveCount(0);
}

test("link mode ends on a visible error, with no server request", async ({
  page,
}) => {
  await page.goto("/onboarding/access/");
  await page.locator('a[href^="/onboarding/access/link"]').first().click();
  await page.getByRole("textbox").first().fill(LINK);
  await page.locator('button[type="submit"]').click();

  await expectErrorScreen(page, "/onboarding/access/link/");
});

test("demo mode ends on a visible error, with no server request", async ({
  page,
}) => {
  await page.goto("/onboarding/access/");
  await page.locator('a[href^="/onboarding/access/demo"]').first().click();

  await expectErrorScreen(page, "/onboarding/access/");
});
