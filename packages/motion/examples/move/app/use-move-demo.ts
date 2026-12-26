import { useCallback, useEffect, useRef, useState } from "react";
import { useModal } from "@design-system/motion/interaction/use-modal";
import type { MoveProps } from "@design-system/motion/move";

const REPEATS = 10;
/** A rest between plays, so each one can be seen. Not part of the motion. */
const REST = 400;

/** In milliseconds, at the chosen speed. */
export interface MoveTimes {
  open: number;
  close: number;
  /** When the surface is about halfway. */
  halfway: number;
}

/**
 * This is the interaction side. It decides which card is open, when to cancel,
 * and where the focus goes. Move only reads the result.
 */
export function useMoveDemo(times: MoveTimes) {
  const [view, setView] = useState<{ openCard: number | null; transition: MoveProps["transition"] }>({
    openCard: null,
    transition: "move",
  });
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Gets the focus back when the detail closes. */
  const opener = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = useCallback((card: number) => setView({ openCard: card, transition: "move" }), []);
  const hide = useCallback(
    (transition: MoveProps["transition"] = "move") => setView({ openCard: null, transition }),
    [],
  );

  /** Ends a repeat or a cancel test. */
  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setRound(0);
  }, []);

  const open = (card: number, from: HTMLElement) => {
    stop();
    opener.current = from;
    show(card);
  };

  const close = (transition?: MoveProps["transition"]) => {
    stop();
    hide(transition);
  };

  useModal({
    open: view.openCard !== null,
    dialog,
    focusFirst: closeButton,
    returnTo: opener,
    onEscape: () => close("none"),
  });

  const repeat = (card: number, from: HTMLElement) => {
    stop();
    opener.current = from;
    const play = (count: number) => {
      setRound(count);
      show(card);
      timer.current = setTimeout(() => {
        hide();
        timer.current = setTimeout(
          () => (count === REPEATS ? setRound(0) : play(count + 1)),
          times.close + REST,
        );
      }, times.open + REST);
    };
    play(1);
  };

  const cancelMidway = (card: number, from: HTMLElement) => {
    open(card, from);
    timer.current = setTimeout(hide, times.halfway);
  };

  return { ...view, round, repeats: REPEATS, dialog, closeButton, open, close, stop, repeat, cancelMidway };
}
