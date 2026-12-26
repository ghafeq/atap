/**
 * Writes tokens.css, styles.css and tokens.md from tokens.json.
 * Change tokens.json, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { from, MOUSE, on, rem, SCREENS, screens } from "../responsive/screens.mjs";

const at = (name) => new URL(name, import.meta.url);
export const source = JSON.parse(readFileSync(at("tokens.json"), "utf8"));
const { families, sizes, weights, spacing, styles } = source;

/** What each kind of text style is made of. */
export const KINDS = {
  heading: { weight: "fw-bold", spacing: "ls-heading", family: "ff-heading" },
  body: { weight: "fw-regular", spacing: "ls-normal", family: "ff-body" },
  value: { weight: "fw-bold", spacing: "ls-normal", family: "ff-body", extra: "font-variant-numeric: tabular-nums;" },
  code: { weight: "fw-regular", spacing: "ls-normal", family: "ff-code", extra: "font-variant-ligatures: none;" },
};
export function lineFor(size) {
  const pair = sizes.find((step) => step.size === size);
  if (!pair) throw new Error(`${size} is not in the scale`);
  return pair.line;
}

const shorthand = ({ kind }, size) =>
  `var(--${KINDS[kind].weight}) var(--fs-${size}) / var(--lh-${lineFor(size)}) var(--${KINDS[kind].family})`;

/** Only what changes on this screen. The base has everything. */
function styleLines(screen) {
  return Object.entries(styles).flatMap(([name, style]) => [
    ...(style[screen] ? [`--${name}: ${shorthand(style, style[screen])};`] : []),
    ...(style.paragraph?.[screen] ? [`--${name}-paragraph: ${rem(style.paragraph[screen])};`] : []),
  ]);
}
const indent = (lines, spaces) => lines.map((line) => " ".repeat(spaces) + line).join("\n");
const values = (group) => Object.entries(group).map(([name, { value }]) => `--${name}: ${value};`);

const tokensCss = `/*
 * Typography tokens. Written by build.mjs from tokens.json. Do not edit.
 * Rules: .claude/skills/typography-design/references/rules.md
 */
:root {
  /* Raw values. Components do not use --fs-, --lh- or --ls-. The numbers in names are pixels. */
${indent([
  ...values(families),
  ...sizes.flatMap(({ size, line }) => [`--fs-${size}: ${rem(size)};`, `--lh-${line}: ${rem(line)};`]),
  ...values(weights),
  ...values(spacing),
], 2)}

  /* Text styles */
${indent(styleLines("base"), 2)}
}

@media ${from("medium")} {
  :root {
${indent(styleLines("medium"), 4)}
  }
}

/* Only with a mouse or trackpad. A device used mainly by touch keeps the larger text. */
@media ${MOUSE} {
  :root {
${indent(styleLines("large"), 4)}
  }
}
`;

const stylesCss = `/*
 * One class for each text style. Written by build.mjs from tokens.json. Do not edit.
 * Use these and not only the token, because the CSS \`font\` property cannot hold
 * letter spacing, equal-width digits or ligatures.
 */
@import "./fonts.css";
@import "./tokens.css";

${Object.entries(styles)
  .map(([name, { kind }]) => {
    const { spacing: letters, extra } = KINDS[kind];
    return `.${name} {\n${indent([`font: var(--${name});`, `letter-spacing: var(--${letters});`, ...(extra ? [extra] : [])], 2)}\n}`;
  })
  .join("\n\n")}

/* iPhones zoom in on smaller text when someone starts to type. */
@media (pointer: coarse) {
  :is(.font-code, .font-code-small):is(input, textarea, [contenteditable="true"]) {
    font-size: var(--fs-16);
    line-height: var(--lh-24);
  }
}

/* Additions. Put one next to a text style. They come last, so they win. */

/* Only with body styles. */
.fw-medium {
  font-weight: var(--fw-medium);
}

.fw-bold {
  font-weight: var(--fw-bold);
}

/* Digits of equal width, so columns line up and changing numbers do not jump. */
.font-numeric {
  font-variant-numeric: tabular-nums;
}

.font-link {
  text-decoration-line: underline;
}

/* An old value. Also say it in words, because a screen reader may not read the line. */
.font-previous {
  text-decoration-line: line-through;
}

/* Code inside a sentence. Mono looks larger, so it is a little smaller than the text around it. */
.font-code-inline {
  font-family: var(--ff-code);
  font-size: 0.875em;
  font-variant-ligatures: none;
}
`;

const code = (text) => `\`${text}\``;
const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row), ""];
const yes = (item) => (item.brand ? "Yes" : "");
const group = (items) =>
  table(["Token", "Value", "Used for", "Brand can change"],
    Object.entries(items).map(([name, t]) => [code(name), code(t.value), t.use, yes(t)]));

const tokensMd = [
  "# Typography tokens",
  "",
  "Written by `build.mjs` from [tokens.json](tokens.json). Do not edit.",
  "",
  `## Text styles (${Object.keys(styles).length})`,
  "",
  "Size / line height in pixels. In code they are `rem`, so they follow the person's browser settings.",
  "",
  ...table(["Style", "Used for", "Base", "Medium", "Large", "Weight", "Letter spacing", "Family", "Paragraph spacing"],
    Object.entries(styles).map(([name, style]) => {
      const kind = KINDS[style.kind];
      const gaps = style.paragraph && [...new Set(SCREENS.map((s) => on(s, style.paragraph)))];
      return [
        code(name), style.use,
        ...SCREENS.map((s) => `${on(s, style)} / ${lineFor(on(s, style))}`),
        code(kind.weight), code(kind.spacing), code(kind.family),
        gaps ? gaps.join(", large ") : "",
      ];
    })),
  `Medium starts at ${screens.medium.from} and large at ${screens.large.from}. The widths come from \`packages/responsive\`. A device used mainly by touch keeps the medium values at any width.`,
  "",
  "Paragraph spacing has its own token: the style name plus `-paragraph`, such as `--font-body-paragraph`.",
  "",
  "## Size and line height",
  "",
  "Always used as a pair.",
  "",
  ...table(["Size", "Value", "Line height", "Value"],
    sizes.map(({ size, line }) => [code(`fs-${size}`), rem(size), code(`lh-${line}`), rem(line)])),
  "## Font families", "", ...group(families),
  "## Weights", "", ...group(weights),
  "## Letter spacing", "", ...group(spacing),
].join("\n");

export const output = { "tokens.css": tokensCss, "styles.css": stylesCss, "tokens.md": tokensMd };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  console.log(`${Object.keys(styles).length} text styles`);
}
