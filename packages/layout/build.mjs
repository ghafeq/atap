/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { on, rootCss, SCREENS, screens } from "../responsive/screens.mjs";

const at = (name) => new URL(name, import.meta.url);
export const tokens = JSON.parse(readFileSync(at("tokens.json"), "utf8"));

const css = `/*
 * Grid and layout tokens. Written by build.mjs from tokens.json. Do not edit.
 * Page margins and column gaps are in packages/spacing.
 * Rules: .claude/skills/layout-design/references/rules.md
 */
${rootCss((screen) =>
  Object.entries(tokens).flatMap(([name, token]) => (token[screen] === undefined ? [] : [`--${name}: ${token[screen]};`])))}`;

const md = [
  "# Grid and layout tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "| Token | Used for | Base | Medium | Large | Brand can change |",
  "| --- | --- | --- | --- | --- | --- |",
  ...Object.entries(tokens).map(([name, t]) =>
    `| \`${name}\` | ${t.use} | ${SCREENS.map((s) => on(s, t)).join(" | ")} | ${t.brand ? "Yes" : ""} |`),
  "",
  `Medium starts at ${screens.medium.from} and large at ${screens.large.from}.`, "",
  "Page margins and column gaps are [spacing tokens](../spacing/tokens.md).", "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(tokens).length} layout tokens`);
}
