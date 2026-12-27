// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import type { LogoArt } from "../icon/logo.tsx";
import type { Status } from "../shared/status.ts";
import { applyMask, unmask } from "./mask.ts";
import { MaskedInput } from "./masked-input.tsx";
import { NumberInput } from "./number-input.tsx";
import { PasswordInput } from "./password-input.tsx";
import { TextInput } from "./text-input.tsx";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
const css = (read("text-input.css") + read("strength.css")).replace(/\/\*[^]*?\*\//g, "");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
});
const show = (element: ReactElement) => act(() => root.render(element));
const find = <E extends HTMLElement = HTMLElement>(selector: string) => {
  const found = page.querySelector<E>(selector);
  assert.ok(found, selector);
  return found;
};
const input = () => find<HTMLInputElement>("input");
/** What a screen reader reads after the name. */
const description = () =>
  (input().getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean).map((id) => document.getElementById(id)?.textContent);

test("the label names the field, and the hint, prefix and suffix describe it", () => {
  show(<TextInput label="Price" hint="Per year" prefix="$" suffix="USD" required />);
  assert.equal(find<HTMLLabelElement>("label").control, input());
  assert.deepEqual(description(), ["$", "USD", "Per year"]);
  assert.equal(input().required, true);
  assert.equal(find("label [aria-hidden=true]").textContent, " *");
  show(<TextInput label="Price" id="price" />);
  assert.equal(input().id, "price");
  assert.equal(input().hasAttribute("aria-describedby"), false);
});

test("only danger is invalid. Its words are an alert, the others wait for a pause.", () => {
  const field = (status?: Status, words?: string) => <TextInput label="Name" status={status} statusLabel={words} />;
  show(field());
  const [polite, urgent] = [find("[role=status]"), find("[role=alert]")];
  for (const [status, invalid] of [["success", null], ["warning", null], ["danger", "true"]] as const) {
    show(field(status, `It is ${status}`));
    assert.equal(input().getAttribute("aria-invalid"), invalid);
    assert.deepEqual([polite.textContent, urgent.textContent], invalid ? ["", "It is danger"] : [`It is ${status}`, ""]);
    assert.equal(find(".text-input-box").dataset.status, status);
  }
  assert.equal(find("[role=alert]"), urgent);
  show(field());
  assert.deepEqual([polite.textContent, urgent.textContent, description()], ["", "", []]);
  assert.equal(find(".text-input-message").getAttribute("aria-hidden"), "true");
});

test("the circle of the check becomes the sign of the result: one object", () => {
  const field = (loading: boolean, status?: Status) => (
    <TextInput label="Name" loading={loading} loadingLabel="Checking" status={status} statusLabel={status && "Taken"} />
  );
  show(field(true));
  const mark = find(".loader-mark:not([data-status])");
  assert.equal(find("[role=status]").textContent, "Checking");
  show(field(false, "danger"));
  assert.equal(find(".loader-mark[data-status=danger]"), mark);
  show(field(true, "danger"));
  assert.equal(input().hasAttribute("aria-invalid"), false);
  assert.equal(input().disabled, false);
});

test("the clear button empties the field, tells the form, and gives the focus back", () => {
  const seen: string[] = [];
  function Search() {
    const [value, setValue] = useState("Travel");
    return <TextInput label="Search" clearLabel="Clear the search" value={value} onChange={(event) => { seen.push(event.target.value); setValue(event.target.value); }} />;
  }
  show(<Search />);
  assert.equal(find("button").getAttribute("aria-label"), "Clear the search");
  assert.equal(find("button").getAttribute("type"), "button");
  assert.ok(page.querySelector("button g[fill=currentColor] > circle"));
  act(() => find("button").click());
  assert.deepEqual([seen, input().value, document.activeElement], [[""], "", input()]);
  show(<TextInput label="Search" clearLabel="Clear" defaultValue="Travel" />);
  act(() => find("button").click());
  assert.equal(input().value, "");
  for (const off of [{ disabled: true }, { readOnly: true }]) {
    show(<TextInput label="Search" clearLabel="Clear" {...off} />);
    assert.equal(page.querySelector("button"), null);
  }
});

test("the mark stands in the field, before the suffix, so nothing after it moves", () => {
  show(<TextInput label="Name" prefix="$" suffix="USD" clearLabel="Clear" loading loadingLabel="Checking" monospaced />);
  const parts = [...find(".text-input-box").children].map((part) => part.className || part.tagName);
  assert.deepEqual(parts, ["text-input-affix font-code", "text-input-value", "text-input-mark fold-side status-colors", "text-input-affix font-code", "tooltip-trigger"]);
  assert.ok(page.querySelector(".text-input-mark[data-open] > .loader-mark"));
  assert.equal(page.querySelector(".text-input-message .loader-mark"), null);
});

