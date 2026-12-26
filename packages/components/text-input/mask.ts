/* The text of a mask. `0` is a digit, `A` a letter, `*` either. Everything else stands there by itself. */

const SLOTS: Record<string, RegExp> = { "0": /\d/, A: /\p{L}/u, "*": /[\p{L}\d]/u };

/** Only what people typed: what fits the open places of the mask, in order. */
export function unmask(text: string, mask: string): string {
  const slots = [...mask].flatMap((sign) => SLOTS[sign] ?? []);
  let typed = "";
  let next = 0;
  for (const sign of text) if (slots[next]?.test(sign)) { typed += sign; next += 1; }
  return typed;
}

/** Puts it into the mask. The fixed signs come only when something follows them, so Backspace never gets stuck. */
export function applyMask(typed: string, mask: string): string {
  let text = "";
  let waiting = "";
  let next = 0;
  for (const sign of mask) {
    if (next >= typed.length) break;
    if (SLOTS[sign]) { text += waiting + typed[next]; waiting = ""; next += 1; }
    else waiting += sign;
  }
  return text;
}

/** How many open places the mask has. */
export const slotCount = (mask: string) => [...mask].filter((sign) => SLOTS[sign]).length;
