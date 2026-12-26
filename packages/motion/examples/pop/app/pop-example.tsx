"use client";

import { type CSSProperties, useEffect, useEffectEvent, useRef, useState } from "react";
import { Pop } from "@design-system/motion/pop";
import { useSettings } from "../../shared/settings.tsx";
import { usePopDemo } from "./use-pop-demo.ts";

const ITEMS = [1, 2, 3, 4, 5];
const ITEM_SIZE = 48;
const ITEM_GAP = 12;
const sizes = { "--item-size": `${ITEM_SIZE}px`, "--item-gap": `${ITEM_GAP}px` } as CSSProperties;

export function PopExample() {
  const [selected, setSelected] = useState<number>();
  const settings = useSettings(() => demo.stop());
  const { duration, stagger } = settings.times;
  const demo = usePopDemo({
    enter: Math.min((ITEMS.length - 1) * stagger.step, stagger.max) + duration.popup,
    exit: duration.popupExit,
  });

  const stage = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const onEscape = useEffectEvent(() => {
    // A hidden item cannot keep focus. Give it to the button that brings the items back.
    if (stage.current?.contains(document.activeElement)) toggle.current?.focus();
    demo.escape();
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main>
      <h1>Pop</h1>

      <div ref={stage} className="stage" {...settings.stage}>
        <div style={sizes}>
          <Pop
            shown={demo.shown}
            transition={demo.transition}
            layout="spread"
            itemGap={ITEM_SIZE + ITEM_GAP}
            className="row"
          >
            {ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                className="item"
                aria-label={`Item ${item}`}
                aria-pressed={selected === item}
                onClick={() => setSelected(item)}
              />
            ))}
          </Pop>
        </div>
      </div>
      <p role="status">{selected ? `Item ${selected} selected` : "No item selected"}</p>

      <div className="buttons">
        <button ref={toggle} type="button" onClick={demo.toggle}>{demo.shown ? "Hide" : "Show"}</button>
        <button type="button" onClick={demo.round ? demo.stop : demo.repeat}>
          {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : `Repeat ${demo.repeats} times`}
        </button>
        <button type="button" onClick={demo.cancelMidway}>Cancel midway</button>
      </div>

      {settings.controls}

      <p className="hint">
        Tab moves between controls. Space or Enter presses them. Escape hides the items.
      </p>
    </main>
  );
}
