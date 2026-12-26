/**
 * Writes tokens.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { rem } from "../responsive/screens.mjs";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { scale, tokens } = source;

/** Larger than half of any part, so the browser draws a circle or a pill. */
const FULL = "9999px";

export function declare(name, step) {
  if (!scale.includes(step)) throw new Error(`${name}: ${step} is not in the scale`);
  return `--${name}: var(--rd-${step});`;
}

const css = `/*
 * Radius tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: .claude/skills/shape-design/references/rules.md
 */
:root {
  /* Raw values. Components do not use these. The numbers in names are pixels. */
${scale.map((step) => `  --rd-${step}: ${step === "full" ? FULL : step === 0 ? "0px" : rem(step)};`).join("\n")}

  /* What components use. The same on every screen. */
${Object.entries(tokens).map(([name, token]) => `  ${declare(name, token.value)}`).join("\n")}
}
`;

const show = (step) => (step === "full" ? "Full" : step);
const md = [
  "# Radius tokens", "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.", "",
  "Values are in pixels. In code they are `rem`, so they follow the person's browser settings. **Full** makes a circle or a pill.", "",
  "| Token | Used for | Value | A brand can pick |",
  "| --- | --- | --- | --- |",
  ...Object.entries(tokens).map(([name, t]) => `| \`${name}\` | ${t.use} | ${show(t.value)} | ${t.brand?.map(show).join(", ") ?? ""} |`), "",
  "## Raw scale", "",
  `Components do not use these: ${scale.map((step) => `\`rd-${step}\``).join(", ")}.`, "",
].join("\n");

export const output = { "tokens.css": css, "tokens.md": md };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(tokens).length} radius tokens`);
}
