import { expect, type Page, test } from "@playwright/test";
import { fillSample, fillTestCard, heading, press } from "./steps.ts";

/** Limits from the atap-performance skill. Our pages do not move at all, so this leaves room only for rounding. */
const mostJavaScript = 200 * 1024;
const mostMovement = 0.02;

/** Loads the page again, so it starts from the saved answers and without the splash screen. */
async function checkPage(page: Page, title: string) {
  await heading(page, title);
  await page.reload();
  await heading(page, title);
  await page.waitForLoadState("networkidle");
  const found = await page.evaluate(async () => {
    let movement = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) movement += (entry as PerformanceEntry & { value: number }).value;
    }).observe({ type: "layout-shift", buffered: true });
    // The browser reports what it already saw in its next task.
    await new Promise((resolve) => setTimeout(resolve, 100));
    const files = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    return {
      movement,
      javaScript: files.filter((file) => new URL(file.name).pathname.endsWith(".js")).reduce((sum, file) => sum + file.encodedBodySize, 0),
      otherSites: files.map((file) => new URL(file.name).origin).filter((origin) => origin !== location.origin),
    };
  });
  expect.soft(found.movement, `${title}: how much the page moves while it loads`).toBeLessThan(mostMovement);
  expect.soft(found.javaScript, `${title}: bytes of JavaScript`).toBeGreaterThan(0);
  expect.soft(found.javaScript, `${title}: bytes of JavaScript`).toBeLessThan(mostJavaScript);
  expect.soft(found.otherSites, `${title}: files from other sites`).toEqual([]);

  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: size.height });
  const tooWide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect.soft(tooWide, `${title}: pixels that stick out at 320px wide`).toBeLessThanOrEqual(0);
  await page.setViewportSize(size);
}

test("every page stays still, small and inside the screen", async ({ page }) => {
  await fillSample(page);
  await checkPage(page, "Tell us about your business");
  await press(page, "Continue");
  await checkPage(page, "Where can we find you?");
  await press(page, "Continue");
  await checkPage(page, "What do you want to cover?");
  await press(page, "Continue");
  await checkPage(page, "Check your answers");
  await press(page, "Get my quote");
  await checkPage(page, "Your quote");
  await press(page, "Accept £65 a month");
  await checkPage(page, "Pay your first month");
  await fillTestCard(page);
  await press(page, "Pay £65");
  await checkPage(page, "Your demo policy is active");
});

test("every address has the security headers", async ({ request }) => {
  for (const address of ["/", "/payment", "/nothing-here"]) {
    const headers = (await request.get(address)).headers();
    const policy = headers["content-security-policy"];
    expect(policy, address).toContain("default-src 'self'");
    expect(policy, address).toContain("frame-ancestors 'none'");
    expect(policy, address).not.toContain("unsafe-eval");
    expect(headers["x-frame-options"], address).toBe("DENY");
    expect(headers["x-content-type-options"], address).toBe("nosniff");
    expect(headers["referrer-policy"], address).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"], address).toContain("camera=()");
    expect(headers["x-powered-by"], address).toBeUndefined();
  }
});

test("Start again deletes the answers from the browser", async ({ page }) => {
  await fillSample(page);
  await press(page, "Continue");
  await heading(page, "Where can we find you?");
  const saved = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(await saved()).toContain("alex@willowbakery.example");
  await press(page, "Demo controls");
  await expect(page.getByText("saved only in this browser")).toBeVisible();
  await press(page, "Start again and delete everything");
  await heading(page, "Tell us about your business");
  expect(await saved()).not.toMatch(/willow|alex|bristol/i);
});

/** The build may load the CSS in another order than `next dev`, so this can only fail here. */
test("the main button of the footer stands at the end", async ({ page }) => {
  await fillSample(page);
  const button = await page.locator(".navigation-footer-action").boundingBox();
  const row = await page.locator(".navigation-footer .layout-row").boundingBox();
  if (!button || !row) throw new Error("The footer is not on the page");
  expect(Math.abs(button.x + button.width - (row.x + row.width))).toBeLessThanOrEqual(1);
});

/** The same: a shared style once came later than the Loader and hid it. */
test("a button that works shows its Loader", async ({ page }) => {
  await fillSample(page);
  for (const title of ["Where can we find you?", "What do you want to cover?", "Check your answers"]) {
    await press(page, "Continue");
    await heading(page, title);
  }
  await press(page, "Get my quote");
  await expect(page.locator(".navigation-footer-action .loader-ring")).toHaveCSS("opacity", "1", { timeout: 1000 });
});
