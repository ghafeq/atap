/**
 * Checks the `elevation` part of a brand file. The brand build in packages/color uses it.
 *
 *   "elevation": { "shadow-overlay": 1 }
 */
import { declare, shadowCss, source } from "./build.mjs";

const { tokens } = source;

/** { css, errors } */
export function checkElevation(changes = {}) {
  const errors = [];
  for (const [name, value] of Object.entries(changes)) {
    if (!Object.hasOwn(tokens, name)) {
      errors.push(/^(sh|gl|op|z)-/.test(name) ? `${name} is locked. It is the same for every brand.` : `${name} does not exist`);
    } else if (!tokens[name].brand) {
      errors.push(`${name} is locked. It is the same for every brand.`);
    } else if (!tokens[name].brand.includes(value)) {
      errors.push(`${name}: use one of these steps: ${tokens[name].brand.join(", ")}`);
    }
  }
  const lines = errors.length ? [] : Object.entries(changes).map(([name, value]) => declare(name, value));
  return { css: lines.length ? shadowCss(lines) : "", errors };
}
