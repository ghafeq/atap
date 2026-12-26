import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { groups, lookUp, output, palette, palettePaths, tokens } from "./build.mjs";
import { weakPairs } from "./contrast.mjs";

const THEMES = ["light", "dark"];

test("the palette has 255 colours and there are 172 tokens", () => {
  assert.equal(palettePaths.length, 255);
  assert.equal(Object.values(groups).reduce((sum, list) => sum + Object.keys(list).length, 0), 172);
  assert.equal(Object.keys(tokens).length, 172, "a token is in two groups");
});

test("every token points to the palette in both themes, and holds no value of its own", () => {
  for (const [name, t] of Object.entries(tokens)) {
    assert.match(name, /^color-[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(t.use, `${name} does not say what it is for`);
    for (const theme of THEMES) lookUp(t[theme]);
  }
});

test("names never say a colour", () => {
  const looks = /(^|-)(gray|blue|cyan|teal|green|magenta|purple|red|orange|yellow|white|black)(-|$)/;
  for (const name of Object.keys(tokens)) assert.doesNotMatch(name, looks);
});

test("text, icons and links are never see-through", () => {
  for (const [name, t] of Object.entries(tokens)) {
    if (!/^color-(text|icon|link|inverse-text|inverse-link|control-mark)/.test(name)) continue;
    for (const theme of THEMES) assert.doesNotMatch(t[theme], /Alpha/, name);
  }
});

test("Alpha colours match their base colour", () => {
  const base = { Gray: "Gray/Default/50", "Gray 100": "Gray/Default/100", White: "Base/White", Black: "Base/Black" };
  for (const path of palettePaths.filter((p) => p.includes("/Alpha/"))) {
    const [family, , step] = path.split("/");
    const alpha = Math.round((Number(step) * 255) / 100).toString(16).padStart(2, "0");
    assert.equal(lookUp(path).hex, lookUp(base[family]).hex + alpha, path);
  }
});

test("the CSS and the lists are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});

test("every gradient has a start and an end", () => {
  const names = Object.keys(groups.Gradients);
  assert.equal(names.length, 8);
  for (const name of names) {
    assert.match(name, /^color-gradient-(brand|ai)-(soft|solid)-(start|end)$/);
    const other = name.endsWith("start") ? name.replace(/start$/, "end") : name.replace(/end$/, "start");
    assert.ok(tokens[other], `${name} has no other end`);
  }
});

test("glass that lets too much through fails", () => {
  const thin = { ...tokens, "color-glass-surface": { light: "White/Alpha/50" } };
  assert.match(weakPairs(thin, palette, "light").join(), /text-secondary on glass over Base\/Black/);
});

test("a gradient that is only too weak in the middle fails", () => {
  const weak = (start, end) => {
    const changed = {
      ...tokens,
      "color-text-on-brand": { light: "Gray/Default/100" },
      "color-gradient-brand-solid-start": { light: start },
      "color-gradient-brand-solid-end": { light: end },
    };
    return weakPairs(changed, palette, "light").filter((words) => words.includes("gradient-brand-solid"));
  };
  const [red, teal] = ["Red/Default/50", "Teal/Default/50"];
  assert.deepEqual([...weak(red, red), ...weak(teal, teal)], []);
  assert.match(weak(red, teal).join(), /4\.04 at its weakest point/);
});

for (const theme of THEMES) {
  test(`contrast in the ${theme} theme: 4.5 for text, 3 for icons, edges and focus`, () => {
    assert.deepEqual(weakPairs(tokens, palette, theme), []);
  });
}
