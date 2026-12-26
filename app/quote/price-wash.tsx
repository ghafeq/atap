import "./price-wash.css";

/**
 * Soft colours behind the words of the price card. They go around once and then rest, so nobody needs a Pause button.
 * A new price also sends one wash of colour down the card. Give it a new `key` for each price.
 */
export function PriceWash({ isNew }: { isNew: boolean }) {
  return (
    <div className="price-wash" aria-hidden="true">
      <div className="price-wash-orbit" />
      {isNew && <div className="price-wash-sweep" />}
    </div>
  );
}
