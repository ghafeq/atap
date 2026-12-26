import { Component, type ReactNode } from "react";

interface AroundUpdateProps {
  readonly version: string;
  /** Runs just before the page changes. What it returns runs just after. */
  readonly before: () => (() => void) | undefined;
  readonly children: ReactNode;
}

/** A class, because hooks cannot read the page right before it changes. */
export class AroundUpdate extends Component<AroundUpdateProps> {
  override getSnapshotBeforeUpdate(previous: AroundUpdateProps) {
    return previous.version === this.props.version ? null : (this.props.before() ?? null);
  }

  override componentDidUpdate(_props: AroundUpdateProps, _state: unknown, after: (() => void) | null) {
    after?.();
  }

  override render() {
    return this.props.children;
  }
}
