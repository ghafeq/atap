/**
 * Writes the CSS and the reading lists from the two sources:
 * - palette.json: every raw colour
 * - tokens.json: every semantic token, as a path into the palette
 *
 * Change a source, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(at(name), "utf8"));

export const palette = read("palette.json");
export const groups = read("tokens.json");
export const tokens = Object.assign({}, ...Object.values(groups));

/** `Gray/Alpha/20` gives that colour. Throws if the palette does not have it. */
export function lookUp(path, from = palette) {
  const colour = path.split("/").reduce((level, key) => level?.[key], from);
  if (!colour?.hex) throw new Error(`${path} is not in the palette`);
  return colour;
}

export const variable = (path) => `--palette-${path.toLowerCase().replace(/[ /]/g, "-")}`;

const isColour = (value) => typeof value.hex === "string";
const paths = (level, prefix = []) =>
  Object.entries(level).flatMap(([key, value]) =>
    isColour(value) ? [[...prefix, key].join("/")] : paths(value, [...prefix, key]),
  );
export const palettePaths = paths(palette);

const paletteCss = `/*
 * The colour palette. Written by build.mjs from palette.json. Do not edit.
 * Components never use these. They use the --color- tokens in tokens.css.
 */
:root {
${palettePaths.map((path) => `  ${variable(path)}: ${lookUp(path).oklch};`).join("\n")}
}
`;

/**
 * One block for light, one for a dark system, one for dark by choice.
 * Brand files use the same blocks, so a brand also reaches a part of the page
 * that has its own data-theme.
 */
export function themeCss(declarations) {
  const lines = (theme, indent) => declarations(theme).map((line) => indent + line).join("\n");
  return `:root,
[data-theme="light"] {
${lines("light", "  ")}
}

/* :where() keeps this as weak as :root, so a brand file loaded later still wins. */
@media (prefers-color-scheme: dark) {
  :root:where(:not([data-theme])) {
${lines("dark", "    ")}
  }
}

[data-theme="dark"] {
${lines("dark", "  ")}
}
`;
}

export const declare = (name, path) => `--${name}: var(${variable(path)});`;

const tokensCss = `/*
 * Semantic colours. Written by build.mjs from tokens.json. Do not edit.
 * Rules: docs/design-language/color/rules.md
 *
 * Light and dark follow the system. To choose one, put data-theme="light" or
 * data-theme="dark" on the page, or on any part of it.
 */
@import "./palette.css";

${themeCss((theme) => [
  `color-scheme: ${theme};`,
  ...Object.entries(tokens).map(([name, token]) => {
    lookUp(token[theme]);
    return declare(name, token[theme]);
  }),
])}`;

const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row), ""];
const code = (text) => `\`${text}\``;

const colourRows = (level) =>
  Object.entries(level).map(([key, c]) => [key, ...["hex", "oklch", "rgb", "hsl"].map((f) => code(c[f]))]);

const paletteMd = [
  "# Colour palette",
  "",
  `The IBM Carbon colours from the Gōshi Figma file, plus our see-through Alpha colours and Gray 5: ${palettePaths.length} colours. Written by \`build.mjs\` from [palette.json](palette.json). Do not edit.`,
  "",
  "These are raw colours. Components do not use them directly. They use [the semantic tokens](tokens.md).",
  "",
  "In `Default` and `Hover`, the last part of the name is the shade. In `Alpha`, it is the opacity. `Gray/Alpha` is always `Gray/Default/50`, made see-through, and `Gray 100/Alpha` is `Gray/Default/100`.",
  "",
  ...Object.entries(palette).flatMap(([family, level]) => [
    `## ${family}`,
    "",
    ...(isColour(Object.values(level)[0])
      ? table(["Name", "Hex", "OKLCH", "RGB", "HSL"], colourRows(level))
      : Object.entries(level).flatMap(([state, steps]) => [
          `### ${family}: ${state}`,
          "",
          ...table([state === "Alpha" ? "Opacity" : "Step", "Hex", "OKLCH", "RGB", "HSL"], colourRows(steps)),
        ])),
  ]),
].join("\n");

const tokensMd = [
  "# Semantic colours",
  "",
  `${Object.keys(tokens).length} tokens. Written by \`build.mjs\` from [tokens.json](tokens.json). Do not edit.`,
  "",
  "In CSS, add two dashes: `var(--color-text-primary)`.",
  "",
  ...Object.entries(groups).flatMap(([group, list]) => [
    `## ${group} (${Object.keys(list).length})`,
    "",
    ...table(
      ["Token", "Used for", "Light", "Dark", "Brand can change"],
      Object.entries(list).map(([name, t]) => [code(name), t.use, code(t.light), code(t.dark), t.brand ? "Yes" : ""]),
    ),
  ]),
].join("\n");

export const output = {
  "palette.css": paletteCss,
  "tokens.css": tokensCss,
  "palette.md": paletteMd,
  "tokens.md": tokensMd,
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${palettePaths.length} palette colours, ${Object.keys(tokens).length} tokens`);
}
