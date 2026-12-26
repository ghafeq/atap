// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Card } from "./card.tsx";
import { CardGroup } from "./card-group.tsx";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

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

test("by default it is a plain box with a heading, and nothing to press", () => {
  show(<Card title="Travel" description="Two weeks" id="travel" footer="From 9 euros">Words</Card>);
  assert.equal(find("#travel").dataset.variant, "default");
  assert.equal(find("h3").textContent, "Travel");
  assert.equal(page.querySelector("a, button"), null);
  assert.equal(find("#travel").hasAttribute("aria-labelledby"), false);
  show(<Card>Only words</Card>);
  assert.equal(page.querySelector(".card-header, h3"), null, "no empty header");
});

test("a section is named by its title, and the level of the title can change", () => {
  show(<Card as="section" title="Travel" headingLevel={2} />);
  assert.equal(find("section").getAttribute("aria-labelledby"), find("h2").id);
});

test("a compact card says so to the CSS, and other cards do not", () => {
  show(<Card compact id="card" title="Travel" />);
  assert.equal(find("#card").dataset.compact, "true");
  show(<Card id="card" title="Travel" />);
  assert.equal(find("#card").dataset.compact, undefined);
});

test("with href, only the title is the link, and the rest of the props goes there", () => {
  show(<Card href="/travel" target="_blank" className="place" title="Travel" action={<button type="button">More</button>}>Two weeks</Card>);
  const link = find<HTMLAnchorElement>("a");
  assert.deepEqual([link.getAttribute("href"), link.target, link.textContent], ["/travel", "_blank", "Travel"]);
  assert.ok(link.closest("h3"));
  assert.equal(find(".card").dataset.press, "link");
  assert.ok(find(".card").classList.contains("place"));
  assert.equal(find(".card").hasAttribute("href"), false);
});

test("with onClick, the title is a button that does not send a form, and other controls work alone", () => {
  let card = 0;
  let more = 0;
  show(<Card aria-expanded={false} onClick={() => card++} title="Details" action={<button type="button" id="more" onClick={() => more++}>More</button>} />);
  const button = find<HTMLButtonElement>(".card-press");
  assert.deepEqual([button.type, button.getAttribute("aria-expanded")], ["button", "false"]);
  act(() => button.click());
  act(() => find("#more").click());
  assert.deepEqual([card, more], [1, 1]);
  show(<Card disabled onClick={() => card++} title="Details" />);
  act(() => find(".card-press").click());
  assert.equal(card, 1);
});

test("only words on a picture use the dark theme", () => {
  show(<><Card variant="picture-cover" picture={<img alt="" />} title="Lake" /><Card variant="picture-top" picture={<img alt="" />} title="Lake" /></>);
  assert.deepEqual([...page.querySelectorAll<HTMLElement>(".card-frame")].map((frame) => frame.dataset.theme), ["dark", undefined]);
  assert.equal(find(".card").dataset.theme, undefined, "the focus ring keeps the theme of the page");
});

test("a group is a list with one item for each card", () => {
  show(<CardGroup aria-label="Trips"><Card title="Lake" /><Card title="Desert" /></CardGroup>);
  assert.equal(find("ul").getAttribute("role"), "list");
  assert.deepEqual([...page.querySelectorAll("ul > li > .card")].map((card) => card.textContent), ["Lake", "Desert"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("card.css").replace(/\/\*[^]*?\*\/|@container.*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion", "elevation"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!card-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
