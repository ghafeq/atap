/**
 * Writes tokens.css, styles.css, icons.svg and tokens.md from tokens.json, icons.json and lucide.json.
 * It also puts the drawings into the sample page, because a page opened from disk cannot load icons.svg.
 * Change the .json files, then run `npm run build`. Never edit the output by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inputCss, source as sizing } from "../sizing/build.mjs";

const at = (name) => new URL(name, import.meta.url);
const read = (name) => readFileSync(at(name), "utf8");
export const source = JSON.parse(read("tokens.json"));
export const groups = JSON.parse(read("icons.json"));
export const lucide = JSON.parse(read("lucide.json"));
const { grid, stroke, tokens } = source;

const icons = Object.entries(tokens).filter(([, token]) => token.stroke);
/** Every icon of ours, by name. */
export const all = Object.assign({}, ...Object.values(groups));

/**
 * Lucide draws on a 24 by 24 grid, and the browser scales the line together with the icon.
 * This is the number on that grid that gives a line of `weight` pixels at `size`.
 */
export const onGrid = (weight, size) => Number(((weight * grid) / size).toFixed(3));

/** CSS for the three line tokens. A value that is the same with a mouse is written once. */
export const strokeLines = (weight, input) =>
  icons.filter(([, t]) => input === "touch" || t.mouse !== t.touch)
    .map(([, t]) => `--${t.stroke}: ${onGrid(weight, t[input])};`);

const sizeLines = (input) =>
  Object.entries(tokens).filter(([, t]) => input === "touch" || t.mouse !== t.touch).map(([name, t]) => {
    if (!sizing.scale.includes(t[input])) throw new Error(`${name}: ${t[input]} is not in the scale of Sizing`);
    return `--${name}: var(--sz-${t[input]});`;
  });

const css = `/*
 * Icon tokens. Written by build.mjs from tokens.json. Do not edit.
 * Load packages/sizing/tokens.css first. The sizes come from its raw scale.
 * Rules: .claude/skills/iconography-design/references/rules.md
 *
 * The line tokens are numbers on Lucide's grid of ${grid}, not pixels. Each one gives a line of ${stroke.value}px.
 */
${inputCss((input) => [...sizeLines(input), ...strokeLines(stroke.value, input)])}`;

const sizeClass = (size, indent = "  ") => [
  `--icon-size: var(--size-icon-${size});`,
  `stroke-width: var(--icon-stroke-${size});`,
].map((line) => `${indent}${line}`).join("\n");

const styles = `/*
 * Icon classes. Written by build.mjs. Do not edit.
 * Loads the tokens too. Load packages/sizing/tokens.css before it.
 */
@import "./tokens.css";

/* The icon takes the colour of the text around it. */
.icon {
${sizeClass("medium")}

  flex: none;
  box-sizing: content-box;
  width: var(--icon-size);
  height: var(--icon-size);
  /* Together with its margins, the icon is exactly one line of text high. So it sits in the middle of the first line. */
  margin-block: calc((1lh - var(--icon-size)) / 2);
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon-small {
${sizeClass("small")}
}

.icon-large {
${sizeClass("large")}
}

/* Only for the icons that may be filled, and only while they are on. */
.icon-filled {
  fill: currentColor;
}

/* Only for the icons that point to the side. */
.icon-mirror:dir(rtl) {
  scale: -1 1;
}
`;

const sprite = `<svg xmlns="http://www.w3.org/2000/svg">
<!-- Written by build.mjs. Do not edit. Drawings from Lucide ${lucide.version}: see LICENSE-lucide.txt -->
${Object.entries(all).map(([name, { lucide: drawing }]) => {
  if (!lucide.icons[drawing]) throw new Error(`${name}: no drawing for ${drawing}. Run npm run fetch.`);
  return `<symbol id="icon-${name}" viewBox="0 0 ${grid} ${grid}">${lucide.icons[drawing]}</symbol>`;
}).join("\n")}
</svg>
`;

const md = [
  "# Icon tokens and icons", "",
  "Written by `build.mjs` from [tokens.json](tokens.json) and [icons.json](icons.json). Do not edit.", "",
  "## Sizes", "",
  "In pixels. In code they are `rem`, so they follow the person's browser settings. The raw values are the `sz-` scale of [Sizing](../sizing/tokens.md).", "",
  "| Token | Used for | Touch | Mouse |", "| --- | --- | --- | --- |",
  ...Object.entries(tokens).map(([name, t]) => `| \`${name}\` | ${t.use} | ${t.touch} | ${t.mouse} |`), "",
  "## Lines", "",
  `Every line is ${stroke.value}px thick. The tokens are numbers on Lucide's grid of ${grid}, because the line grows and shrinks with the icon.`, "",
  "| Token | Touch | Mouse |", "| --- | --- | --- |",
  ...icons.map(([, t]) => `| \`${t.stroke}\` | ${onGrid(stroke.value, t.touch)} | ${onGrid(stroke.value, t.mouse)} |`), "",
  `**Raw values:** ${source.weights.map((w) => `\`iw-${w * 100}\` (${w}px)`).join(", ")}. They are only in \`tokens.json\`, not in the CSS. A brand picks one of them, and the build works out all three tokens.`, "",
  `## Icons (${Object.keys(all).length})`, "",
  `Drawings from Lucide ${lucide.version}. Components use our name.`, "",
  ...Object.entries(groups).flatMap(([group, list]) => [
    `### ${group}`, "",
    "| Name | Used for | Lucide | Flips in right-to-left | May be filled |", "| --- | --- | --- | --- | --- |",
    ...Object.entries(list).map(([name, i]) => `| \`${name}\` | ${i.use} | \`${i.lucide}\` | ${i.mirror ? "Yes" : ""} | ${i.fill ? "Yes" : ""} |`), "",
  ]),
].join("\n");

export const output = { "tokens.css": css, "styles.css": styles, "icons.svg": sprite, "tokens.md": md };

/** The sample page, with the drawings and the list of icons between its markers. */
export function sample(page) {
  const fill = (text, name, value) => {
    const pattern = new RegExp(`(<!-- ${name} -->)[^]*?(<!-- /${name} -->)`);
    if (!pattern.test(text)) throw new Error(`The sample page has no place for ${name}`);
    return text.replace(pattern, (_, start, end) => `${start}\n${value}\n${end}`);
  };
  const list = Object.entries(groups).map(([group, set]) => `<h3 class="font-heading-small">${group}</h3>
<ul class="set">
${Object.entries(set).map(([name, i]) => `<li><svg class="icon icon-large${i.mirror ? " icon-mirror" : ""}" aria-hidden="true"><use href="#icon-${name}"/></svg><span>${name}</span></li>`).join("\n")}
</ul>`).join("\n");
  return fill(fill(page, "drawings", sprite.replace("<svg ", `<svg style="display: none" `)), "list", list);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, text] of Object.entries(output)) writeFileSync(at(name), text);
  writeFileSync(at("examples/index.html"), sample(read("examples/index.html")));
  console.log(`${Object.keys(tokens).length + icons.length} icon tokens, ${Object.keys(all).length} icons`);
}
