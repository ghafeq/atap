import { expect, test } from "vitest";
import { type CardDraft, cardFormOf, cardMask, cardNumberChange, emptyCard, validateCard } from "./card.ts";

const card: CardDraft = { cardNumber: "4242424242424242", expiry: "1230", securityCode: "123", cardName: "Alex Morgan" };

const numberError = "Enter the test card number 4242 4242 4242 4242";
const formatError = "Enter a month and year, such as 12/30";
const expiredError = "This card has expired. Enter a later date";
const codeError = "Enter the 3 digits of the security code";
const nameError = "Enter the name on the card";

test("the test card passes", () => {
  expect(validateCard(card)).toEqual([]);
});

test.each<[keyof CardDraft, string, string]>([
  ["cardNumber", "", numberError],
  ["cardNumber", "4111111111111111", numberError],
  ["cardNumber", "424242424242424", numberError],
  ["expiry", "", formatError],
  ["expiry", "123", formatError],
  ["expiry", "0030", formatError],
  ["expiry", "1330", formatError],
  ["expiry", "1126", expiredError],
  ["expiry", "1225", expiredError],
  ["securityCode", "", codeError],
  ["securityCode", "12", codeError],
  ["securityCode", "1234", codeError],
  ["cardName", "", nameError],
  ["cardName", "  ", nameError],
])("%s %j gives its own error", (field, value, message) => {
  expect(validateCard({ ...card, [field]: value })).toEqual([{ field, message }]);
});

test.each(["1226", "0127"])("expiry %s passes: the month of today or later", (expiry) => {
  expect(validateCard({ ...card, expiry })).toEqual([]);
});

test("an empty card gives every error in page order", () => {
  expect(validateCard(emptyCard)).toEqual([
    { field: "cardNumber", message: numberError },
    { field: "expiry", message: formatError },
    { field: "securityCode", message: codeError },
    { field: "cardName", message: nameError },
  ]);
});

test.each([
  ["", null],
  ["4", "visa"],
  ["5", null],
  ["51", "mastercard"],
  ["55", "mastercard"],
  ["56", null],
  ["2220", null],
  ["2221", "mastercard"],
  ["2720", "mastercard"],
  ["2721", null],
  ["34", "amex"],
  ["37", "amex"],
  ["36", null],
])("a card that starts with %j is %s", (start, brand) => {
  expect(cardFormOf(start).brand).toBe(brand);
});

test("American Express has 15 digits and a code of 4, but it still cannot pay here", () => {
  expect(cardFormOf("37").mask.replaceAll(" ", "")).toHaveLength(15);
  expect(validateCard({ ...card, cardNumber: "378282246310005", securityCode: "1234" })).toEqual([{ field: "cardNumber", message: numberError }]);
  expect(validateCard({ ...card, cardNumber: "378282246310005" })).toContainEqual({ field: "securityCode", message: "Enter the 4 digits of the security code" });
});

test("a pasted number with spaces gets the form of its own brand", () => {
  expect(cardMask(" 4242 4242 4242 4242")).toBe("0000 0000 0000 0000");
  expect(cardMask("3714-496353-98431")).toBe("0000 000000 00000");
});

test("a code that is too long for the new brand gets shorter, and any other code stays", () => {
  const amex = { ...card, cardNumber: "371449635398431", securityCode: "1234" };
  expect(cardNumberChange(amex, "4242")).toEqual({ cardNumber: "4242", securityCode: "123" });
  expect(cardNumberChange(amex, "3714")).toEqual({ cardNumber: "3714" });
  expect(cardNumberChange(card, "3714")).toEqual({ cardNumber: "3714" });
});
