/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { shadows, layers, tokens } = source;

const isShadow = (name) => name.startsWith("shadow-");

/** `shadow-…` points to a shadow and adds the colour. `layer-…` points to a layer. */
export function declare(name, step) {
  if (isShadow(name)) {
    if (!Object.hasOwn(shadows, step)) throw new Error(`${name}: ${step} is not in the scale`);
    return `--${name}: var(--sh-${step}) var(--color-shadow);`;
  }
  if (!layers.includes(step)) throw new Error(`${name}: ${step} is not in the scale`);
  return `--${name}: var(--z-${step});`;
}

/**
 * A shadow holds a colour, and a variable takes its colour where it is set.
 * So it is set again on every part with its own theme. Otherwise a dark part
 * of a light page would get the light shadow.
 */
export const shadowCss = (lines) => `:root,
[data-theme="light"],
[data-theme="dark"] {
${lines.map((line) => `  ${line}`).join("\n")}
}
`;

const list = Object.entries(tokens);
const lines = (shadow) => list.filter(([name]) => isShadow(name) === shadow).map(([name, t]) => declare(name, t.value));

const css = `/*
 * Elevation tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: .claude/skills/elevation-design/references/rules.md
 * Needs packages/color/tokens.css, for the colour of the shadow.
 */
:root {
  /* Raw values. Components do not use these. */
${Object.entries(shadows).map(([step, { down, blur }]) => `  --sh-${step}: 0 ${down}px ${blur}px;`).join("\n")}
${layers.map((step) => `  --z-${step}: ${step};`).join("\n")}

  /* What components use: layers inside the page. */
${lines(false).map((line) => `  ${line}`).join("\n")}
}

/* What components use: the shadow. */
${shadowCss(lines(true))}`;

const show = (name, step) => `\`${isShadow(name) ? "sh" : "z"}-${step}\``;
const md = [
  "# Elevation tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "The colour of the shadow is `color-shadow`, in [Colour](../color/tokens.md).", "",
  "| Token | Used for | Value | A brand can pick |",
  "| --- | --- | --- | --- |",
  ...list.map(([name, t]) => `| \`${name}\` | ${t.use} | ${show(name, t.value)} | ${t.brand?.map((step) => show(name, step)).join(", ") ?? ""} |`), "",
  "## Raw scales", "",
  "Components do not use these.", "",
  "| Shadow | Down | Blur |",
  "| --- | --- | --- |",
  ...Object.entries(shadows).map(([step, { down, blur }]) => `| \`sh-${step}\` | ${down}px | ${blur}px |`), "",
  `Layers: ${layers.map((step) => `\`z-${step}\``).join(", ")}. The number is the \`z-index\`.`, "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${list.length} elevation tokens`);
}
