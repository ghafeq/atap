// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Button } from "./button.tsx";
import { IconButton } from "./icon-button.tsx";
import { LinkButton } from "./link-button.tsx";
import type { Status } from "../shared/status.ts";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
const pressCss = read("../shared/press.css");
const css = read("button.css").replace(/\/\*[^]*?\*\//g, "");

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
const find = (selector: string) => {
  const found = page.querySelector<HTMLElement>(selector);
  assert.ok(found, selector);
  return found;
};
const press = () => act(() => find("button").click());
/** The icons that can be seen, in order. A layer that is off is left out. */
const icons = () =>
  [...page.querySelectorAll(".button-content:not([data-off]) :is(.loader-mark, svg.icon)")]
    .map((mark) => (mark.matches(".loader-mark[data-status]") ? mark.getAttribute("data-status") : mark.matches(".loader-mark") ? "loading" : mark.querySelector("use")?.getAttribute("href")?.replace("/icons.svg#icon-", "")));

test("all three buttons can be a pill, and are not by default", () => {
  show(<><Button>Save</Button><Button shape="pill">Save</Button><IconButton shape="pill" icon="close" aria-label="Close" /><LinkButton shape="pill" href="/plans">Plans</LinkButton></>);
  assert.deepEqual([...page.querySelectorAll<HTMLElement>(".button")].map((b) => b.dataset.shape), ["default", "pill", "pill", "pill"]);
});

test("the defaults are secondary, medium, and a type that does not send a form", () => {
  show(<Button>Save</Button>);
  const { dataset } = find("button");
  assert.deepEqual([dataset.variant, dataset.size, find("button").getAttribute("type")], ["secondary", "medium", "button"]);
  assert.equal(page.querySelector("[role=status]"), null);
  assert.equal(find("button").hasAttribute("aria-pressed"), false);
});

test("icons stand on their side of the words, and are hidden from screen readers", () => {
  show(<Button leadingIcon="upload" trailingIcon="next">Upload</Button>);
  const parts = [...find(".button-content").children].map((part) => part.tagName.toLowerCase());
  assert.deepEqual(parts, ["svg", "span", "svg"]);
  assert.deepEqual(icons(), ["upload", "next"]);
  assert.equal(page.querySelectorAll("svg:not([aria-hidden=true])").length, 0);
  assert.equal(page.querySelectorAll(".icon-mirror").length, 1);
});

test("a logo stands before the words, is hidden from screen readers, and has a place that opens", () => {
  show(<Button logo={null}>Pay £65</Button>);
  assert.equal(find(".logo-place").hasAttribute("data-open"), false);
  show(<Button logo={{ href: "/logos.svg#visa", ratio: 1.4 }}>Pay £65</Button>);
  assert.equal(find(".button-label").previousElementSibling, find(".logo-place[data-open]"));
  assert.equal(find(".logo").getAttribute("aria-hidden"), "true");
  assert.equal(find("button").textContent, "Pay £65");
});

test("a small button has small icons", () => {
  show(<Button size="small" leadingIcon="plus">Add</Button>);
  find("svg.icon-small");
});

test("the spinner takes the place of an icon", () => {
  show(<Button loading leadingIcon="upload" trailingIcon="next">Upload</Button>);
  assert.deepEqual(icons(), ["loading", "next"]);
  show(<Button loading trailingIcon="next">Continue</Button>);
  assert.deepEqual(icons(), ["loading"]);
  assert.ok(find(".button-work").lastElementChild?.matches(".loader-mark"));
  show(<IconButton loading icon="search" aria-label="Search" />);
  assert.deepEqual(icons(), ["loading"]);
});

test("without an icon, the spinner covers the words, and the name stays", () => {
  show(<Button loading>Save</Button>);
  assert.equal(find(".button-content[data-off]:not([aria-hidden])").textContent, "Save");
  assert.deepEqual(icons(), ["loading"]);
  show(<Button loading loadingLabel="Saving" leadingIcon="upload">Save</Button>);
  assert.equal(find(".button-content[data-off]:not([aria-hidden])").textContent, "Save");
  assert.equal(find(".button-work[aria-hidden=true]").textContent, "Saving");
  show(<Button loading leadingIcon="upload">{3} files</Button>);
  assert.equal(find(".button-work .flow-word:not([data-off])").textContent, "3 files");
});

test("the mark of the work shows how it ended: one object, new words, and a new name", () => {
  const save = (loading: boolean, status?: Status) => <Button loading={loading} loadingLabel="Saving" status={status} statusLabel={status && `It is ${status}`}>Save</Button>;
  show(save(false));
  const [region, alarm] = [find("[role=status]"), find("[role=alert]")];
  for (const status of ["success", "warning", "danger"] as const) {
    show(save(true));
    const mark = find(".button-work:not([data-off]) .loader-mark");
    assert.equal(find("button").hasAttribute("data-status"), false);
    show(save(false, status));
    assert.equal(find(".button-work:not([data-off]) .loader-mark"), mark);
    assert.deepEqual([icons(), find("button").dataset.status], [[status], status]);
    // The old words are hidden, so they are not in the name.
    const name = [...page.querySelectorAll("button .flow-word, button .button-label")].filter((label) => !label.closest("[aria-hidden]")).map((label) => label.textContent);
    assert.deepEqual(name, [`It is ${status}`]);
    // Only a failure interrupts.
    assert.deepEqual([region.textContent, alarm.textContent], status === "danger" ? ["", "It is danger"] : [`It is ${status}`, ""]);
    assert.equal(find("button").hasAttribute("aria-disabled"), false);
    show(save(false));
    find(".button-work[data-off]");
    assert.deepEqual([icons(), region.textContent, alarm.textContent], [[], "", ""]);
  }
});

test("a result has words of its own if none are given", () => {
  show(<Button loading={false} status="danger">Save</Button>);
  assert.equal(find(".button-work .flow-word").textContent, "Failed");
  show(<IconButton loading={false} status="success" icon="search" aria-label="Search" />);
  assert.equal(find("[role=status]").textContent, "Done");
});

test("work that was there from the start does not fade in", () => {
  show(<Button loading>Save</Button>);
  assert.equal(find(".button-work").hasAttribute("data-arrives"), false);
});

test("loading keeps the focus, and is announced beside the button, in a region that was there before", () => {
  show(<Button loading={false}>Save</Button>);
  const region = find("[role=status]");
  assert.equal(region.textContent, "");
  assert.equal(find("button").contains(region), false);
  find("button").focus();
  show(<Button loading loadingLabel="Saving">Save</Button>);
  assert.equal(find("[role=status]"), region);
  assert.equal(region.textContent, "Saving");
  assert.equal(document.activeElement, find("button"));
  assert.equal(find("button").getAttribute("aria-disabled"), "true");
  assert.equal(find("button").hasAttribute("disabled"), false);
});

test("a press does nothing while loading: no click, no form, no card around it", () => {
  const seen: string[] = [];
  const form = (loading: boolean) => (
    <div onClick={() => seen.push("card")}>
      <form onSubmit={(event) => { event.preventDefault(); seen.push("form"); }}>
        <Button type="submit" loading={loading} onClick={() => seen.push("click")}>Pay</Button>
      </form>
    </div>
  );
  show(form(true));
  press();
  assert.deepEqual(seen, []);
  show(form(false));
  press();
  assert.deepEqual(seen, ["click", "card", "form"]);
});

test("a button that is off cannot be pressed", () => {
  let presses = 0;
  show(<Button disabled onClick={() => presses++}>Save</Button>);
  press();
  assert.equal(presses, 0);
});

test("a button that stays on says so. Only three icons are filled.", () => {
  show(<IconButton variant="ghost" icon="favourite" pressed aria-label="Favourite" />);
  assert.equal(find("button").getAttribute("aria-pressed"), "true");
  find("[data-fills] .icon-filled");
  show(<IconButton variant="ghost" icon="search" pressed aria-label="Search" />);
  assert.equal(page.querySelector("[data-fills], .icon-filled"), null);
  show(<Button variant="ghost" pressed={false}>Filter</Button>);
  assert.equal(find("button").getAttribute("aria-pressed"), "false");
});

test("a link is a real link", () => {
  show(<LinkButton href="/plans" variant="primary" trailingIcon="next">See plans</LinkButton>);
  assert.equal(find("a").getAttribute("href"), "/plans");
  assert.equal(find("a").textContent, "See plans");
});

test("the CSS has a rule for every option, and only uses tokens that exist", () => {
  for (const variant of ["primary", "secondary", "tertiary", "ghost", "subtle", "shimmer", "danger"]) assert.ok(css.includes(`[data-variant="${variant}"] {`), variant);
  for (const variant of ["outline", "inherit"]) assert.ok(css.includes(`[data-variant="${variant}"],\n:where([data-buttons="${variant}"])`), variant);
  for (const size of ["small", "medium", "large"]) assert.ok(css.includes(`[data-size="${size}"] {`), size);
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "icon", "motion"]
    .map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--button-") ? css : name.startsWith("--press-") ? pressCss : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
});

