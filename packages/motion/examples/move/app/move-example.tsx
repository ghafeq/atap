"use client";

import { useEffect, useEffectEvent } from "react";
import { Move, MoveShared } from "@design-system/motion/move";
import { useSettings } from "../../shared/settings.tsx";
import { useMoveDemo } from "./use-move-demo.ts";

const CARDS = [1, 2, 3];
/** The card that the test buttons use. */
const TEST_CARD = 2;
/** The spring has no fixed length. After this long it is at rest: see the spec. */
const SPRING_AT_REST = 750;

export function MoveExample() {
  const settings = useSettings(() => demo.stop());
  const { factor, reduced } = settings;
  const { duration } = settings.times;
  const demo = useMoveDemo(
    reduced
      ? { open: duration.panel, close: duration.panelExit, halfway: duration.panel / 2 }
      : {
          open: SPRING_AT_REST * factor,
          close: SPRING_AT_REST * factor,
          // The spring is about halfway when a `feedback` change would end.
          halfway: duration.feedback,
        },
  );
  const { openCard } = demo;

  // Between two rounds no card is open, but Escape must still end the repeat.
  const onEscape = useEffectEvent(demo.stop);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main>
      <h1>Move</h1>

      <ul className="cards" {...settings.stage}>
        {CARDS.map((card) => (
          <li key={card}>
            <Move
              open={openCard === card}
              transition={demo.transition}
              card={
                <button
                  type="button"
                  className="card"
                  onClick={(event) => demo.open(card, event.currentTarget)}
                >
                  <MoveShared name="picture"><span className="picture" /></MoveShared>
                  <MoveShared name="title"><span className="title">Card {card}</span></MoveShared>
                </button>
              }
              detail={
                <div
                  ref={openCard === card ? demo.dialog : undefined}
                  className="detail"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Card ${card}`}
                  tabIndex={-1}
                >
                  <div className="bar">
                    <button
                      ref={openCard === card ? demo.closeButton : undefined}
                      type="button"
                      onClick={() => demo.close()}
                    >
                      {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : "Close"}
                    </button>
                  </div>
                  <MoveShared name="picture"><span className="picture large" /></MoveShared>
                  <MoveShared name="title"><span className="title">Card {card}</span></MoveShared>
                  <p>This text is only in the detail, so it fades in after the card has started to grow.</p>
                </div>
              }
            />
          </li>
        ))}
      </ul>

      <div className="controls">
        <div className="buttons">
          <button
            type="button"
            onClick={(event) =>
              demo.round ? demo.stop() : demo.repeat(TEST_CARD, event.currentTarget)}
          >
            {demo.round ? `Stop (${demo.round} of ${demo.repeats})` : `Repeat ${demo.repeats} times`}
          </button>
          <button type="button" onClick={(event) => demo.cancelMidway(TEST_CARD, event.currentTarget)}>
            Cancel midway
          </button>
        </div>

        {settings.controls}

        <p className="hint">
          Tap a card, or press Enter on it. Escape closes it: at once when it is open, and smoothly
          when it is still growing.
        </p>
      </div>
    </main>
  );
}
