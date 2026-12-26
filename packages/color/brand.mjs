/**
 * Checks a brand and writes its CSS.
 *
 *   npm run build:brand -- path/to/brand.json
 *
 * writes path/to/brand.css, or stops and says what is wrong.
 * Load that file after tokens.css. Rules: .claude/skills/theming-design/references/rules.md
 *
 * A brand file has:
 * - name
 * - palette: its own colours as hex, if it has any. { Family: { Default or Hover: { Step: "#rrggbb" } } }
 * - tokens: only what differs from ours. { "color-…": { light, dark } }, as paths into a palette
 * - typography: only what differs from ours. { "ff-…", "fw-bold", "ls-heading" }. See packages/typography/brand.mjs
 * - spacing: { "space-section" }. See packages/spacing/brand.mjs
 * - sizing: { "size-control-medium", "size-control-large" }. See packages/sizing/brand.mjs
 * - shape: { "radius-button", "radius-field" and others }. See packages/shape/brand.mjs
 * - elevation: { "shadow-overlay" }. See packages/elevation/brand.mjs
 * - icon: { "icon-stroke" }. See packages/icon/brand.mjs
 * - layout: { "layout-page-max", "layout-reading-max" }. See packages/layout/brand.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { declare, lookUp, palette, themeCss, tokens, variable } from "./build.mjs";
import { oklab, weakPairs } from "./contrast.mjs";
import { checkElevation } from "../elevation/brand.mjs";
import { checkIcon } from "../icon/brand.mjs";
import { checkLayout } from "../layout/brand.mjs";
import { checkShape } from "../shape/brand.mjs";
import { checkSizing } from "../sizing/brand.mjs";
import { checkSpacing } from "../spacing/brand.mjs";
import { checkTypography } from "../typography/brand.mjs";

const THEMES = ["light", "dark"];

/** Colours that already have a meaning, so a primary button should not look like them. */
const MEANINGS = { "color-action-danger": "Delete", "color-ai-solid": "AI" };
/** Ours: closer than this, in OKLab, two buttons look alike. */
const LOOKS_ALIKE = 0.1;

/** A brand changes all of these or none. Otherwise part of a gradient keeps our colour. */
const BRAND_GRADIENTS = Object.keys(tokens).filter((name) => name.startsWith("color-gradient-brand-"));