test("a click on the prefix or the space around it goes to the field", () => {
  show(<TextInput label="Website" prefix="https://" />);
  act(() => find(".text-input-affix").click());
  assert.equal(document.activeElement, input());
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "icon", "motion", "elevation"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css") + read("../shared/press.css") + read("../shared/fold.css") + read("../shared/swap.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (name === "--text-input-characters" || name === "--strength-colour") continue; // Set by the component.
    assert.ok(name && (name.startsWith("--text-input-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|em|ms)\b/i);
  // Only an error changes the edge.
  assert.doesNotMatch(css, /text-input-box\[data-status="(success|warning)"\]|color-border-(success|warning)/);
});

/** As if a person typed it, with the cursor at `at`. */
const type = (text: string, at = text.length) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input(), text);
  input().setSelectionRange(at, at);
  input().dispatchEvent(new Event("input", { bubbles: true }));
});
const press = (key: string) => act(() => { input().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });

test("a mask puts the fixed signs in, and takes them out again", () => {
  assert.equal(applyMask("12", "00/00/0000"), "12");
  assert.equal(applyMask("123", "00/00/0000"), "12/3");
  assert.equal(applyMask("5551234567", "(000) 000-0000"), "(555) 123-4567");
  assert.equal(unmask("(555) 123-4567 89", "(000) 000-0000"), "5551234567");
  assert.equal(unmask("k1l20", "AA-0000"), "kl20");
  assert.equal(applyMask("", "(000)"), "");
});

test("a masked field keeps the cursor, and reports only what people typed", () => {
  const seen: [string, boolean][] = [];
  show(<MaskedInput label="Date" mask="00/00/0000" placeholder="DD/MM/YYYY" onValueChange={(...args) => seen.push(args)} />);
  type("123");
  assert.equal(input().value, "12/3");
  assert.equal(find(".text-input-ghost").textContent, "12/3M/YYYY");
  type("12/3x");
  assert.equal(input().value, "12/3");
  // A digit in the middle: the cursor stays behind it.
  type("142/3", 2);
  assert.deepEqual([input().value, input().selectionStart], ["14/23", 2]);
  type("14/2/3");
  type("31/12/2026");
  assert.deepEqual([seen[0], seen.at(-1)], [["123", false], ["31122026", true]]);
  assert.equal(input().inputMode, "numeric");
});

test("a mask that depends on the text never cuts off what people paste", () => {
  const seen: [string, boolean][] = [];
  const mask = (text: string) => (text.startsWith("3") ? "0000 00" : "0000 0000");
  show(<MaskedInput label="Card number" mask={mask} onValueChange={(...args) => seen.push(args)} />);
  type("341234567");
  assert.equal(input().value, "3412 34");
  type("42424242");
  assert.equal(input().value, "4242 4242");
  assert.deepEqual(seen, [["341234", true], ["42424242", true]]);
});

test("a logo opens at the start when it is known, and stays while its place closes", () => {
  const visa = { href: "/logos.svg#visa", ratio: 1.4 };
  const amex = { href: "/logos.svg#amex", ratio: 1.3 };
  const field = (logo?: LogoArt | null) => show(<MaskedInput label="Card number" mask="0000 0000" logo={logo} />);
  const shown = () => find<HTMLElement>(".logo-place use").getAttribute("href");
  field();
  assert.equal(page.querySelector(".logo-place"), null);
  field(null);
  assert.equal(find(".logo-place").firstChild, null);
  field(visa);
  assert.equal(find(".text-input-box").firstElementChild, find(".logo-place[data-open]"));
  assert.equal(find(".logo").getAttribute("aria-hidden"), "true");
  field(null);
  assert.equal(page.querySelector(".logo-place[data-open]"), null);
  assert.equal(shown(), visa.href);
  field(amex);
  assert.equal(shown(), amex.href);
});

test("a number moves by its step and stops at its limits", () => {
  const seen: (number | null)[] = [];
  show(<NumberInput label="Amount" name="amount" locale="en-US" min={0} max={1300} step={50} defaultValue={1200} onValueChange={(value) => seen.push(value)} />);
  const [less, more] = [...page.querySelectorAll("button")];
  assert.ok(less && more);
  assert.deepEqual([input().value, input().getAttribute("role"), less.getAttribute("aria-label")], ["1,200", "spinbutton", "Decrease"]);
  act(() => more.click());
  press("ArrowUp");
  assert.deepEqual([input().value, more.getAttribute("aria-disabled")], ["1,300", "true"]);
  act(() => more.click());
  press("PageDown");
  assert.deepEqual(seen, [1250, 1300, 800]);
  assert.equal(find<HTMLInputElement>("input[type=hidden]").value, "800");
});

