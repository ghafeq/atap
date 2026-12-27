import { Children, type ComponentPropsWithRef } from "react";
import "../shared/bare.css";
import "./card.css";

export type CardGroupProps = Omit<ComponentPropsWithRef<"ul">, "style" | "role">;

/** Cards that share their edges, as one block. Give it an `aria-label`. For cards with space between them, use Grid. Guide: card.md */
export const CardGroup = ({ children, className, ...rest }: CardGroupProps) => (
  // Safari stops calling a list a list when its bullets are removed. The role brings that back.
  <ul {...rest} role="list" className={`bare card-group${className ? ` ${className}` : ""}`}>
    {Children.map(children, (card) => <li>{card}</li>)}
  </ul>
);
