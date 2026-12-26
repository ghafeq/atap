/**
 * True while one of these elements still shows a CSS transition. A change with
 * no length of its own, such as hiding at the end, has nothing to see.
 *
 * Ask before the page changes. Afterwards the old motion may already be gone.
 */
export const isMoving = (elements: Iterable<Element>): boolean =>
  [...elements].some((element) =>
    element
      .getAnimations?.()
      .some((animation) => Number(animation.effect?.getComputedTiming().duration) > 0),
  );
