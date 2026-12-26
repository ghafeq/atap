/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { on, rem, rootCss, SCREENS, screens } from "../responsive/screens.mjs";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { scale, tokens } = source;

export function declare(name, step) {
  if (!scale.includes(step)) throw new Error(`${name}: ${step} is not in the scale`);
  return `--${name}: var(--sp-${step});`;
}

const css = `/*
 * Spacing tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: .claude/skills/spacing-design/references/rules.md
 */
:root {
  /* Raw values. Components do not use these. The numbers in names are pixels. */
${scale.map((step) => `  --sp-${step}: ${rem(step)};`).join("\n")}
}

/* What components use. */
${rootCss((screen) =>
  Object.entries(tokens).flatMap(([name, token]) => (token[screen] === undefined ? [] : [declare(name, token[screen])])))}`;

const GROUPS = {
  inset: ["Inside a part (padding)", "The same on every screen."],
  gap: ["Between parts (gap)", "The same on every screen."],
  page: ["Page", `Medium starts at ${screens.medium.from} and large at ${screens.large.from}.`],
};
const table = (group) => [
  "| Token | Used for | Base | Medium | Large | Brand can change |",
  "| --- | --- | --- | --- | --- | --- |",
  ...Object.entries(tokens).filter(([, t]) => t.group === group).map(([name, t]) =>
    `| \`${name}\` | ${t.use} | ${SCREENS.map((s) => on(s, t)).join(" | ")} | ${t.brand ? "Yes" : ""} |`),
];
const md = [
  "# Spacing tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "Values are in pixels. In code they are `rem`, so they follow the person's browser settings.", "",
  ...Object.entries(GROUPS).flatMap(([group, [title, note]]) => [`## ${title}`, "", note, "", ...table(group), ""]),
  "## Raw scale", "",
  `Components do not use these: ${scale.map((step) => `\`sp-${step}\``).join(", ")}.`, "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(tokens).length} spacing tokens`);
}
