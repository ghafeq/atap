"use client";

import { Children, type CSSProperties, useRef } from "react";
import { AroundUpdate } from "./around-update.tsx";
import { isMoving } from "./is-moving.ts";
import type { PopProps } from "./pop.types.ts";
import "./pop.css";

export type { PopTransition, PopProps } from "./pop.types.ts";

type PopItemStyle = CSSProperties & {
  "--pop-index": number;
  "--pop-from": string;
};

/** Shows that a small group of items has arrived. CSS does all the motion. */
export function Pop(props: PopProps) {
  const { children, shown, transition = "stagger", className } = props;
  const items = Children.toArray(children);
  const itemGap = props.layout === "spread" ? props.itemGap : 0;
  const center = (items.length - 1) / 2;
  const groupRef = useRef<HTMLDivElement>(null);

  /** Still moving? Then the CSS turns back from here, with no delay, even with `none`. */
  const noteInterruption = () => {
    const group = groupRef.current;
    group?.toggleAttribute("data-interrupted", isMoving(group.children));
    return undefined;
  };

  return (
    <AroundUpdate version={`${shown} ${transition}`} before={noteInterruption}>
      <div
        ref={groupRef}
        className={className ? `motion-pop ${className}` : "motion-pop"}
        data-shown={shown}
        data-transition={transition}
      >
        {items.map((item, index) => {
          const style: PopItemStyle = {
            "--pop-index": index,
            "--pop-from": `${(center - index) * itemGap}px`,
          };
          return (
            <div key={keyOf(item, index)} className="motion-pop-item" style={style}>
              {item}
            </div>
          );
        })}
      </div>
    </AroundUpdate>
  );
}

/** Keeps an item's own key, so adding one item does not restart the others. */
function keyOf(item: ReturnType<typeof Children.toArray>[number], index: number) {
  return typeof item === "object" && "key" in item && item.key !== null ? item.key : index;
}
