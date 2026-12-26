/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MOUSE, rem, screens } from "../responsive/screens.mjs";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { scale, tokens } = source;

/** The accessibility minimums, in px. Accessibility owns them. */
const minimums = readFileSync(at("../accessibility/tokens.css"), "utf8");
export const target = (name) => Number(minimums.match(new RegExp(`--size-target-${name}: (\\d+)px;`))[1]);

export const INPUTS = ["touch", "mouse"];

/** The floor in px. Without it, a smaller text size in the browser would shrink a control below the minimum. */
function floor(name, input) {
  if (tokens[name].group !== "control") return 0;
  return input === "touch" && /-(medium|large)$/.test(name) ? target("default") : target("minimum");
}

export function declare(name, input, step) {
  if (!scale.includes(step)) throw new Error(`${name}: ${step} is not in the scale`);
  const least = floor(name, input);
  return `--${name}: ${least ? `max(var(--sz-${step}), ${least}px)` : `var(--sz-${step})`};`;
}

/** CSS for `:root`. `linesFor(input)` gives the declarations for "touch" and for "mouse". */
export function inputCss(linesFor) {
  const block = (lines, indent) => `${indent}:root {\n${lines.map((l) => `${indent}  ${l}`).join("\n")}\n${indent}}\n`;
  return `${block(linesFor("touch"), "")}
/* Only on a large screen with a mouse or trackpad. The same moment as the text in Typography. */
@media ${MOUSE} {
${block(linesFor("mouse"), "  ")}}
`;
}

const css = `/*
 * Sizing tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: .claude/skills/sizing-design/references/rules.md
 */
:root {
  /* Raw values. Components do not use these. The numbers in names are pixels. */
${scale.map((step) => `  --sz-${step}: ${rem(step)};`).join("\n")}
}

/* What components use. Heights are minimums: use them with min-height, never with height. */
${inputCss((input) =>
  Object.entries(tokens).flatMap(([name, token]) => {
    if (token.value) return input === "touch" ? [`--${name}: ${token.value};`] : [];
    return token[input] === undefined ? [] : [declare(name, input, token[input])];
  }))}`;

const GROUPS = {
  control: "Controls",
  part: "Small parts",
  width: "Widths",
  height: "Heights",
};
const table = (group) => [
  "| Token | Used for | Touch | Mouse | Brand can change |",
  "| --- | --- | --- | --- | --- |",
  ...Object.entries(tokens).filter(([, t]) => t.group === group).map(([name, t]) =>
    `| \`${name}\` | ${t.use} | ${t.value ? `\`${t.value}\`` : t.touch} | ${t.value ? `\`${t.value}\`` : t.mouse ?? t.touch} | ${t.brand ? `Up to ${t.brand}` : ""} |`),
];
const md = [
  "# Sizing tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "Values are in pixels. In code they are `rem`, so they follow the person's browser settings.", "",
  `**Mouse** means a screen from ${screens.large.from} wide, with a mouse or trackpad. **Touch** is everything else, also a narrow window on a computer.`, "",
  ...Object.entries(GROUPS).flatMap(([group, title]) => [`## ${title}`, "", ...table(group), ""]),
  "Controls also have a floor in pixels, from [Accessibility](../accessibility/tokens.css): "
    + `${target("default")} for medium and large on touch, ${target("minimum")} for the rest.`, "",
  "## Raw scale", "",
  `Components do not use these: ${scale.map((step) => `\`sz-${step}\``).join(", ")}.`, "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(tokens).length} sizing tokens`);
}
