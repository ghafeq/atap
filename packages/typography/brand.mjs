/**
 * Checks the `typography` part of a brand file. The brand build in packages/color uses it.
 *
 *   "typography": { "ff-heading": "\"Lora\", serif", "fw-bold": 700, "ls-heading": "-0.01em" }
 */
import { source } from "./build.mjs";

const tokens = { ...source.families, ...source.weights, ...source.spacing };
const GENERIC = /(^|, )(system-ui|sans-serif|serif|ui-monospace|monospace)$/;

/** { lines, errors, warnings }. `lines` are CSS declarations for :root. */
export function checkTypography(changes = {}) {
  const errors = [];
  const warnings = [];
  const lines = [];
  for (const [name, value] of Object.entries(changes)) {
    if (/^(fs|lh|font)-/.test(name) || (Object.hasOwn(tokens, name) && !tokens[name].brand)) {
      errors.push(`${name} is locked. It is the same for every brand.`);
    } else if (!Object.hasOwn(tokens, name)) {
      errors.push(`${name} does not exist`);
    } else if (name.startsWith("ff-") && !(typeof value === "string" && /^[\p{L}\p{N}" ,-]+$/u.test(value) && GENERIC.test(value))) {
      errors.push(`${name}: list font names, and end with a general one such as sans-serif`);
    } else if (name.startsWith("fw-") && !(Number.isInteger(value) && value > source.weights["fw-medium"].value && value <= 900)) {
      errors.push(`${name}: use a whole number above ${source.weights["fw-medium"].value}, up to 900. Otherwise it looks like medium.`);
    } else if (name.startsWith("ls-") && !/^(0|-?0?\.\d+em)$/.test(value)) {
      errors.push(`${name}: use 0 or a value in em, such as "-0.01em"`);
    } else {
      lines.push(`--${name}: ${value};`);
    }
  }
  if (lines.some((line) => /^--(ff|fw)-/.test(line))) {
    warnings.push("The brand changes its fonts. A person should check the weights, equal-width digits, similar characters and languages. The project also has to load the font files.");
  }
  return { lines, errors, warnings };
}
