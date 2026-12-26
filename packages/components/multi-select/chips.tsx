"use client";

import { motionTime } from "../../motion/components/page-settings.ts";
import "../shared/tag-shape.css";
import { useLayoutEffect, useRef, useState } from "react";
import { IconButton } from "../button/icon-button.tsx";
import { Flow, FlowWords } from "../shared/flow.tsx";

/* The answers in the field, on one line. For use inside MultiSelect only. */

interface Chip {
  value: string;
  label: string;
  /** It cannot be removed, so it has no cross. */
  fixed?: boolean;
}

interface ChipsProps {
  chips: readonly Chip[];
  removeLabel: (label: string) => string;
  disabled?: boolean;
  onRemove: (value: string) => void;
}

/**
 * What does not fit wraps to a second line that nobody sees, and "+2" says how many those are.
 * So the field keeps its height, and an open list never moves away from the pointer.
 */
export function Chips({ chips, removeLabel, disabled, onRemove }: ChipsProps) {
  const line = useRef<HTMLSpanElement>(null);
  const places = useRef(new Map<string, number>());
  const [hidden, setHidden] = useState(0);

  useLayoutEffect(() => {
    const box = line.current;
    if (!box) return;
    const count = () => {
      const all = [...box.children] as HTMLElement[];
      const top = all[0]?.offsetTop ?? 0;
      // Very large text in a small field: a tag without its words says nothing, so there is only the number.
      const words = all[0]?.firstElementChild;
      const none = !!words && words.scrollWidth > words.clientWidth && words.clientWidth < box.offsetHeight;
      let below = 0;
      for (const chip of all) {
        const off = none || chip.offsetTop > top;
        chip.toggleAttribute("data-off", off);
        if (off) below += 1;
      }
      setHidden(below);
    };
    count();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(count);
    observer.observe(box);
    return () => observer.disconnect();
  }, [chips]);

  // When one goes, the others glide into its place.
  useLayoutEffect(() => {
    const box = line.current;
    if (!box) return;
    const before = places.current;
    const style = getComputedStyle(box);
    const duration = motionTime(box, "move");
    places.current = new Map(([...box.children] as HTMLElement[]).map((chip) => {
      const value = chip.dataset.value ?? "";
      const was = before.get(value);
      if (was !== undefined && was !== chip.offsetLeft && duration && !chip.hasAttribute("data-off")) {
        chip.animate?.({ translate: [`${was - chip.offsetLeft}px`, "0px"] }, { duration, easing: style.getPropertyValue("--motion-ease-enter").trim() });
      }
      return [value, chip.offsetLeft];
    }));
  }, [chips]);

  return (
    <span className="chips">
      <span ref={line} className="chips-line">
        {chips.map(({ value, label, fixed }) => (
          <span key={value} className="tag-shape chip font-body-small fw-medium" data-value={value}>
            {/* The button of the field reads all of them already. */}
            <span className="chip-words" aria-hidden="true">{label}</span>
            {!disabled && !fixed && (
              <IconButton
                icon="close" variant="subtle" size="small" className="chip-remove"
                aria-label={removeLabel(label)}
                // The keyboard removes with Backspace, or in the list. So Tab does not stop at every one.
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onRemove(value)}
              />
            )}
          </span>
        ))}
      </span>
      {hidden > 0 && (
        <span className="chips-more font-body-small fw-medium" dir="ltr" aria-hidden="true"><Flow on={`${hidden}`}><FlowWords words={hidden === chips.length ? `${hidden}` : `+${hidden}`} /></Flow></span>
      )}
    </span>
  );
}
