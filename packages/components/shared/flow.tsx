"use client";

import { Component, createRef, type ReactNode, useState } from "react";
import { motionTime } from "../../motion/components/page-settings.ts";
import "./flow.css";

/* For use inside other components. A control is as wide as its words, and flows to a new width when they change. */

interface FlowProps {
  /** The width flows when this changes. Leave everything else out, so a normal render measures nothing. */
  on: string;
  /** What stands still: the start, or the end. */
  atEnd?: boolean;
  children: ReactNode;
}

/** The width in the layout. A press makes the control smaller for a moment, and that must not count. */
const widthOf = (box: HTMLElement | null) => (box ? Number.parseFloat(getComputedStyle(box).width) || 0 : null);

/** The width once a sign inside has opened or closed. That runs at the same time, so the width of now would be too small or too large. */
function finalWidthOf(box: HTMLElement) {
  const folds = box.getAnimations({ subtree: true }).filter(({ effect }) => effect instanceof KeyframeEffect && effect.target?.matches(".fold-side"));
  const times = folds.map((fold) => fold.currentTime);
  for (const fold of folds) fold.currentTime = Number(fold.effect?.getComputedTiming().endTime);
  const width = widthOf(box);
  folds.forEach((fold, index) => { fold.currentTime = times[index] ?? 0; });
  return width;
}

/**
 * A class, because only a class can measure right before the page changes. That also makes it safe to interrupt:
 * a new flow starts from the width that people see at that moment.
 */
export class Flow extends Component<FlowProps> {
  private box = createRef<HTMLSpanElement>();
  private running: Animation[] = [];

  override getSnapshotBeforeUpdate(before: FlowProps) {
    return before.on === this.props.on ? null : widthOf(this.box.current);
  }

  override componentDidUpdate(_: FlowProps, __: unknown, from: number | null) {
    const box = this.box.current;
    if (from === null || !box?.animate) return;
    for (const animation of this.running) animation.cancel();
    this.running = [];
    delete box.dataset.moves;
    const start = widthOf(box) ?? from;
    const to = finalWidthOf(box) ?? from;
    const style = getComputedStyle(box);
    // With reduced motion the token is 0, so the width just changes.
    const duration = motionTime(box, "move");
    if (!duration || Math.abs(from - to) < 1) return;
    const timing = { duration, easing: style.getPropertyValue("--motion-ease-enter").trim() };
    const inside = box.querySelector(":scope > :not([data-off])");
    this.running = [
      box.animate({ width: [`${from}px`, `${to}px`] }, timing),
      // The words keep their final width, so they do not wrap on the way. While a sign beside them opens or closes, its room counts too.
      ...(inside ? [inside.animate({ width: [`${start}px`, `${to}px`] }, timing)] : []),
    ];
    box.dataset.moves = "";
    const [flow] = this.running;
    if (flow) flow.onfinish = () => delete box.dataset.moves;
  }

  override render() {
    return <span ref={this.box} className="flow" data-at-end={this.props.atEnd || undefined}>{this.props.children}</span>;
  }
}

/** Words that change: the old ones leave first, then the new ones arrive, so two texts are never on top of each other. */
export function FlowWords({ words, atEnd }: { words: string; atEnd?: boolean }) {
  const [state, setState] = useState<{ now: string; before?: string; run: number }>({ now: words, run: 0 });
  if (state.now !== words) setState({ now: words, before: state.now, run: state.run + 1 });
  return (
    <span className="flow-words" data-at-end={atEnd || undefined}>
      {state.before !== undefined && <span key={state.run - 1} className="flow-word" data-off aria-hidden="true">{state.before}</span>}
      <span key={state.run} className="flow-word" data-arrives={state.run > 0 || undefined}>{state.now}</span>
    </span>
  );
}
