/**
 * Checks the `layout` part of a brand file. The brand build in packages/color uses it.
 *
 *   "layout": { "layout-page-max": "90rem", "layout-reading-max": "38rem" }
 *
 * The reading width may change only together with the body font, because it follows the width of the letters.
 */
import { screens } from "../responsive/screens.mjs";
import { tokens } from "./build.mjs";

/** Ours, in rem. A page narrower than the large screen breaks the 12 columns. */
const LIMITS = {
  "layout-page-max": [parseInt(screens.large.from, 10), 96],
  "layout-reading-max": [32, 40],
};

/** { css, errors } */
export function checkLayout(changes = {}, { newBodyFont = false } = {}) {
  const errors = [];
  for (const [name, value] of Object.entries(changes)) {
    if (!Object.hasOwn(tokens, name)) errors.push(`${name} does not exist`);
    else if (!tokens[name].brand) errors.push(`${name} is locked. It is the same for every brand.`);
    else if (name === "layout-reading-max" && !newBodyFont) {
      errors.push(`${name}: change it only together with ff-body. Ours fits our own font.`);
    } else {
      const [min, max] = LIMITS[name];
      const width = Number(/^(\d+)rem$/.exec(value)?.[1]);
      if (!(width >= min && width <= max)) errors.push(`${name}: use whole rem from ${min}rem to ${max}rem`);
    }
  }
  const lines = Object.entries(changes).map(([name, value]) => `  --${name}: ${value};`);
  return { css: errors.length || !lines.length ? "" : `:root {\n${lines.join("\n")}\n}\n`, errors };
}
