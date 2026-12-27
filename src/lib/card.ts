import { testCard, today } from "../data/policy.ts";

/** The card as typed, without spaces or signs: "4242424242424242", "1230". It lives only in the Payment page. */
export interface CardDraft {
  cardNumber: string;
  expiry: string;
  securityCode: string;
  cardName: string;
}

export interface CardError {
  field: keyof CardDraft;
  message: string;
}

export const emptyCard: CardDraft = { cardNumber: "", expiry: "", securityCode: "", cardName: "" };

export type CardBrand = "visa" | "mastercard" | "amex";

export interface CardForm {
  /** Null while the first digits do not say it yet. */
  brand: CardBrand | null;
  name: string | null;
  mask: string;
  codeLength: 3 | 4;
}

const unknownCard: CardForm = { brand: null, name: null, mask: "0000 0000 0000 0000", codeLength: 3 };

const cardForms: readonly { starts: RegExp; form: CardForm }[] = [
  { starts: /^4/, form: { ...unknownCard, brand: "visa", name: "Visa" } },
  // 51 to 55, and 2221 to 2720.
  { starts: /^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/, form: { ...unknownCard, brand: "mastercard", name: "Mastercard" } },
  { starts: /^3[47]/, form: { brand: "amex", name: "American Express", mask: "0000 000000 00000", codeLength: 4 } },
];

const digitsOf = (text: string) => text.replace(/\D/g, "");

/** The first digits of a card number say its brand. The brand says how the number is written and how long the code is. */
export function cardFormOf(cardNumber: string): CardForm {
  return cardForms.find(({ starts }) => starts.test(cardNumber))?.form ?? unknownCard;
}

/** For the `mask` of the field. It also takes a number with spaces, such as one that people paste. */
export const cardMask = (text: string) => cardFormOf(digitsOf(text)).mask;

/** What a new card number changes. A code that is too long for the new brand gets shorter, so nothing hides in its field. */
export function cardNumberChange({ securityCode }: CardDraft, cardNumber: string): Partial<CardDraft> {
  const { codeLength } = cardFormOf(cardNumber);
  return securityCode.length > codeLength ? { cardNumber, securityCode: securityCode.slice(0, codeLength) } : { cardNumber };
}

function expiryProblem(expiry: string): string | null {
  const typed = /^(0[1-9]|1[0-2])(\d{2})$/.exec(expiry);
  if (!typed) return `Enter a month and year, such as ${testCard.expiry}`;
  // A card works until the end of its month.
  return `20${typed[2]}-${typed[1]}` < today.slice(0, 7) ? "This card has expired. Enter a later date" : null;
}

/** One error for each wrong field, in page order. An empty list means that the card can pay. */
export function validateCard({ cardNumber, expiry, securityCode, cardName }: CardDraft): readonly CardError[] {
  const errors: CardError[] = [];
  // Only the test card, so nobody can use a real one here.
  if (cardNumber !== digitsOf(testCard.number)) {
    errors.push({ field: "cardNumber", message: `Enter the test card number ${testCard.number}` });
  }
  const expiryMessage = expiryProblem(expiry);
  if (expiryMessage) errors.push({ field: "expiry", message: expiryMessage });
  const { codeLength } = cardFormOf(cardNumber);
  if (!/^\d+$/.test(securityCode) || securityCode.length !== codeLength) {
    errors.push({ field: "securityCode", message: `Enter the ${codeLength} digits of the security code` });
  }
  if (!cardName.trim()) errors.push({ field: "cardName", message: "Enter the name on the card" });
  return errors;
}
