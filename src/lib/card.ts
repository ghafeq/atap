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

const digitsOf = (text: string) => text.replace(/\D/g, "");

/** The only card that passes, as if someone typed it. */
export function testCardDraft(cardName: string): CardDraft {
  return {
    cardNumber: digitsOf(testCard.number),
    expiry: digitsOf(testCard.expiry),
    securityCode: testCard.securityCode,
    cardName,
  };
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
  if (!/^\d{3}$/.test(securityCode)) {
    errors.push({ field: "securityCode", message: "Enter the 3 digits of the security code" });
  }
  if (!cardName.trim()) errors.push({ field: "cardName", message: "Enter the name on the card" });
  return errors;
}
