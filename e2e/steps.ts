import { expect, type Page } from "@playwright/test";

export const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
export const heading = (page: Page, name: string) => expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

export async function fillSample(page: Page) {
  await page.goto("/");
  await press(page, "Demo controls");
  await press(page, "Fill in sample answers");
}

export async function getQuote(page: Page) {
  await fillSample(page);
  await press(page, "Continue");
  await heading(page, "Where can we find you?");
  await press(page, "Continue");
  await heading(page, "What do you want to cover?");
  await press(page, "Continue");
  await heading(page, "Check your answers");
  await press(page, "Get my quote");
  await heading(page, "Your quote");
}

/** The only card that the demo accepts. */
export async function fillTestCard(page: Page) {
  await page.getByLabel("Card number").pressSequentially("4242424242424242");
  await page.getByLabel("Expiry date").pressSequentially("1230");
  await page.getByLabel("Security code").pressSequentially("123");
  await page.getByLabel("Name on card").fill("Alex Morgan");
}
