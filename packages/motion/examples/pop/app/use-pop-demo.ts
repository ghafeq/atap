import { useCallback, useEffect, useRef, useState } from "react";
import type { PopProps } from "@design-system/motion/pop";

/** How long Pop takes, in milliseconds, at the chosen speed. Only the test buttons need it. */
export interface PopTimes {
  enter: number;
  exit: number;
}

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 400;

/**
 * This is the interaction side. It decides when items show, hide and cancel.
 * Pop only reads the result, and knows by itself if it is still moving.
 */
export function usePopDemo({ enter, exit }: PopTimes) {
  const [view, setView] = useState<Required<Pick<PopProps, "shown" | "transition">>>({
    shown: false,
    transition: "stagger",
  });
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = () => setView({ shown: true, transition: "stagger" });
  const hide = () => setView({ shown: false, transition: "stagger" });

  /** Ends a repeat or a cancel test. The items stay as they are. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const toggle = () => {
    stop();
    if (view.shown) hide();
    else show();
  };

  /** A test starts from hidden items, so hide them first. */
  const fromHidden = (next: () => void) => {
    stop();
    if (view.shown) hide();
    timer.current = setTimeout(next, view.shown ? exit + REST : 0);
  };

  const repeat = () => {
    const play = (count: number) => {
      setRound(count);
      show();
      timer.current = setTimeout(() => {
        if (count === REPEATS) return setRound(0);
        hide();
        timer.current = setTimeout(() => play(count + 1), exit + REST);
      }, enter + REST);
    };
    fromHidden(() => play(1));
    setRound(1);
  };

  const cancelMidway = () => {
    fromHidden(() => {
      show();
      timer.current = setTimeout(hide, enter / 2);
    });
  };

  /** A key must feel instant. If the items are still moving, Pop turns them back instead. */
  const escape = () => {
    stop();
    if (view.shown) setView({ shown: false, transition: "none" });
  };

  return { ...view, round, repeats: REPEATS, toggle, repeat, cancelMidway, escape, stop };
}
