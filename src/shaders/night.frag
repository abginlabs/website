// The glass engine's own picture: a night sea with a headline. It is painted once per frame, and the lens in glass.frag
// reads it as often as it likes.
precision highp float;
uniform vec2 uSize; // the canvas, in pixels
uniform float uTime;
uniform sampler2D uWords;
out vec4 pixel;

float swell(float x, float i) {
  return sin(x * (2.1 + i * .37) + uTime * (.16 + .05 * i) + i * 1.9) * .024 +
         sin(x * (4.3 + i * .61) - uTime * (.11 + .04 * i) + i * 3.1) * .010;
}
vec2 moon() {
  float ax = uSize.x / uSize.y;
  float nr = step(ax, 1.);
  return vec2(ax * mix(.70, .60, nr), mix(.40, .47, nr));
}
vec3 sky(vec2 p, vec2 q) {
  vec3 col = mix(oklch(0.175, 0.046, 283.0), oklch(0.324, 0.122, 292.5), smoothstep(0., .62, q.y));
  float md = length(q - moon()) * mix(1., 1.55, step(uSize.x / uSize.y, 1.));
  col = mix(col, oklch(0.444, 0.144, 295.3), smoothstep(.46, .455, md) * .55);
  col = mix(col, oklch(0.611, 0.125, 313.8), smoothstep(.34, .335, md) * .55);
  col = mix(col, oklch(0.934, 0.060, 79.5), smoothstep(.232, .228, md));
  vec2 st = floor(p / 34.);
  float h = fract(sin(dot(st, vec2(12.99, 78.23))) * 43758.5);
  vec2 so = (fract(vec2(h * 7., h * 13.)) * .7 + .15) * 34.;
  return col + step(.955, h) * smoothstep(2.1, .4, length(p - st * 34. - so)) * step(q.y, .55) *
                   step(.35, md);
}
vec3 wave(vec2 q, float i) {
  vec3 a = mix(oklch(0.517, 0.183, 281.6), oklch(0.184, 0.075, 270.9), i / 7.6);
  a = mix(a, oklch(0.527, 0.147, 253.8), .55 * step(.5, fract(i * .5 + .25)));
  float gl =
      exp(-pow((q.x - moon().x + sin(q.y * 90. + uTime * .9 + i) * .012) / (.075 + .05 * i / 7.),
               2.)) *
      (1. - i * .095);
  return mix(
      a, oklch(0.878, 0.088, 66.3),
      gl * .86 *
          smoothstep(.30, .42,
                     abs(fract(q.y * 30. + i * .37 + .14 * sin(q.x * 22. + uTime)) - .5) * 2.));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y); // y down
  vec2 q = p / uSize.y;
  vec3 col = vec3(0.);
  float open = 1.; // how much of what lies behind still shows
  // From the nearest wave to the farthest. A pixel stops at the first wave that covers it.
  for (int k = 7; k >= 0 && open > 0.; k--) {
    float i = float(k);
    float d = q.y - (.545 + i * .058 + i * i * .0012);
    if (d < -.0375) continue;
    if (d < .0375) d -= swell(q.x * 1.35, i);
    float crest = smoothstep(.0034, .0012, abs(d)) * .55;
    col += open * crest * oklch(0.918, 0.051, 307.8) * .9;
    open *= 1. - crest;
    float sea = smoothstep(-.0012, .0012, d);
    if (sea > 0.) col += open * sea * wave(q, i);
    open *= 1. - sea;
  }
  if (open > 0.) col += open * sky(p, q);
  pixel = vec4(mix(col, oklch(0.985, 0.009, 304.2), texture(uWords, p / uSize).a), 1.);
}