test("a button moves only the digits that changed. Typing and the arrow keys do not.", () => {
  const original = Element.prototype.getAnimations;
  // As in a browser, where the movement takes a while.
  Element.prototype.getAnimations = () => [{ finished: new Promise(() => {}) } as unknown as Animation];
  try {
    show(<NumberInput label="Amount" defaultValue={1284} locale="en-US" />);
    const roll = () => find(".text-input-roll");
    const parts = (which: string) => [...roll().querySelectorAll(`.motion-roll-char${which}`)].map((part) => part.textContent).join("");
    const [minus, plus] = [...page.querySelectorAll<HTMLButtonElement>(".text-input-step")];
    act(() => plus?.click());
    assert.deepEqual([input().value, roll().dataset.going, parts("[data-leaving]"), parts("[data-entered='up']")], ["1,285", "up", "4", "5"]);
    act(() => minus?.click());
    assert.deepEqual([input().value, roll().dataset.going], ["1,284", "down"]);
    press("ArrowUp");
    // Without `data-going` the copy is hidden, so nobody sees it turn back to 1,285.
    assert.deepEqual([input().value, roll().dataset.going], ["1,285", undefined]);
    assert.match(css, /\.text-input-roll \{[^}]*visibility: hidden/);
    press("ArrowUp");
    assert.deepEqual([input().value, roll().dataset.going, parts("[data-leaving]")], ["1,286", undefined, ""]);
    assert.ok(roll().closest("[aria-hidden=true]"), "the input itself is read aloud");
    // The digits line up at the decimal sign: the 2 stays, the 5 becomes a 2, and a new 5 comes.
    show(<NumberInput key="decimals" label="Rate" defaultValue={2.5} step={0.25} locale="de-DE" />);
    act(() => page.querySelector<HTMLButtonElement>(".text-input-step")?.click());
    assert.deepEqual([input().value, parts("[data-leaving]"), parts("[data-entered]")], ["2,25", "5", "25"]);
    show(<NumberInput label="Amount" value={3} readOnly />);
    assert.equal(page.querySelector(".text-input-roll"), null);
  } finally {
    Element.prototype.getAnimations = original;
  }
});

test("minus and plus can stand together after the number", () => {
  show(<NumberInput label="Employees" buttons="end" defaultValue={2} min={1} />);
  const [less, more] = [...page.querySelectorAll<HTMLButtonElement>(".text-input-value ~ .text-input-steps .text-input-step")];
  assert.deepEqual([less?.getAttribute("aria-label"), more?.getAttribute("aria-label")], ["Decrease", "Increase"]);
  act(() => more?.click());
  assert.equal(input().value, "3");
  act(() => less?.click());
  act(() => less?.click());
  assert.deepEqual([input().value, less?.getAttribute("aria-disabled")], ["1", "true"]);
  show(<NumberInput label="Employees" buttons="end" value={3} readOnly />);
  assert.equal(page.querySelector(".text-input-step"), null);
});

test("the tooltip can be shorter than the name of the button", () => {
  show(<NumberInput label="Employees" decreaseLabel="Remove one employee" decreaseTip="Remove" defaultValue={2} />);
  const less = page.querySelector<HTMLButtonElement>(".text-input-step");
  assert.equal(less?.getAttribute("aria-label"), "Remove one employee");
  assert.equal(less?.getAttribute("aria-describedby"), null);
  assert.equal(page.querySelector(".tooltip")?.textContent, "Remove");
});

test("a typed number stays as typed, and is tidied when people leave", () => {
  const seen: (number | null)[] = [];
  show(<NumberInput label="Rate" locale="de-DE" decimals={2} max={100} onValueChange={(value) => seen.push(value)} />);
  act(() => input().focus());
  type("1.250,5");
  assert.deepEqual([input().value, seen.at(-1)], ["1.250,5", 1250.5]);
  act(() => input().blur());
  // Above the maximum. It is not changed behind their back.
  assert.equal(input().value, "1.250,5");
  type("");
  assert.equal(seen.at(-1), null);
});

