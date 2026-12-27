import type { LogoArt } from "@kit/icon/logo.tsx";
import type { CardBrand } from "@/lib/card.ts";
import type { OtherMethodId } from "./other-method.tsx";

const art = (id: string, ratio: number): LogoArt => ({ href: `/payment/logos.svg#${id}`, ratio });

/** `card` is a plain card, for the choice between the ways to pay. They are in one file, so all are there once the page shows the first. */
export const paymentLogos: Record<CardBrand | OtherMethodId | "card", LogoArt> = {
  visa: art("visa", 34 / 24),
  mastercard: art("mastercard", 28 / 24),
  amex: art("amex", 32 / 24),
  paypal: art("paypal", 18 / 24),
  // As wide as PayPal, so the Pay button stands still between the two.
  "apple-pay": art("apple-pay", 18 / 24),
  card: art("card", 20 / 24),
};
