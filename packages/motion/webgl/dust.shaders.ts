/**
 * One point per grain. There are no buffers: each grain works out its own
 * place from its number and `u_progress`, so the effect can run either way.
 */
export const dustVertex = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_size;      // canvas, in device pixels
uniform float u_grain;    // device pixels
uniform float u_drift;    // device pixels
uniform float u_progress; // 0 is the whole picture, 1 is gone

out vec2 v_middle;
out float v_alpha;

// How much later the corners start than the center.
const float SPREAD = 0.4;

vec2 random(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return vec2(v & 0xffffu) / 65535.0;
}

void main() {
  int columns = int(u_size.x / u_grain + 0.5);
  ivec2 cell = ivec2(gl_VertexID % columns, gl_VertexID / columns);
  vec2 middle = (vec2(cell) + 0.5) * u_grain;

  vec2 fromCenter = middle - u_size * 0.5;
  float away = length(fromCenter) / length(u_size * 0.5);
  float gone = clamp((u_progress - away * SPREAD) / (1.0 - SPREAD), 0.0, 1.0);

  vec2 chance = random(uvec2(cell));
  float angle = chance.x * 6.2831853;
  vec2 outward = fromCenter / max(length(fromCenter), 1.0);
  vec2 way = (outward + vec2(cos(angle), sin(angle))) * 0.5; // at most 1 long
  vec2 place = middle + way * u_drift * gone * (0.25 + 0.75 * chance.y);

  gl_Position = vec4(place / u_size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = u_grain * (1.0 - 0.75 * gone);
  v_middle = middle;
  v_alpha = 1.0 - gone;
}
`;

export const dustFragment = `#version 300 es
precision highp float;

uniform sampler2D u_picture;
uniform vec2 u_size;
uniform float u_grain;

in vec2 v_middle;
in float v_alpha;
out vec4 color;

void main() {
  vec2 pixel = v_middle + (gl_PointCoord - 0.5) * u_grain;
  color = texture(u_picture, pixel / u_size) * v_alpha;
}
`;
