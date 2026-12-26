import type { SelectGroup, SelectOption, SelectOptions } from "./select.types.ts";

/* Finding an option. For use inside our lists only. */

export const isGroup = <V extends string>(item: SelectOption<V> | SelectGroup<V>): item is SelectGroup<V> => "options" in item;

export const flatten = <V extends string>(options: SelectOptions<V>): SelectOption<V>[] =>
  options.flatMap((item) => (isGroup(item) ? [...item.options] : [item]));

/** The next option that can be chosen, `steps` further. It stops at the ends, and passes the ones that are off. */
export function step(all: readonly SelectOption[], from: number, steps: number): number {
  const on = all.flatMap((option, index) => (option.disabled ? [] : [index]));
  if (on.length === 0) return -1;
  const way = Math.sign(steps);
  const ahead = way > 0 ? on.filter((index) => index > from) : on.filter((index) => index < from).reverse();
  return ahead[Math.min(Math.abs(steps), ahead.length) - 1] ?? (on.includes(from) ? from : (way > 0 ? on.at(-1) : on[0])) ?? -1;
}

/** The option that starts with what people type. The same letter again goes to the next one. */
export function search(all: readonly SelectOption[], from: number, typed: string): number {
  const text = typed.toLocaleLowerCase();
  const same = [...text].every((letter) => letter === text[0]);
  const wanted = same ? text.slice(0, 1) : text;
  const start = same ? from + 1 : Math.max(from, 0);
  for (let i = 0; i < all.length; i++) {
    const index = (start + i) % all.length;
    const option = all[index];
    if (option && !option.disabled && [option.label, option.short].some((words) => words?.toLocaleLowerCase().startsWith(wanted))) return index;
  }
  return -1;
}

/** Without capitals and accents, so "cote" finds "Côte d'Ivoire". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

/** The options that have every word people typed, anywhere in their words. Groups without one go. */
export function filter<V extends string>(options: SelectOptions<V>, query: string): SelectOptions<V> {
  const wanted = plain(query).split(/\s+/).filter(Boolean);
  if (wanted.length === 0) return options;
  const fits = (option: SelectOption<V>) => {
    const text = plain([option.label, option.short, option.hint].join(" "));
    return wanted.every((word) => text.includes(word));
  };
  return options.flatMap((item): (SelectOption<V> | SelectGroup<V>)[] => {
    if (!isGroup(item)) return fits(item) ? [item] : [];
    const left = item.options.filter(fits);
    return left.length > 0 ? [{ ...item, options: left }] : [];
  });
}