const lab = (hex) => oklab([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const distance = (a, b) => Math.hypot(...lab(a).map((c, i) => c - lab(b)[i]));

/** { css, errors, warnings }. There is no css when there are errors. */
export function buildBrand(brand) {
  const errors = [];
  const warnings = [];

  if (typeof brand.name !== "string" || !/^[\p{L}\p{N}][\p{L}\p{N} .&'-]*$/u.test(brand.name)) {
    errors.push("The brand needs a name: letters, numbers, spaces and . & ' -");
  }
  for (const key of Object.keys(brand)) {
    if (!["name", "palette", "tokens", "typography", "spacing", "sizing", "shape", "elevation", "icon", "layout"].includes(key)) errors.push(`"${key}" is not part of a brand file`);
  }

  const own = {};
  const ownPaths = [];
  for (const [family, states] of Object.entries(brand.palette ?? {})) {
    if (family in palette) {
      errors.push(`${family} is already in our palette. Give your colours another name.`);
      continue;
    }
    own[family] = {};
    for (const [state, steps] of Object.entries(states)) {
      own[family][state] = {};
      for (const [step, hex] of Object.entries(steps)) {
        const path = `${family}/${state}/${step}`;
        if (!/^[A-Z][A-Za-z ]*\/(Default|Hover)\/\d+$/.test(path)) {
          errors.push(`${path}: use Family/Default/Step or Family/Hover/Step`);
        } else if (!/^#[0-9a-f]{6}$/i.test(hex)) {
          errors.push(`${path}: use a hex colour with six digits`);
        } else {
          own[family][state][step] = { hex };
          ownPaths.push(path);
        }
      }
    }
  }
  const allColours = { ...palette, ...own };

  const typography = checkTypography(brand.typography);
  errors.push(...typography.errors);
  warnings.push(...typography.warnings);
  const spacing = checkSpacing(brand.spacing);
  const sizing = checkSizing(brand.sizing);
  const shape = checkShape(brand.shape);
  const elevation = checkElevation(brand.elevation);
  const icon = checkIcon(brand.icon);
  const layout = checkLayout(brand.layout, { newBodyFont: "ff-body" in (brand.typography ?? {}) });
  errors.push(...spacing.errors, ...sizing.errors, ...shape.errors, ...elevation.errors, ...icon.errors, ...layout.errors);

  const changes = Object.entries(brand.tokens ?? {});
  const others = [brand.typography, brand.spacing, brand.sizing, brand.shape, brand.elevation, brand.icon, brand.layout];
  if (changes.length === 0 && others.every((part) => Object.keys(part ?? {}).length === 0)) errors.push("The brand changes no tokens");
  for (const [name, value] of changes) {
    if (!Object.hasOwn(tokens, name)) errors.push(`${name} does not exist`);
    else if (!tokens[name].brand) errors.push(`${name} is locked. It is the same for every brand.`);
    for (const key of Object.keys(value)) {
      if (!THEMES.includes(key)) errors.push(`${name}: "${key}" is not a theme. Use light and dark.`);
    }
    for (const theme of THEMES) {
      if (!value[theme]) {
        errors.push(`${name} has no ${theme} colour`);
        continue;
      }
      try {
        lookUp(value[theme], allColours);
      } catch {
        errors.push(`${name}, ${theme}: ${value[theme]} is not in our palette or the brand's`);
        continue;
      }
      if (/^color-(text|link|inverse-link|control-mark)/.test(name) && value[theme].includes("/Alpha/")) {
        errors.push(`${name}, ${theme}: text must not be see-through`);
      }
    }
  }
  const missing = BRAND_GRADIENTS.filter((name) => !Object.hasOwn(brand.tokens ?? {}, name));
  if (missing.length === BRAND_GRADIENTS.length) {
    if (Object.hasOwn(brand.tokens ?? {}, "color-brand-solid")) {
      warnings.push("The brand area has its own colour, but the brand gradients keep ours. Set all the color-gradient-brand tokens if a screen uses them.");
    }
  } else if (missing.length) {
    errors.push(`Change all the brand gradient tokens together. Missing: ${missing.join(", ")}`);
  }
  if (errors.length) return { errors, warnings };

  const merged = { ...tokens, ...brand.tokens };
  for (const theme of THEMES) {
    errors.push(...weakPairs(merged, allColours, theme));
    const hex = (name) => lookUp(merged[name][theme], allColours).hex;
    for (const [name, meaning] of Object.entries(MEANINGS)) {
      if (distance(hex("color-action-primary"), hex(name)) < LOOKS_ALIKE) {
        warnings.push(`In ${theme}, the primary button looks like ${meaning}. A person should decide if that is fine.`);
      }
    }
  }
  if (errors.length) return { errors, warnings };

  const ownCss = ownPaths.length
    ? `:root {\n${ownPaths.map((path) => `  ${variable(path)}: ${lookUp(path, own).hex};`).join("\n")}\n}\n\n`
    : "";
  const typographyCss = typography.lines.length
    ? `:root {\n${typography.lines.map((line) => `  ${line}`).join("\n")}\n}\n\n`
    : "";
  const coloursCss = changes.length
    ? themeCss((theme) => changes.map(([name, value]) => declare(name, value[theme])))
    : "";
  const sizesCss = [spacing.css, sizing.css, shape.css, elevation.css, icon.css, layout.css].filter(Boolean).map((part) => `${part}\n`).join("");
  const css = `/*
 * ${brand.name}. Written by brand.mjs. Do not edit: change the .json and build again.
 * Load it after tokens.css.
 */
${ownCss}${typographyCss}${sizesCss}${coloursCss}`;
  return { css, errors, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file] = process.argv.slice(2);
  if (!file?.endsWith(".json")) {
    console.error("Say which brand to build: npm run build:brand -- path/to/brand.json");
    process.exit(1);
  }
  const { css, errors, warnings } = buildBrand(JSON.parse(readFileSync(resolve(file), "utf8")));
  for (const warning of warnings) console.warn(`Check: ${warning}`);
  if (errors.length) {
    console.error(`Not built. ${errors.length} to fix:\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  writeFileSync(resolve(file.replace(/\.json$/, ".css")), css);
  console.log(`Built ${file.replace(/\.json$/, ".css")}`);
}
