"use client";

import { type KeyboardEvent, useRef } from "react";
import { Track } from "@design-system/motion/track";
import { useSettings } from "../../shared/settings.tsx";
import { useTrackDemo } from "./use-track-demo.ts";

const ITEMS = [1, 2, 3, 4, 5];
/** The spring has no fixed length. After this long it is at rest: see the spec. */
const SPRING_AT_REST = 750;

export function TrackExample() {
  const settings = useSettings(() => demo.stop());
  const { factor, reduced } = settings;
  const demo = useTrackDemo(ITEMS.length, {
    move: reduced ? 0 : SPRING_AT_REST * factor,
    // The spring is about halfway when a `feedback` change would end.
    halfway: settings.times.duration.feedback,
  });
  const { selectedIndex } = demo;
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  /** One Tab stop for the whole row. The arrow keys choose, with no motion. */
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // The arrow points to where the row goes, so right-to-left turns it around.
    const right = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const next = {
      ArrowRight: selectedIndex + right,
      ArrowDown: selectedIndex + 1,
      ArrowLeft: selectedIndex - right,
      ArrowUp: selectedIndex - 1,
      Home: 0,
      End: ITEMS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    demo.select(next, "none");
    items.current[next]?.focus({ preventScroll: true });
  };

  const onEscape = () => {
    const index = demo.cancel();
    // Focus goes along only if it is on an item. Otherwise it stays where it is.
    if (items.current.some((item) => item === document.activeElement)) {
      items.current[index]?.focus({ preventScroll: true });
    }
  };

  return (
    <main onKeyDown={(event) => event.key === "Escape" && onEscape()}>
      <h1>Track</h1>

      <div className="stage" {...settings.stage}>
        <div role="radiogroup" aria-label="Items" onKeyDown={onKeyDown} onPointerDown={demo.stop}>
          <Track
            selectedIndex={selectedIndex}
            transition={demo.transition}
            scrollerRef={demo.scroller}
            unselectedScale={0.8}
            className="track"
            linked={
              <div className="timeline" aria-hidden="true">
                <div className="marker" />
              </div>
            }
          >
            {ITEMS.map((item, index) => (
              <button
                key={item}
                ref={(element) => {
                  items.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={index === selectedIndex}
                tabIndex={index === selectedIndex ? 0 : -1}
                className="item"
                onClick={() => demo.select(index)}
              >
                {item}
              </button>
            ))}
          </Track>
        </div>
      </div>
      <p>Item {selectedIndex + 1} of {ITEMS.length} is selected</p>

      <div className="buttons">
        <button type="button" aria-disabled={selectedIndex === 0} onClick={() => demo.select(selectedIndex - 1)}>
          Back
        </button>
        <button
          type="button"
          aria-disabled={selectedIndex === ITEMS.length - 1}
          onClick={() => demo.select(selectedIndex + 1)}
        >
          Next
        </button>
        <button type="button" onClick={demo.round ? demo.stop : demo.repeat}>
          {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : `Repeat ${demo.repeats} times`}
        </button>
        <button type="button" onClick={demo.cancelMidway}>Cancel midway</button>
      </div>

      {settings.controls}

      <p className="hint">
        Swipe the row, scroll it sideways, or tap an item. Your own swipe always runs at its own
        speed. With an item focused, the arrow keys choose at once, with no motion. Escape goes back
        to the item before.
      </p>
    </main>
  );
}
