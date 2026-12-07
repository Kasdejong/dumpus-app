import type { Page } from "@playwright/test";
import { expect, loadPackage, test } from "./fixtures/test";

const savedPackages = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("config")!).state.config.packages
        .length as number,
  );

test("browsing every page of an imported package reaches no dumpus or AWS host", async ({
  page,
  api,
}) => {
  const nav = (name: string) =>
    page
      .getByRole("link", { name, exact: true })
      .filter({ visible: true })
      .click();

  await loadPackage(page);
  await nav("Top");
  await expect(page).toHaveURL(/\/top\/dms\/$/);
  await nav("Guilds");
  await expect(page).toHaveURL(/\/top\/guilds\/$/);
  await page
    .locator('a[href*="/top/guilds/details"]')
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/top\/guilds\/details\//);
  await nav("Overview");
  await expect(page).toHaveURL(/\/overview\/$/);
  await page.waitForLoadState("networkidle");

  expect(api.requests).toEqual([]);
});

test("deleting a package and resetting the app reach no dumpus or AWS host", async ({
  page,
  api,
}) => {
  await loadPackage(page);
  await page.goto("/settings/");
  await expect.poll(() => savedPackages(page)).toBe(1);
  // Package details show no backend URL.
  await expect(page.getByText("Package Details")).toBeVisible();
  await expect(page.getByText(/api\.dumpus\.app/)).toHaveCount(0);
  await expect(page.getByText(/backend url/i)).toHaveCount(0);

  await page.getByRole("button", { name: "Delete current package" }).click();
  await expect.poll(() => savedPackages(page)).toBe(0);
  await expect(page).toHaveURL(/\/onboarding\/access\/$/);

  await loadPackage(page, true);
  await page.goto("/settings/");
  await expect.poll(() => savedPackages(page)).toBe(1);
  await page.getByRole("button", { name: "Quit and reset" }).click();
  await expect(page).toHaveURL(/\/onboarding\/$/);
  await expect.poll(() => savedPackages(page)).toBe(0);

  expect(api.requests).toEqual([]);
});
