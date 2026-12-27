import { expect, type Page, test } from "@playwright/test";
import { fillSample, fillTestCard, getQuote, heading, press } from "./steps.ts";

/** Everything the browser complained about, such as a script error or a file that the security rules blocked. */
const complaints = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const list: string[] = [];
  complaints.set(page, list);
  page.on("pageerror", (error) => list.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") list.push(message.text());
  });
});

test("Alex corrects the quote, pays after a failed payment and gets one policy", async ({ page }) => {
  await getQuote(page);
  const price = page.getByRole("group", { name: "Your price" });
  await expect(price).toContainText("£65");

  await press(page, "Edit employees");
  const drawer = page.getByRole("dialog", { name: "Edit employees" });
  const employees = drawer.getByLabel("Number of employees");
  await employees.fill("2.5");
  await press(page, "Save changes");
  await expect(drawer.getByText("Enter a whole number").first()).toBeVisible();
  await expect(employees).toHaveValue("2.5");
  await employees.fill("4");
  await press(page, "Save changes");
  await expect(price).toContainText("Before: £65");
  await expect(price).toContainText("£17 more than before, for 4 employees instead of 2. Same cover.");

  await press(page, "Demo controls");
  await press(page, "Fail the next payment");
  await press(page, "Close");
  await press(page, "Accept £82 a month");
  await heading(page, "Pay your first month");
  await fillTestCard(page);
  await press(page, "Pay £82");
  await expect(page.getByText("Your payment did not go through")).toBeVisible();
  await press(page, "Try again");

  await heading(page, "Your demo policy is active");
  await expect(page.getByText("DEMO-WB-001").first()).toBeVisible();
  await expect(page.getByText("Policy for a business with 4 employees.")).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain("4242");

  // The policy is final: an old address leads back to it.
  await page.goto("/payment");
  await heading(page, "Your demo policy is active");
  expect(complaints.get(page)).toEqual([]);
});

test("answers are still there after the tab was closed", async ({ page, context }) => {
  await fillSample(page);
  await press(page, "Continue");
  await heading(page, "Where can we find you?");
  await page.close();

  const again = await context.newPage();
  await again.goto("/");
  await heading(again, "Where can we find you?");
  await expect(again.getByLabel("Business name")).toHaveValue("Willow Bakery");
});

test("a page that breaks says so, and Try again brings the quote back", async ({ page }) => {
  await getQuote(page);
  // Writing a price fails until the page is loaded again. Any press then draws the page again.
  await page.evaluate(() => Object.defineProperty(Intl.NumberFormat.prototype, "format", { get: () => { throw new Error("broken for a test"); } }));
  await press(page, "Edit employees");
  await heading(page, "Something went wrong");
  await press(page, "Try again");
  await heading(page, "Your quote");
  await expect(page.getByRole("group", { name: "Your price" })).toContainText("£65");
});

test("when the frame around the pages breaks, a plain page says so", async ({ page }) => {
  await fillSample(page);
  await heading(page, "Tell us about your business");
  await page.evaluate(() => { Number.prototype.toLocaleString = () => { throw new Error("broken for a test"); }; });
  await page.getByRole("button", { name: "Demo controls" }).click();
  await heading(page, "Something went wrong");
  await press(page, "Try again");
  await heading(page, "Tell us about your business");
});

test("an address that does not exist leads back to the journey", async ({ page }) => {
  const response = await page.goto("/nothing-here");
  expect(response?.status()).toBe(404);
  await heading(page, "We cannot find this page");
  await press(page, "Go to Atap");
  await heading(page, "Tell us about your business");
});
