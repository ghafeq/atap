/**
 * Checks the `icon` part of a brand file. The brand build in packages/color uses it.
 *
 *   "icon": { "icon-stroke": 2 }
 *
 * `icon-stroke` is the thickness of the line in pixels. It sets all three line tokens.
 */
import { inputCss } from "../sizing/build.mjs";
import { source, strokeLines } from "./build.mjs";

const { stroke, tokens } = source;
const locked = new Set([...Object.keys(tokens), ...Object.values(tokens).map((t) => t.stroke)]);

/** { css, errors } */
export function checkIcon(changes = {}) {
  const errors = [];
  for (const [name, value] of Object.entries(changes)) {
    if (name === "icon-stroke") {
      if (!stroke.brand.includes(value)) errors.push(`${name}: use one of these steps: ${stroke.brand.join(", ")}`);
    } else if (/^icon-stroke-/.test(name) && locked.has(name)) {
      errors.push(`${name} is locked. Set icon-stroke, which changes all three together.`);
    } else {
      errors.push(locked.has(name) || /^iw-/.test(name) ? `${name} is locked. It is the same for every brand.` : `${name} does not exist`);
    }
  }
  const weight = changes["icon-stroke"];
  const css = errors.length || weight === undefined ? "" : inputCss((input) => strokeLines(weight, input));
  return { css, errors };
}
