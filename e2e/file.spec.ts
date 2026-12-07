import { expect, stat, test, loadPackage } from "./fixtures/test";

test("a package read from its file opens on the device and tells no server", async ({
  page,
  api,
}) => {
  await loadPackage(page);
  // The totals of the package in `fixtures/package-zip.ts`.
  await expect(stat(page, "messages sent")).toHaveText("6");
  await expect(stat(page, "joined servers")).toHaveText("2");
  await expect(stat(page, "known users")).toHaveText("2");
  await expect(stat(page, "Discord app started")).toHaveText("3");

  expect(api.requests).toEqual([]);
});
