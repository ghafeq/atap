import type { CardBrand } from "@/lib/card.ts";

/** The logo of a card. Without a brand, a plain card. */
export const brandPicture = (brand: CardBrand | null) => `/payment/${brand ?? "card"}.svg`;
