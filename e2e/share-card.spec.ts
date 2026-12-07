import { expect, loadPackage, test } from "./fixtures/test";

const CREDIT = "Generated with github.com/Kasdejong/dumpus-app";

test("every share card credits the GitHub fork and names no dumpus.app domain", async ({
  page,
}) => {
  await loadPackage(page);
  await page
    .getByRole("button", { name: "Share", exact: true })
    .filter({ visible: true })
    .click();

  const dialog = page.getByRole("dialog");
  // The cards' DOM, before the popup rasterises it.
  const slides = dialog.locator('[aria-roledescription="slide"]');
  await expect(slides.first()).toBeAttached();
  const count = await slides.count();
  expect(count, "share cards in the popup").toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const slide = slides.nth(i);
    const label = await slide.getAttribute("aria-label");
    const text = (await slide.textContent()) ?? "";
    const html = await slide.innerHTML();
    expect(text, `credit on card "${label}"`).toContain(CREDIT);
    // Whatever the credit says, a dumpus.app domain must not remain once it is removed.
    const rest = (s: string) => s.split("github.com/Kasdejong/dumpus-app").join("");
    expect(rest(text), `domain in text of card "${label}"`).not.toMatch(
      /dumpus\.app/i,
    );
    expect(rest(html), `domain in markup of card "${label}"`).not.toMatch(
      /dumpus\.app/i,
    );
  }
});

test("the credit on every share card is fully visible and clear of the footer", async ({
  page,
}) => {
  await loadPackage(page);
  await page
    .getByRole("button", { name: "Share", exact: true })
    .filter({ visible: true })
    .click();
  const slides = page
    .getByRole("dialog")
    .locator('[aria-roledescription="slide"]');
  await expect(slides.first()).toBeAttached();
  const count = await slides.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const slide = slides.nth(i);
    const label = await slide.getAttribute("aria-label");
    const credit = slide.getByText(CREDIT, { exact: true });
    await expect(credit, `credit on card "${label}"`).toHaveCount(1);
    const result = await credit.evaluate((el) => {
      const box = (e: Element) => e.getBoundingClientRect();
      const c = box(el);
      // The card frame: the nearest ancestor that is the full story or square size.
      let frame: Element | null = el.parentElement;
      while (frame && frame.parentElement) {
        const f = box(frame);
        const slideBox = box(el.closest('[aria-roledescription="slide"]')!);
        if (f.width >= slideBox.width - 2) break;
        frame = frame.parentElement;
      }
      const f = box(frame!);
      // The footer: the nearest ancestor of the credit that also holds the logo.
      let footer: Element = el.parentElement!;
      while (footer !== frame && !footer.querySelector("img")) {
        footer = footer.parentElement!;
      }
      const others = Array.from(footer.querySelectorAll("img, div"))
        .filter((o) => o !== el && !o.contains(el) && !el.contains(o))
        .map((o) => box(o))
        .filter((r) => r.width > 0 && r.height > 0);
      const overlaps = others.filter(
        (o) =>
          c.left < o.right - 0.5 &&
          o.left < c.right - 0.5 &&
          c.top < o.bottom - 0.5 &&
          o.top < c.bottom - 0.5,
      ).length;
      let clipped = el.scrollWidth > el.clientWidth + 1;
      for (let a: Element | null = el.parentElement; a && a !== frame; a = a.parentElement) {
        if (a.scrollWidth > a.clientWidth + 1) clipped = true;
      }
      return {
        clipped,
        overlaps,
        inside:
          c.left >= f.left - 0.5 &&
          c.right <= f.right + 0.5 &&
          c.top >= f.top - 0.5 &&
          c.bottom <= f.bottom + 0.5,
      };
    });
    expect(result.clipped, `credit clipped on "${label}"`).toBe(false);
    expect(result.inside, `credit outside frame on "${label}"`).toBe(true);
    expect(result.overlaps, `credit overlaps footer on "${label}"`).toBe(0);
  }
});

test("the text handed to the share sheet is the GitHub credit", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __shared?: ShareData[] };
    w.__shared = [];
    Navigator.prototype.canShare = () => true;
    Navigator.prototype.share = async (data?: ShareData) => {
      w.__shared!.push({ title: data?.title, text: data?.text });
    };
  });
  await loadPackage(page);
  await page
    .getByRole("button", { name: "Share", exact: true })
    .filter({ visible: true })
    .click();
  const dialog = page.getByRole("dialog");
  const share = dialog.getByRole("button", { name: "Share", exact: true });
  await expect(share).toBeEnabled({ timeout: 30_000 });
  await share.click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __shared: unknown[] }).__shared),
    )
    .toEqual([{ title: expect.any(String), text: CREDIT }]);
});
