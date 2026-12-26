import { afterEach, expect, test, vi } from "vitest";
import { employeeCount, formatDate, parsePounds, pounds, poundsForField } from "./format.ts";

test.each([
  [8200, "£82"],
  [98400, "£984"],
  [100000000, "£1,000,000"],
  [8250, "£82.50"],
])("pounds(%i) is %s", (pence, text) => {
  expect(pounds(pence)).toBe(text);
});

afterEach(() => void vi.unstubAllEnvs());

test.each(["UTC", "Pacific/Kiritimati", "Pacific/Pago_Pago", "Asia/Kuala_Lumpur", "America/New_York"])(
  "formatDate gives the same day in %s",
  (zone) => {
    vi.stubEnv("TZ", zone);
    expect(formatDate("2026-12-07")).toBe("7 December 2026");
  },
);

test.each([
  ["15,000", 1500000],
  ["15000", 1500000],
  [" 15,000 ", 1500000],
  ["15,000.5", 1500050],
  ["1,234,567.89", 123456789],
  ["0", 0],
  ["", null],
  ["abc", null],
  ["-5", null],
  ["1,50", null],
  ["15,0000", null],
  ["1.234", null],
  ["99999999999999999", null],
])("parsePounds(%j) is %s", (text, pence) => {
  expect(parsePounds(text)).toBe(pence);
});

test("poundsForField writes text that parsePounds reads back", () => {
  expect(poundsForField(1500000)).toBe("15,000");
  expect(parsePounds(poundsForField(1500050))).toBe(1500050);
});

test.each([
  [1, "1 employee"],
  [2, "2 employees"],
  [1200, "1,200 employees"],
])("employeeCount(%i) is %s", (count, text) => {
  expect(employeeCount(count)).toBe(text);
});
