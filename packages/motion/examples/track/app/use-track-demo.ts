import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { restingIndex, type TrackProps } from "@design-system/motion/track";

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 400;

/** In milliseconds, at the chosen speed. They only pace "Repeat" and "Cancel midway". */
export interface TrackTimes {
  move: number;
  /** When the row is about halfway. */
  halfway: number;
}

/**
 * This is the interaction side. It decides which item is selected and when to cancel.
 * Track only reads the result.
 */
export function useTrackDemo(count: number, { move, halfway }: TrackTimes) {
  const [view, setView] = useState<Required<Pick<TrackProps, "selectedIndex" | "transition">>>({
    selectedIndex: 0,
    transition: "track",
  });
  const [round, setRound] = useState(0);
  const now = useRef({ index: 0, from: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scroller = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (index: number, transition: TrackProps["transition"] = "track") => {
      if (index === now.current.index) return;
      now.current = { index, from: now.current.index };
      setView({ selectedIndex: index, transition });
    },
    [],
  );

  /** Ends a repeat or a cancel test. The choice stays as it is. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  // The row came to rest. If a finger brought it there, that is the new choice.
  const onRest = useEffectEvent(() => {
    const index = scroller.current && restingIndex(scroller.current);
    if (index === null || index === now.current.index) return;
    stop();
    goTo(index);
  });
  useEffect(() => {
    const row = scroller.current;
    const listener = () => onRest();
    row?.addEventListener("scrollend", listener);
    return () => row?.removeEventListener("scrollend", listener);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const select = (index: number, transition?: TrackProps["transition"]) => {
    stop();
    goTo(Math.min(count - 1, Math.max(0, index)), transition);
  };

  /** Escape goes back to the old choice. Track turns around if it is still moving, and is instant if not. */
  const cancel = () => {
    stop();
    goTo(now.current.from, "none");
    now.current.from = now.current.index; // Once is enough. A second Escape changes nothing.
    return now.current.index;
  };

  /** Walks to the last item and back. */
  const repeat = () => {
    stop();
    let by = 1;
    const play = (done: number) => {
      if (done === REPEATS) return setRound(0);
      const { index } = now.current;
      if (index + by < 0 || index + by >= count) by = -by;
      setRound(done + 1);
      goTo(index + by);
      timer.current = setTimeout(() => play(done + 1), move + REST);
    };
    play(0);
  };

  const cancelMidway = () => {
    stop();
    const { index } = now.current;
    goTo(index + 2 < count ? index + 2 : index - 2);
    timer.current = setTimeout(() => goTo(index), halfway);
  };

  return { ...view, scroller, round, repeats: REPEATS, select, stop, repeat, cancel, cancelMidway };
}