test("a password can be shown, and is hidden again before the form is sent", () => {
  show(<form onSubmit={(event) => event.preventDefault()}><PasswordInput label="Password" autoComplete="current-password" /></form>);
  const eye = find("button");
  assert.deepEqual([input().type, eye.getAttribute("aria-label")], ["password", "Show password"]);
  act(() => eye.click());
  assert.deepEqual([input().type, eye.getAttribute("aria-label")], ["text", "Hide password"]);
  act(() => find<HTMLFormElement>("form").requestSubmit());
  assert.equal(input().type, "password");
});

test("the strength follows the rules, in words too", () => {
  const rules = [
    { label: "8 characters", met: (text: string) => text.length >= 8 },
    { label: "A digit", met: (text: string) => /\d/.test(text) },
    { label: "No spaces", met: (text: string) => !text.includes(" ") },
  ];
  show(<PasswordInput label="Password" autoComplete="new-password" rules={rules} />);
  const level = () => [find(".strength").dataset.level, page.querySelectorAll(".strength-bar [data-on]").length];
  assert.deepEqual(level(), ["empty", 0]);
  type("abc");
  assert.deepEqual(level(), ["weak", 1]);
  type("abc1");
  assert.deepEqual(level(), ["medium", 2]);
  type("abcdefg1");
  assert.deepEqual(level(), ["strong", 3]);
  assert.match(description().join(" "), /8 characters, done/);
});

test("copy is only for read-only, and says how it went", async () => {
  const copied: string[] = [];
  let allowed = true;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text: string) => { if (!allowed) throw new Error(); copied.push(text); } } });
  show(<TextInput label="Number" copyLabel="Copy the number" defaultValue="POL-1" />);
  assert.equal(page.querySelector("button"), null);
  show(<TextInput label="Number" copyLabel="Copy the number" value="POL-1" readOnly />);
  await act(async () => find("button").click());
  assert.deepEqual([copied, find(".text-input-box [role=status]").textContent], [["POL-1"], "Copied"]);
  allowed = false;
  await act(async () => find("button").click());
  assert.deepEqual([find(".text-input-box [role=status]").textContent, document.activeElement], ["Press Ctrl or Cmd + C", input()]);
});

test("a label on the edge is still the label", () => {
  show(<TextInput label="Email" labelPosition="overlap" />);
  assert.equal(find<HTMLLabelElement>("label").control, input());
  assert.equal(page.textContent, "Email");
});

test("every icon button shows its name in a tooltip, and is not read twice", () => {
  show(
    <>
      <TextInput label="Search" clearLabel="Clear the search" defaultValue="Travel" />
      <TextInput label="Number" copyLabel="Copy the number" value="POL-1" readOnly />
      <PasswordInput label="Password" autoComplete="current-password" />
      <NumberInput label="Amount" />
    </>,
  );
  const buttons = [...page.querySelectorAll("button")];
  assert.equal(buttons.length, 5);
  for (const button of buttons) {
    const tip = button.parentElement?.querySelector(".tooltip");
    assert.ok(tip, button.className);
    assert.equal(tip.textContent, button.getAttribute("aria-label"));
    assert.equal(tip.getAttribute("aria-hidden"), "true");
  }
  // The name of the eye changes, and the tooltip with it.
  const eye = buttons.find((button) => button.getAttribute("aria-label") === "Show password");
  act(() => eye?.click());
  assert.equal(eye?.parentElement?.querySelector(".tooltip")?.textContent, "Hide password");
  // A click on the tooltip is not a click on the field.
  act(() => eye?.parentElement?.querySelector<HTMLElement>(".tooltip")?.click());
  assert.notEqual(document.activeElement?.tagName, "INPUT");
  show(<NumberInput label="Amount" disabled />);
  assert.equal(page.querySelector(".tooltip"), null);
});

/** Never called. `npm run typecheck` fails if one of these is allowed. */
export function notAllowed() {
  return [
    // @ts-expect-error a field always has a label
    <TextInput />,
    // @ts-expect-error a colour alone does not say what is wrong
    <TextInput label="Name" status="danger" />,
    // @ts-expect-error a wait has words
    <TextInput label="Name" loading />,
    // @ts-expect-error a date has its own component
    <TextInput label="Start" type="date" />,
    // @ts-expect-error a password has its own component
    <TextInput label="Password" type="password" />,
    // @ts-expect-error the browser needs to know which password it is
    <PasswordInput label="Password" />,
    // @ts-expect-error the words come with the status here too
    <NumberInput label="Amount" status="danger" />,
    // @ts-expect-error raw values cannot come in through style
    <TextInput label="Name" style={{ width: 300 }} />,
  ];
}
