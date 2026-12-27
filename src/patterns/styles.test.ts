import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const filesOf = (ending: string) =>
  ["app", "src"].flatMap((folder) =>
    readdirSync(resolve(root, folder), { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(ending))
      .map((file) => `${folder}/${file}`));
const read = (file: string) => readFileSync(resolve(root, file), "utf8").replace(/\/\*[^]*?\*\//g, "");

test("the styles of Atap use only tokens that exist", () => {
  const names = ["border", "color", "elevation", "icon", "layout", "motion", "shape", "sizing", "spacing", "typography"];
  const tokens = names.map((name) => read(`packages/${name}/tokens.css`)).join("");
  const own = filesOf(".css").map(read).join("");
  // Those of the kit that a page may set.
  const kit = read("packages/components/card/card.css") + read("packages/components/shared/arrive.css");
  for (const [, name] of own.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok((tokens + own + kit).includes(`${name}:`), name);
});

test("no raw colours, sizes, times or layers in the styles of Atap", () => {
  const files = filesOf(".css");
  assert.ok(files.length > 8);
  for (const file of files) {
    const css = read(file).replace(/@(media|container)[^{]*/g, "").replace(/env\([^)]*\)/g, "");
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/i, `${file}: a raw colour`);
    assert.doesNotMatch(css, /[\s(:-]\d*\.?\d+(px|rem|em|ms|s)\b/, `${file}: a raw size or time`);
    assert.doesNotMatch(css, /z-index: [1-9]/, `${file}: use a layer token`);
    assert.doesNotMatch(css, /opacity: 0?\.\d/, `${file}: use an opacity token`);
    assert.doesNotMatch(css, /space-page-margin\) \+ env\(/, `${file}: use the layout-edge tokens`);
    assert.doesNotMatch(css, /@keyframes [a-z-]+ \{\s*(from|to) \{\s*opacity: 0;\s*\}\s*\}/, `${file}: use shared/fade.css`);
  }
});

test("no page builds again what is shared", () => {
  for (const file of filesOf(".tsx")) {
    const code = read(file);
    assert.doesNotMatch(code, /<(button|input|select|textarea)[\s>]/, `${file}: use the component of the kit`);
    // The skip link has a place and a look of its own.
    if (!file.endsWith("journey-shell.tsx")) assert.doesNotMatch(code, /<a[\s>]/, `${file}: use Link`);
    assert.doesNotMatch(code, /<dl[\s>]/, `${file}: use FactList`);
    assert.doesNotMatch(code, /<mask/, `${file}: use CutOut`);
    if (!file.endsWith("section.tsx")) assert.doesNotMatch(code, /font-heading-medium/, `${file}: use Section`);
    if (!file.endsWith("journey-page.tsx")) assert.doesNotMatch(code, /"journey-pa(ge|nel)"/, `${file}: use JourneyPage or JourneyPanel`);
  }
  for (const file of filesOf(".css")) {
    const css = read(file);
    assert.doesNotMatch(css, /width: 1px;/, `${file}: use shared/visually-hidden.css`);
    assert.doesNotMatch(css, /list-style: none/, `${file}: use shared/bare.css`);
    // The tokens on the page are already worked out, so this would change nothing in a Container.
    assert.doesNotMatch(css, /--space-page-margin:/, `${file}: set the layout-edge tokens`);
    if (file !== "app/globals.css") assert.doesNotMatch(css, /@media print \{\s*[^{]+\{\s*display: none;/, `${file}: use the class no-print`);
  }
});
