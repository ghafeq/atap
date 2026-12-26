import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test } from "vitest";
import { Container } from "./container.tsx";
import { Grid } from "./grid.tsx";
import { Row } from "./row.tsx";
import { Stack } from "./stack.tsx";

const html = (element: ReactElement) => renderToStaticMarkup(element);
const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
const css = read("layout.css").replace(/\/\*[^]*?\*\//g, "");

test("each part has the approved defaults", () => {
  assert.equal(html(<Container />), '<div data-width="page" data-align="start" class="layout-container"></div>');
  assert.equal(html(<Stack />), '<div data-gap="medium" class="layout-stack"></div>');
  assert.equal(html(<Row />), '<div data-gap="small" data-justify="start" data-align="center" class="layout-row"></div>');
  assert.equal(html(<Grid />), '<div data-type="columns" class="layout-grid"></div>');
});

test("a part can be any element, and passes on its attributes", () => {
  assert.match(html(<Stack as="form" id="a" noValidate className="font-body" />), /^<form id="a" noValidate="" data-gap="medium" class="layout-stack font-body">/);
  assert.match(html(<Container as="main" aria-label="Pay" />), /^<main aria-label="Pay"/);
});

test("a list keeps its role, unless another is given", () => {
  assert.match(html(<Stack as="ul" />), /^<ul role="list"/);
  assert.match(html(<Row as="ol" role="menu" />), /^<ol role="menu"/);
  assert.doesNotMatch(html(<Row />), /role/);
});

const spans = (element: ReactElement) =>
  [...html(element).matchAll(/--layout-span-\w+:([^;"]+)/g)].map((m) => m[1]);

test("an item takes the full width, until a screen says otherwise", () => {
  assert.deepEqual(spans(<Grid.Item />), ["1 / -1", "1 / -1", "1 / -1"]);
  assert.deepEqual(spans(<Grid.Item span={{ large: 8 }} />), ["1 / -1", "1 / -1", "span 8"]);
  assert.deepEqual(spans(<Grid.Item span={{ medium: 4 }} />), ["1 / -1", "span 4", "span 4"]);
  assert.deepEqual(spans(<Grid.Item span={2} />), ["span 2", "span 2", "span 2"]);
});

test("the CSS has a rule for every option, and only uses tokens that exist", () => {
  for (const gap of ["xsmall", "small", "medium", "large", "xlarge", "section"]) assert.ok(css.includes(`[data-gap="${gap}"]`), gap);
  const tokens = read("../tokens.css") + read("../../spacing/tokens.css");
  for (const [, name] of css.matchAll(/var\((--[a-z-]+)/g)) {
    assert.ok(name?.startsWith("--layout-span-") || tokens.includes(`${name}:`), name);
  }
});

test("the CSS changes at the shared screen widths, and nowhere else", () => {
  const screens: Record<string, { from: string }> = JSON.parse(read("../../responsive/screens.json"));
  const used = [...css.matchAll(/@media ([^{]+?) \{/g)].map((m) => m[1]);
  assert.deepEqual(used, Object.values(screens).map(({ from }) => `(min-width: ${from})`));
});

test("the parts only arrange: no raw sizes, colours, edges, shadows or text styles", () => {
  const rules = css.replace(/@media[^{]*/g, "").replace(/env\([^)]*\)/g, "");
  assert.doesNotMatch(rules, /\d(px|rem|em)\b/);
  assert.doesNotMatch(rules, /(^|[\s;{])(color|background|box-shadow|font|border-radius|order)[\w-]*:/);
});

/** Never called. `npm run typecheck` fails if one of these is allowed. */
export function notAllowed() {
  return [
    // @ts-expect-error a gap has a name, not a number
    <Stack gap={13} />,
    // @ts-expect-error a section gap is for Stack
    <Row gap="section" />,
    // @ts-expect-error raw values cannot come in through style
    <Stack style={{ gap: 13 }} />,
    // @ts-expect-error a phone has only 4 columns
    <Grid.Item span={8} />,
    // @ts-expect-error not an attribute of a div
    <Stack href="/" />,
  ];
}
