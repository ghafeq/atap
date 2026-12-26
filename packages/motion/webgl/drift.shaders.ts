/** One triangle that covers the canvas. It needs no buffers. */
export const driftVertex = `#version 300 es
out vec2 v_place; // -1 to 1 across the shape

void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  v_place = corner * 2.0 - 1.0;
  gl_Position = vec4(v_place, 0.0, 1.0);
}
`;

export const driftFragment = `#version 300 es
precision highp float;

uniform float u_phase;     // place in the round, 0 to 1
uniform vec3 u_colors[3];

in vec2 v_place;
out vec4 color;

const float ROUND = 6.2831853;

void main() {
  // Whole turns only, so the end of the round matches its start.
  float turn = u_phase * ROUND;

  // Glass bends what is behind it more and more towards the edge.
  vec2 p = v_place * (1.0 - 0.3 * dot(v_place, v_place) * 0.5);
  p += 0.22 * vec2(sin(p.y * 2.6 + turn), cos(p.x * 2.2 - turn));

  // Each color has a soft center that travels around the shape. The weights
  // always add up to one, so the amount of color stays the same.
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    float start = float(i) / 3.0 * ROUND;
    vec2 center = 0.62 * vec2(cos(start + turn), sin(start + turn));
    center += 0.2 * vec2(cos(start - turn * 2.0), sin(start * 2.0 + turn));
    vec2 away = p - center;
    float weight = exp(-2.6 * dot(away, away));
    // Squares are close to real light, so blends do not turn gray.
    sum += u_colors[i] * u_colors[i] * weight;
    total += weight;
  }
  vec3 mixed = sqrt(sum / total);

  // A trace of noise, too small to see, hides bands.
  float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  color = vec4(mixed + (noise - 0.5) / 255.0, 1.0);
}
`;