test("the CSS has no raw colours or sizes, and changes only at a shared screen width", () => {
  const { medium } = JSON.parse(read("../../responsive/screens.json"));
  assert.deepEqual([...css.matchAll(/min-width: ([\d.]+rem)/g)].map((m) => m[1]), [medium.from]);
  const looks = css.replace(/@media[^{]*/g, "");
  assert.doesNotMatch(looks, /#[0-9a-f]{3}|rgb|\d(px|rem|em|ms)\b/i);
});

/** Never called. `npm run typecheck` fails if one of these is allowed. */
export function notAllowed() {
  return [
    // @ts-expect-error an icon button needs a name
    <IconButton icon="close" />,
    // @ts-expect-error people do not know this icon without words
    <IconButton icon="filter" aria-label="Filter" />,
    // @ts-expect-error only a ghost button stays on
    <Button variant="primary" pressed>Save</Button>,
    // @ts-expect-error raw values cannot come in through style
    <Button style={{ height: 13 }}>Save</Button>,
    // @ts-expect-error not one of our icons
    <Button leadingIcon="trash">Delete</Button>,
    // @ts-expect-error a link goes somewhere
    <LinkButton>Plans</LinkButton>,
    // @ts-expect-error a link cannot be off
    <LinkButton href="/" disabled>Plans</LinkButton>,
  ];
}
