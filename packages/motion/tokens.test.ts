import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "vitest";
import * as tokens from "./tokens.ts";

type TokenMap = Record<string, string>;

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");
const mediaStart = css.indexOf("@media (prefers-reduced-motion: reduce)");
const attributeStart = css.indexOf('[data-reduced-motion="true"]');

function readCss(block: string): TokenMap {
  const map: TokenMap = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    assert.ok(name && value);
    assert.ok(!(name in map), `${name} is declared twice`);
    map[name] = value.trim();
  }
  return map;
}

const root = readCss(css.slice(0, mediaStart));
const isRaw = (name: string) => !name.startsWith("--motion-");
const raw = Object.fromEntries(Object.entries(root).filter(([name]) => isRaw(name)));

/** The tokens in a block, with each raw name replaced by its value. */
function readTokens(block: string): TokenMap {
  return Object.fromEntries(
    Object.entries(readCss(block))
      .filter(([name]) => !isRaw(name))
      .map(([name, value]) => {
        const rawName = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
        // Stagger is a gap between items, not a length of time on the scale.
        assert.ok(rawName || name.startsWith("--motion-stagger-"), `${name} must use the raw scale`);
        return [name, rawName ? (raw[rawName] ?? assert.fail(`${rawName} does not exist`)) : value];
      }),
  );
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function readTs(
  group: string,
  values: Record<string, number | readonly number[]>,
  unit = "",
): TokenMap {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      `--motion-${group}-${kebab(key)}`,
      typeof value === "number" ? `${value}${unit}` : `cubic-bezier(${value.join(", ")})`,
    ]),
  );
}

test("tokens.css and tokens.ts hold the same tokens", () => {
  assert.ok(mediaStart > 0, "tokens.css needs a reduced-motion block");
  assert.deepEqual(readTokens(css.slice(0, mediaStart)), {
    ...readTs("duration", tokens.duration, "ms"),
    ...readTs("ease", tokens.ease),
    "--motion-ease-bounce": tokens.springCurve(tokens.spring.bounce, tokens.duration.bounce),
    ...readTs("scale", tokens.scale),
    ...readTs("distance", tokens.distance, "px"),
    ...readTs("blur", tokens.blur, "px"),
    ...readTs("stagger", tokens.stagger, "ms"),
  });
});

test("tokens.css and tokens.ts hold the same reduced-motion values", () => {
  const { duration, scale, distance, blur, stagger } = tokens.reducedMotion;
  const expected = {
    ...readTs("duration", duration, "ms"),
    ...readTs("scale", scale),
    ...readTs("distance", distance, "px"),
    ...readTs("blur", blur, "px"),
    ...readTs("stagger", stagger, "ms"),
  };
  assert.ok(attributeStart > mediaStart, "tokens.css needs a data-reduced-motion block");
  assert.deepEqual(readTokens(css.slice(mediaStart, attributeStart)), expected);
  assert.deepEqual(readTokens(css.slice(attributeStart)), expected);
});

test("every raw value is used by a token, and only there", () => {
  for (const name of Object.keys(raw)) assert.ok(css.includes(`var(${name})`), `${name} is not used`);
  for (const folder of ["components/", "webgl/", "examples/"]) {
    const url = new URL(folder, import.meta.url);
    for (const file of readdirSync(url, { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".css") || /node_modules|\.next/.test(file)) continue;
      const text = readFileSync(new URL(file, url), "utf8");
      for (const name of Object.keys(raw)) assert.ok(!text.includes(`${name})`), `${file} uses ${name}`);
    }
  }
});

test("every token that a component uses exists", () => {
  const url = new URL("components/", import.meta.url);
  for (const file of readdirSync(url).filter((name) => name.endsWith(".css"))) {
    for (const [, name] of readFileSync(new URL(file, url), "utf8").matchAll(/var\((--motion-(?:duration|ease|scale|distance|blur|stagger)-[\w-]+)/g)) {
      assert.ok(name && name in root, `${file} uses ${name}, which does not exist`);
    }
  }
});
