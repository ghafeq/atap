import type { ComponentPropsWithRef } from "react";
import type { ChoiceOption } from "./choice.types.ts";
import { ChoiceCard } from "./choice-card.tsx";
import { Option } from "./option.tsx";

/* One answer of a group, plain or as a card. Both groups use it, so they cannot differ. For use inside this folder only. */

type ItemProps = Omit<ComponentPropsWithRef<"input">, "children" | "className" | "style" | "size" | "type" | "id" | "value" | "disabled"> & {
  type: "checkbox" | "radio";
  id: string;
  option: ChoiceOption;
  variant?: "plain" | "card";
};

export function Item({ option, variant, ...rest }: ItemProps) {
  const { value, label, hint, detail, picture, disabled } = option;
  const shared = { ...rest, value, label, hint, disabled };
  return variant === "card" ? <ChoiceCard {...shared} detail={detail} picture={picture} /> : <Option {...shared} />;
}
