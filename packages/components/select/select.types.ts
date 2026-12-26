import type { IconName } from "../icon/icon.tsx";

export interface SelectOption<V extends string = string> {
  value: V;
  /** What people read in the list, such as "US dollar". */
  label: string;
  /** What the field shows once it is chosen, such as "USD". Default: the label. */
  short?: string;
  /** A second line in the list. */
  hint?: string;
  icon?: IconName;
  disabled?: boolean;
}

export interface SelectGroup<V extends string = string> {
  label: string;
  options: readonly SelectOption<V>[];
}

export type SelectOptions<V extends string = string> = readonly (SelectOption<V> | SelectGroup<V>)[];

/** Searching in the list. */
export interface SearchWords {
  /** Adds a search field above the options. This is its name, such as "Search countries". For more than about ten options. */
  searchLabel?: string;
  /** Default: "Nothing found". */
  emptyLabel?: string;
  /** Read aloud after typing. Default: "3 found". */
  foundLabel?: (count: number) => string;
}

/** The choice itself. A Select and a select inside a field share it. */
export interface Choosing<V extends string = string> {
  options: SelectOptions<V>;
  /** The chosen value, if you keep it yourself. `null`: nothing is chosen yet. */
  value?: V | null;
  /** The value that is chosen at first. */
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** The name in the form. */
  name?: string;
  /** Shown while nothing is chosen. Default: "Choose". */
  placeholder?: string;
  disabled?: boolean;
}

/** A small select inside a text field, such as the currency of an amount. */
export interface InnerSelect extends Choosing {
  /** Its name, such as "Currency". Nobody sees it, but screen readers read it. */
  label: string;
}
