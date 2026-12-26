/* The text of a one-time code. */

export type CodeCharacters = "digits" | "letters-and-digits";

const FITS: Record<CodeCharacters, RegExp> = { digits: /[0-9]/, "letters-and-digits": /[0-9A-Z]/ };

/** Only what belongs in a code, from what people type or paste, such as "123 456". Arabic and Persian digits become 0 to 9. */
export function clean(text: string, characters: CodeCharacters): string {
  return [...text]
    .map((sign) => (/[\u0660-\u0669\u06f0-\u06f9]/.test(sign) ? String((sign.codePointAt(0) ?? 0) & 15) : sign.toUpperCase()))
    .filter((sign) => FITS[characters].test(sign))
    .join("");
}

/** What the next key changes: one place, or more if people selected them. */
export type Place = readonly [from: number, to: number];

/** A cursor between two characters would push the others on. So it always stands on a place, and a key replaces what is there. */
export function onPlace(from: number, to: number, filled: number, length: number): Place {
  if (to > from) return [from, to];
  if (from < filled) return [from, from + 1];
  return filled === length ? [length - 1, length] : [filled, filled];
}
