"use client";

import { type ReactNode, useId, useState } from "react";
import { Icon, type IconName } from "../icon/icon.tsx";
import "../shared/bare.css";
import "../shared/fold.css";
import "../shared/press.css";
import "../shared/turn.css";
import "./accordion.css";

interface Named {
  /** Different for every part, also for parts inside parts. */
  value: string;
  /** Says what is inside, so people know if they need to open it. */
  title: string;
  icon?: IconName;
}
/** A part with content. */
export interface AccordionPart extends Named {
  content: ReactNode;
  parts?: undefined;
}
/** A part with smaller parts inside. There is no third level. */
export interface AccordionGroup extends Named {
  parts: readonly AccordionPart[];
  content?: undefined;
}
export type AccordionItem = AccordionPart | AccordionGroup;

export interface AccordionProps {
  items: readonly AccordionItem[];
  /** `default` has lines between the parts. `boxed` also has an edge around them. Default: `default`. */
  variant?: "default" | "boxed";
  /** The side of the arrow. Parts inside parts always have it at the start. Default: `end`. */
  arrow?: "end" | "start";
  /** Opening one part closes the others next to it. */
  single?: boolean;
  /** The level that fits the page. Parts inside parts are one level lower. Default: 3. */
  headingLevel?: 2 | 3 | 4 | 5;
  /** The `value` of every open part. Use it with `onValueChange`. */
  value?: readonly string[];
  /** What is open at the start. Default: nothing. */
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
}

/** Titles that open to show more. Guide: accordion.md */
export function Accordion({
  items, variant = "default", arrow = "end", single = false, headingLevel = 3, value, defaultValue = [], onValueChange, className,
}: AccordionProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue);
  const open = value ?? own;

  const toggle = (item: AccordionItem, level: readonly AccordionItem[]) => {
    const closes = (other: string) => other === item.value || (single && level.some((beside) => beside.value === other));
    const next = open.filter((other) => !closes(other));
    if (!open.includes(item.value)) next.push(item.value);
    setOwn(next);
    onValueChange?.(next);
  };

  const level = (list: readonly AccordionItem[], inside: boolean): ReactNode => {
    const Heading = `h${inside ? headingLevel + 1 : headingLevel}` as "h3";
    return list.map((item) => {
      const isOpen = open.includes(item.value);
      const key = `${id}-${item.value}`;
      return (
        <div key={item.value} className="accordion-item" data-open={isOpen || undefined}>
          <Heading className="accordion-heading">
            <button
              type="button"
              id={`${key}-title`}
              className={`bare accordion-title press-row ${inside ? "font-body fw-medium" : "font-heading-small"}`}
              aria-expanded={isOpen}
              aria-controls={`${key}-content`}
              onClick={() => toggle(item, list)}
            >
              <span className="accordion-arrow press-part"><Icon name="expand" className="turn" /></span>
              {item.icon && <span className="accordion-icon"><Icon name={item.icon} /></span>}
              <span className="accordion-words">{item.title}</span>
            </button>
          </Heading>
          {/* It stays on the page, so what people typed in it is still there when they open it again. */}
          <div id={`${key}-content`} className="accordion-panel fold" data-open={isOpen || undefined}>
            <div className="accordion-clip">
              {item.parts
                ? <div className="accordion-inside" data-arrow="start">{level(item.parts, true)}</div>
                : <div className="accordion-content font-body" data-icon={item.icon ? "" : undefined}>{item.content}</div>}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className={`accordion${className ? ` ${className}` : ""}`} data-variant={variant} data-arrow={arrow}>
      {level(items, false)}
    </div>
  );
}
