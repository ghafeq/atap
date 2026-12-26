/** Red, green and blue, from 0 to 1. */
export type Rgb = readonly [number, number, number];

/** What an unreadable color becomes. The same as `initial-value` in components/loop.css. */
const UNREADABLE = "gray";

let pen: CanvasRenderingContext2D | null | undefined;

/**
 * Turns any CSS color into the numbers WebGL needs. The browser does the work:
 * it paints one pixel, and we read it back. So every format it knows works, and
 * colors a normal screen cannot show become the nearest one it can.
 *
 * The result is never see-through. A color it cannot read becomes gray.
 * `currentcolor` means nothing here, so replace it first.
 */
export function toRgb(color: string): Rgb {
  if (pen === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    pen = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!pen) return [0.5, 0.5, 0.5];
  // A canvas ignores a color it cannot read and keeps the one before.
  pen.fillStyle = UNREADABLE;
  pen.fillStyle = color;
  pen.fillStyle = `rgb(from ${color} r g b / 1)`; // Takes the transparency away.
  pen.clearRect(0, 0, 1, 1);
  pen.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0] = pen.getImageData(0, 0, 1, 1).data;
  return [red / 255, green / 255, blue / 255];
}
