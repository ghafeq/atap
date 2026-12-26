import { expect, test } from "vitest";
import { pounds } from "./format.ts";

test.each([
  [8200, "£82"],
  [98400, "£984"],
  [100000000, "£1,000,000"],
  [8250, "£82.50"],
])("pounds(%i) is %s", (pence, text) => {
  expect(pounds(pence)).toBe(text);
});
