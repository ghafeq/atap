"use client";

import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactNode,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { TrackEngine } from "./track-engine.ts";
import type { TrackProps } from "./track.types.ts";
import "./track.css";

export { restingIndex } from "./track-engine.ts";
export type { TrackProps } from "./track.types.ts";

/** Shows where you are in a row of items. */
export function Track({
  children,
  selectedIndex,
  scrollerRef,
  linked,
  unselectedScale = 1,
  transition = "track",
  className,
}: TrackProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<TrackEngine | null>(null);
  const drawnIndex = useRef(selectedIndex);
  // Only for the first render. After that the engine writes the position, so
  // React must not see it change.
  const [firstPosition] = useState(selectedIndex);

  const items = Children.toArray(children);
  const keys = items.map(keyOf).join();

  useImperativeHandle(scrollerRef, () => rowRef.current as HTMLDivElement, []);

  useLayoutEffect(() => {
    if (!rootRef.current || !rowRef.current) return;
    const engine = new TrackEngine(rootRef.current, rowRef.current, drawnIndex.current);
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  useLayoutEffect(() => engineRef.current?.itemsChanged(), [keys]);

  useLayoutEffect(() => {
    if (drawnIndex.current === selectedIndex) return;
    drawnIndex.current = selectedIndex;
    engineRef.current?.select(selectedIndex, transition !== "none");
    // Only `selectedIndex` starts motion. `transition` is read at that moment.
  }, [selectedIndex]);

  return (
    <div
      ref={rootRef}
      className={className ? `motion-track ${className}` : "motion-track"}
      data-grows={unselectedScale !== 1 || undefined}
      style={
        {
          "--track-position": firstPosition,
          "--track-unselected": unselectedScale,
        } as CSSProperties
      }
    >
      {linked}
      <div ref={rowRef} className="motion-track-row" data-leader="rest">
        {items.map((item, index) => (
          <div
            key={keyOf(item, index)}
            className="motion-track-item"
            data-selected={index === selectedIndex || undefined}
            style={{ "--track-index": index } as CSSProperties}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

const keyOf = (item: ReactNode, index: number) =>
  isValidElement(item) && item.key !== null ? item.key : index;
