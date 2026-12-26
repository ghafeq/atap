import type { Status } from "../shared/status.ts";

/** The words always come with the status. `undefined` is fine, so you can pass on what your form knows. */
export type ChoiceResult =
  | { status?: undefined; statusLabel?: undefined }
  | {
      /** `danger`: it is wrong. `warning`: it is allowed, but look again. `success`: it was checked, and it is right. */
      status: Status | undefined;
      /** What is wrong and what to do, such as "Choose how we can reach you". Announced. */
      statusLabel: string | undefined;
    };

export interface ChoiceOption<V extends string = string> {
  /** Sent with the form. People never see it. It must be unique in its group. */
  value: V;
  label: string;
  /** Extra words under the label. */
  hint?: string;
  disabled?: boolean;
}

/** What CheckboxGroup and RadioGroup share. */
export type ChoiceGroupBase<V extends string> = ChoiceResult & {
  /** The question. Always visible. */
  label: string;
  /** What people need to know before they choose, such as "Choose at least one". */
  hint?: string;
  options: readonly ChoiceOption<V>[];
  /** `row`: next to each other, for two or three short answers. It wraps when there is no room. Default: `column`. */
  direction?: "column" | "row";
  /** Turns the whole group off. */
  disabled?: boolean;
  required?: boolean;
  /** The name in the form. */
  name?: string;
  id?: string;
  /** To place the group. Never to change its look. */
  className?: string;
};
