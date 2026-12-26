/**
 * Checks the `shape` part of a brand file. The brand build in packages/color uses it.
 *
 *   "shape": { "radius-button": "full", "radius-field": 8 }
 */
import { declare, source } from "./build.mjs";

const { tokens } = source;
/** Larger parts have larger corners. Buttons are not here, because a brand may want pills. */
export const ORDER = ["radius-detail", "radius-field", "radius-container", "radius-dialog", "radius-workspace"];

/** { css, errors } */
export function checkShape(changes = {}) {
  const errors = [];
  for (const [name, value] of Object.entries(changes)) {
    if (!Object.hasOwn(tokens, name)) {
      errors.push(/^rd-/.test(name) ? `${name} is locked. It is the same for every brand.` : `${name} does not exist`);
    } else if (!tokens[name].brand) {
      errors.push(`${name} is locked. It is the same for every brand.`);
    } else if (!tokens[name].brand.includes(value)) {
      errors.push(`${name}: use one of these steps: ${tokens[name].brand.join(", ")}`);
    }
  }
  if (!errors.length) {
    const value = (name) => changes[name] ?? tokens[name].value;
    ORDER.slice(1).forEach((name, i) => {
      if (value(name) < value(ORDER[i])) errors.push(`${name} (${value(name)}) cannot be smaller than ${ORDER[i]} (${value(ORDER[i])}). Change both.`);
    });
  }
  const lines = errors.length ? [] : Object.entries(changes).map(([name, value]) => `  ${declare(name, value)}`);
  return { css: lines.length ? `:root {\n${lines.join("\n")}\n}\n` : "", errors };
}
