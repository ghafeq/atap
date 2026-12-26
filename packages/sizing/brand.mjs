/**
 * Checks the `sizing` part of a brand file. The brand build in packages/color uses it.
 *
 *   "sizing": { "size-control-medium": { "touch": 48, "mouse": 40 } }
 */
import { declare, INPUTS, inputCss, source } from "./build.mjs";

const { scale, tokens } = source;

/**
 * { css, errors }. A brand may raise a control, but never lower it.
 * `brand` in tokens.json is the tallest step. Medium stops below large, so large can stay larger.
 */
export function checkSizing(changes = {}) {
  const errors = [];
  for (const [name, values] of Object.entries(changes)) {
    if (!Object.hasOwn(tokens, name)) {
      errors.push(/^(sz|size-target)-/.test(name) ? `${name} is locked. It is the same for every brand.` : `${name} does not exist`);
    } else if (!tokens[name].brand) {
      errors.push(`${name} is locked. It is the same for every brand.`);
    } else if (Object.keys(values ?? {}).sort().join() !== [...INPUTS].sort().join()) {
      errors.push(`${name}: give a value for ${INPUTS.join(" and ")}, and nothing else`);
    } else {
      for (const input of INPUTS) {
        const allowed = scale.filter((step) => step >= tokens[name][input] && step <= tokens[name].brand);
        if (!allowed.includes(values[input])) errors.push(`${name}, ${input}: use one of these steps: ${allowed.join(", ")}`);
      }
      if (values.mouse > values.touch) errors.push(`${name}: a control cannot be larger with a mouse than on touch`);
    }
  }
  if (!errors.length) {
    const value = (size, input) => (changes[`size-control-${size}`] ?? tokens[`size-control-${size}`])[input];
    for (const input of INPUTS) {
      if (value("large", input) <= value("medium", input)) errors.push(`On ${input}, size-control-large must be larger than size-control-medium. Raise it too.`);
    }
  }
  const names = Object.keys(changes);
  const css = errors.length || !names.length ? "" : inputCss((input) => names.map((name) => declare(name, input, changes[name][input])));
  return { css, errors };
}
