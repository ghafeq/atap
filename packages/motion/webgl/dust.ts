import { dust } from "../tokens.ts";
import { dustFragment, dustVertex } from "./dust.shaders.ts";
import { link, pixelRatio } from "./program.ts";

export interface DustRenderer {
  readonly canvas: HTMLCanvasElement;
  /** `progress`: 0 is the whole picture, 1 is gone. */
  draw(progress: number): void;
  /** Frees everything. Safe to call twice. */
  destroy(): void;
}

/**
 * Draws a picture as grains of dust. Returns null when this browser, picture
 * or size does not allow it, so the caller can use the CSS fallback.
 */
export function createDust(
  picture: HTMLImageElement,
  width: number,
  height: number,
  fit: string,
  onLost: () => void,
): DustRenderer | null {
  const ratio = pixelRatio();
  // Whole device pixels, so the grains cover the picture with no seams.
  const grain = Math.max(Math.round(dust.grain * ratio), 1);
  const columns = Math.ceil((width * ratio) / grain);
  const rows = Math.ceil((height * ratio) / grain);
  if (columns < 1 || rows < 1) return null;

  const canvas = document.createElement("canvas");
  canvas.width = columns * grain;
  canvas.height = rows * grain;
  canvas.style.width = `${canvas.width / ratio}px`;
  canvas.style.height = `${canvas.height / ratio}px`;
  canvas.setAttribute("aria-hidden", "true");

  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;

  const listening = new AbortController();
  let program: WebGLProgram | null = null;
  let texture: WebGLTexture | null = null;
  let points: WebGLVertexArrayObject | null = null;
  const destroy = () => {
    listening.abort();
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
    gl.deleteVertexArray(points);
    // Browsers allow only a few contexts, so give this one back now.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };

  try {
    const largest = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const largestPoint = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] ?? 0;
    if (Math.max(canvas.width, canvas.height) > largest || grain > largestPoint) {
      throw new Error("Too large for this device");
    }
    program = link(gl, dustVertex, dustFragment);
    points = gl.createVertexArray();
    texture = gl.createTexture();
    const page = paint(picture, canvas.width, canvas.height, width * ratio, height * ratio, fit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // Throws when the picture is from a site that does not allow it.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
    }
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    }
  } catch {
    destroy();
    return null;
  }

  const uniform = (name: string) => gl.getUniformLocation(program as WebGLProgram, name);
  gl.useProgram(program);
  gl.bindVertexArray(points);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uniform("u_size"), canvas.width, canvas.height);
  gl.uniform1f(uniform("u_grain"), grain);
  gl.uniform1f(uniform("u_drift"), dust.drift * ratio);
  gl.uniform1i(uniform("u_picture"), 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const progressAt = uniform("u_progress");

  canvas.addEventListener("webglcontextlost", onLost, { signal: listening.signal });

  return {
    canvas,
    draw(progress) {
      gl.uniform1f(progressAt, progress);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, columns * rows);
    },
    destroy,
  };
}

/** Lays the picture out just as the browser does, in device pixels. */
function paint(
  picture: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  width: number,
  height: number,
  fit: string,
): HTMLCanvasElement {
  const page = document.createElement("canvas");
  page.width = canvasWidth;
  page.height = canvasHeight;
  const pen = page.getContext("2d");
  if (!pen) throw new Error("No 2D canvas");
  let [w, h] = [width, height];
  if (fit === "cover" || fit === "contain") {
    const across = width / picture.naturalWidth;
    const down = height / picture.naturalHeight;
    const scale = fit === "cover" ? Math.max(across, down) : Math.min(across, down);
    [w, h] = [picture.naturalWidth * scale, picture.naturalHeight * scale];
  }
  pen.beginPath();
  pen.rect(0, 0, width, height);
  pen.clip();
  pen.imageSmoothingQuality = "high";
  pen.drawImage(picture, (width - w) / 2, (height - h) / 2, w, h);
  return page;
}
