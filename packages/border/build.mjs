/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { scale, tokens } = source;

function declare(name, value) {
  const step = Math.abs(value);
  if (!scale.includes(step)) throw new Error(`${name}: ${step} is not in the scale`);
  return `--${name}: ${value < 0 ? `calc(-1 * var(--bw-${step}))` : `var(--bw-${step})`};`;
}

const css = `/*
 * Border tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: docs/design-language/border/rules.md
 */
:root {
  /* Raw values. Components do not use these. Pixels, not rem, so a line never gets thinner with smaller text. */
${scale.map((step) => `  --bw-${step}: ${step}px;`).join("\n")}

  /* What components use. The same on every screen and for every brand. */
${Object.entries(tokens).map(([name, token]) => `  ${declare(name, token.value)}`).join("\n")}
}

/* Makes an edge of \`default\` look like \`emphasis\`, and nothing moves. Write the colour of the edge behind it, in \`box-shadow\`. */
:root {
  --edge-inside: inset 0 0 0 calc(var(--border-width-emphasis) - var(--border-width-default));
}

/* The whole ring: \`outline: var(--focus-ring)\`. On every element, so that it takes the colour of the theme it stands in. */
* {
  --focus-ring: var(--focus-ring-width) solid var(--color-focus);
}
`;

const md = [
  "# Border tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "Values are in pixels, also in code. A line then never gets thinner when people choose smaller text. No brand can change them.", "",
  "| Token | Used for | Value |",
  "| --- | --- | --- |",
  ...Object.entries(tokens).map(([name, t]) => `| \`${name}\` | ${t.use} | ${String(t.value).replace("-", "−")} |`), "",
  "`focus-ring` is the whole ring: its width and its colour. Use it as `outline: var(--focus-ring)`, with `focus-ring-gap` or `focus-ring-inside` as the `outline-offset`.", "",
  "`edge-inside` makes an edge of `border-width-default` look like `border-width-emphasis`, and nothing moves: the second pixel lies inside. Use it with the colour of the edge, as in `box-shadow: var(--edge-inside) var(--color-border-danger)`.", "",
  "The colours are in [Colour](../color/tokens.md): `color-border-…` and `color-focus`.", "",
  "## Raw scale", "",
  `Components do not use these: ${scale.map((step) => `\`bw-${step}\``).join(", ")}.`, "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(tokens).length} border tokens`);
}
