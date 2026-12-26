import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { from, on, rootCss, SCREENS, screens } from "./screens.mjs";

const packages = new URL("../", import.meta.url);

test("there are three ranges, in order, in rem, and all start above 320px", () => {
  assert.deepEqual(SCREENS, ["base", "medium", "large"]);
  const widths = Object.values(screens).map(({ from }) => Number(from.match(/^(\d+)rem$/)[1]));
  assert.ok(widths[0] > 20 && widths[1] > widths[0]);
});

test("a screen with no value of its own uses the smaller one's", () => {
  assert.equal(on("large", { base: 1, medium: 2 }), 2);
  assert.equal(on("base", { base: 1, medium: 2 }), 1);
  assert.equal(on("large", { base: 0 }), 0);
});

test("rootCss leaves out screens where nothing changes", () => {
  const css = rootCss((screen) => (screen === "medium" ? [] : ["--a: 1;"]));
  assert.ok(css.includes(from("large")) && !css.includes(from("medium")));
});

test("no CSS in the packages uses another screen width", () => {
  const allowed = Object.values(screens).map((screen) => screen.from);
  const files = readdirSync(packages, { recursive: true }).filter((f) => f.endsWith(".css") && !f.includes("node_modules"));
  let found = 0;
  for (const file of files) {
    const css = readFileSync(new URL(file, packages), "utf8").replace(/\/\*[^]*?\*\//g, "");
    for (const [query] of css.matchAll(/@media[^{]*/g)) {
      if (!/width/.test(query)) continue;
      const widths = [...query.matchAll(/\(min-width: ([^)]+)\)/g)].map((m) => m[1]);
      assert.equal(widths.length, query.match(/width/g).length, `${file}: use min-width only, in "${query.trim()}"`);
      for (const width of widths) assert.ok(allowed.includes(width), `${file}: ${width}`);
      found += widths.length;
    }
  }
  assert.ok(found > 0, "the search found no media queries, so it checks nothing");
});
