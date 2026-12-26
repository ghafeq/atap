import type { RollDirection } from "./roll.types.ts";

/**
 * Works out which parts stay, arrive and leave. No timing and no DOM here.
 * This is bookkeeping for drawing. It never changes the value itself.
 */

export interface Part<T> {
  /**
   * Stays the same for the life of the part, so its element does too.
   * Later parts have higher numbers.
   */
  readonly id: number;
  readonly content: T;
  /** The direction it arrived in. Null when it was there from the start. */
  readonly entered: RollDirection | null;
}

export interface LeavingPart<T> extends Part<T> {
  readonly leaving: RollDirection;
}

/** One place on screen: the part that is true now, and any still fading out. */
export interface Slot<T> {
  readonly current: Part<T> | null;
  readonly leaving: readonly LeavingPart<T>[];
}

export interface Change<T> {
  readonly direction: RollDirection;
  readonly animate: boolean;
  /** Most parts that may leave from one place at the same time. */
  readonly maxLeaving: number;
  readonly isSame: (a: T, b: T) => boolean;
  readonly newId: () => number;
}

const opposite = (direction: RollDirection): RollDirection => (direction === "up" ? "down" : "up");

export function changeSlot<T>(slot: Slot<T>, next: T | null, change: Change<T>): Slot<T> {
  const { current } = slot;

  if (next !== null && current && change.isSame(current.content, next)) {
    return { ...slot, current: { ...current, content: next } };
  }

  if (!change.animate) {
    return {
      current: next === null ? null : { id: change.newId(), content: next, entered: null },
      leaving: [],
    };
  }

  // The old part is wanted again while it is still leaving. Turn it back.
  const returning =
    next === null ? undefined : slot.leaving.find((part) => change.isSame(part.content, next));
  const direction = returning ? opposite(returning.leaving) : change.direction;
  const others = slot.leaving.filter((part) => part !== returning);
  const leaving = current ? [...others, { ...current, leaving: direction }] : others;

  let arriving: Part<T> | null = null;
  if (next !== null) {
    arriving = returning
      ? { id: returning.id, content: next, entered: returning.entered }
      : { id: change.newId(), content: next, entered: direction };
  }
  return { current: arriving, leaving: leaving.slice(-change.maxLeaving) };
}

export function dropLeaving<T>(slot: Slot<T>, id: number): Slot<T> {
  return slot.leaving.some((part) => part.id === id)
    ? { ...slot, leaving: slot.leaving.filter((part) => part.id !== id) }
    : slot;
}

export interface CharPlace {
  readonly key: string;
  readonly char: string;
}

const isDigit = (char: string) => /\p{Nd}/u.test(char);

/**
 * Gives every character a place name that survives a change of length.
 * Signs in front count from the front, and signs behind count from the end.
 * Digits count from the side given by `align`. Separators count from the end,
 * so the comma in 1,250 is the same comma in 12,500.
 */
export function placesOf(value: string, align: "start" | "end"): CharPlace[] {
  const chars = Array.from(value);
  const firstDigit = chars.findIndex(isDigit);
  const lastDigit = chars.map(isDigit).lastIndexOf(true);
  if (firstDigit === -1) return chars.map((char, i) => ({ key: `front${i}`, char }));

  const digitCount = chars.filter(isDigit).length;
  const signCount = lastDigit - firstDigit + 1 - digitCount;
  let digit = 0;
  let sign = 0;
  return chars.map((char, i) => {
    if (i < firstDigit) return { key: `front${i}`, char };
    if (i > lastDigit) return { key: `back${chars.length - i}`, char };
    if (!isDigit(char)) return { key: `sign${signCount - sign++}`, char };
    const place = align === "start" ? digit : digitCount - digit;
    digit++;
    return { key: `digit${place}`, char };
  });
}

export interface CharSlot extends Slot<string> {
  readonly key: string;
}

export function firstSlots(value: string, align: "start" | "end"): CharSlot[] {
  return placesOf(value, align).map(({ key, char }, id) => ({
    key,
    current: { id, content: char, entered: null },
    leaving: [],
  }));
}

export function changeChars(
  slots: readonly CharSlot[],
  value: string,
  align: "start" | "end",
  change: Omit<Change<string>, "isSame" | "maxLeaving">,
): CharSlot[] {
  const rules: Change<string> = { ...change, maxLeaving: 1, isSame: (a, b) => a === b };
  const old = new Map(slots.map((slot) => [slot.key, slot]));
  const places = placesOf(value, align);
  const result: CharSlot[] = places.map(({ key, char }) => ({
    key,
    ...changeSlot(old.get(key) ?? { current: null, leaving: [] }, char, rules),
  }));

  // A place that is gone stays next to its old neighbor until it has faded.
  const kept = new Set(places.map((place) => place.key));
  slots.forEach((slot, i) => {
    if (kept.has(slot.key)) return;
    const gone = { key: slot.key, ...changeSlot(slot, null, rules) };
    if (gone.leaving.length === 0) return;
    const before = slots[i - 1]?.key;
    result.splice(result.findIndex((other) => other.key === before) + 1, 0, gone);
  });
  return result;
}
