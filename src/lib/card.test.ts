import { expect, test } from "vitest";
import { type CardDraft, emptyCard, testCardDraft, validateCard } from "./card.ts";

const card = testCardDraft("Alex Morgan");

const numberError = "Enter the test card number 4242 4242 4242 4242";
const formatError = "Enter a month and year, such as 12/30";
const expiredError = "This card has expired. Enter a later date";
const codeError = "Enter the 3 digits of the security code";
const nameError = "Enter the name on the card";

test("the test card passes", () => {
  expect(card).toEqual({ cardNumber: "4242424242424242", expiry: "1230", securityCode: "123", cardName: "Alex Morgan" });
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
