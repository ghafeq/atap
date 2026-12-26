/**
 * Checks the `spacing` part of a brand file. The brand build in packages/color uses it.
 *
 *   "spacing": { "space-section": { "base": 48, "medium": 64, "large": 80 } }
 */
import { rootCss, SCREENS } from "../responsive/screens.mjs";
import { declare, source } from "./build.mjs";

const { scale, tokens } = source;
/** Closer than our own smallest value, sections look like the groups inside them. */
const MIN = tokens["space-section"].base;

/** { css, errors }. The brand gives every screen, or its base value would replace our larger ones. */
export function checkSpacing(changes = {}) {
  const errors = [];
  for (const [name, values] of Object.entries(changes)) {
    if (!Object.hasOwn(tokens, name)) {
      errors.push(/^sp-/.test(name) ? `${name} is locked. It is the same for every brand.` : `${name} does not exist`);
      continue;
    }
    if (!tokens[name].brand) {
      errors.push(`${name} is locked. It is the same for every brand.`);
      continue;
    }
    if (Object.keys(values ?? {}).sort().join() !== [...SCREENS].sort().join()) {
      errors.push(`${name}: give a value for ${SCREENS.join(", ")}, and nothing else`);
      continue;
    }
    const steps = SCREENS.map((screen) => values[screen]);
    if (!steps.every((step) => scale.includes(step) && step >= MIN)) {
      errors.push(`${name}: use these steps from the scale: ${scale.filter((s) => s >= MIN).join(", ")}`);
    } else if (steps.some((step, i) => step < steps[i - 1])) {
      errors.push(`${name}: a larger screen cannot have less space`);
    }
  }
  const names = Object.keys(changes);
  const css = errors.length || !names.length ? "" : rootCss((screen) => names.map((name) => declare(name, changes[name][screen])));
  return { css, errors };
}
