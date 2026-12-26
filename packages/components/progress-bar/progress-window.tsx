"use client";

import { Component, createRef } from "react";
import { motionTime } from "../../motion/components/page-settings.ts";

/**
 * The part of the track where the fill can be seen. For a known value it is the whole track.
 * If nobody knows the value, the CSS moves it along the track again and again.
 * When that changes, it moves on from where people see it, so the bar grows out of the moving piece.
 * A class, because only a class can measure right before the page changes.
 */
export class ProgressWindow extends Component<{ indeterminate: boolean }> {
  private box = createRef<HTMLDivElement>();
  private running: Animation | undefined;

  override getSnapshotBeforeUpdate(before: { indeterminate: boolean }) {
    const box = this.box.current;
    if (before.indeterminate === this.props.indeterminate || !box?.parentElement) return null;
    return box.getBoundingClientRect().left - box.parentElement.getBoundingClientRect().left;
  }

  override componentDidUpdate(_: unknown, __: unknown, from: number | null) {
    const box = this.box.current;
    if (from === null || !box?.animate) return;
    this.running?.cancel();
    const style = getComputedStyle(box);
    // With reduced motion the token is 0, so the bar just changes.
    const duration = motionTime(box, "move");
    if (!duration) return;
    // A known bar leaves at its far end first. Then the moving piece comes in.
    const to = this.props.indeterminate ? (style.direction === "rtl" ? "-100%" : "100%") : "0px";
    this.running = box.animate(
      { transform: [`translateX(${from}px)`, `translateX(${to})`] },
      { duration, easing: style.getPropertyValue("--motion-ease-enter").trim() },
    );
  }

  override render() {
    return <div ref={this.box} className="progress-bar-window"><div className="progress-bar-fill" /></div>;
  }
}
