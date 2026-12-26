import type { Rgb } from "./css-colors.ts";
import { driftFragment, driftVertex } from "./drift.shaders.ts";
import { link, pixelRatio } from "./program.ts";

export interface DriftRenderer {
  readonly canvas: HTMLCanvasElement;
  setColors(colors: readonly Rgb[]): void;
  /** CSS pixels. Clears the canvas, so draw again after it. */
  setSize(width: number, height: number): void;
  /** `phase`: the place in the round, 0 to 1. */
  draw(phase: number): void;
  /** Frees everything. Safe to call twice. */
  destroy(): void;
}

/** Colors that flow into each other. Returns null when WebGL2 does not work. */
export function createDrift(onLost: () => void): DriftRenderer | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const listening = new AbortController();
  let program: WebGLProgram | null = null;
  const points = gl.createVertexArray();
  const destroy = () => {
    listening.abort();
    gl.deleteProgram(program);
    gl.deleteVertexArray(points);
    // Browsers allow only a few contexts, so give this one back now.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
  try {
    program = link(gl, driftVertex, driftFragment);
  } catch {
    destroy();
    return null;
  }
  gl.useProgram(program);
  gl.bindVertexArray(points);
  const phaseAt = gl.getUniformLocation(program, "u_phase");
  const colorsAt = gl.getUniformLocation(program, "u_colors");
  canvas.addEventListener("webglcontextlost", onLost, { signal: listening.signal });

  return {
    canvas,
    setColors: (colors) => gl.uniform3fv(colorsAt, colors.flat()),
    setSize(width, height) {
      const ratio = pixelRatio();
      canvas.width = Math.max(Math.round(width * ratio), 1);
      canvas.height = Math.max(Math.round(height * ratio), 1);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(phase) {
      gl.uniform1f(phaseAt, phase);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy,
  };
}
