// The glass engine's own picture: a night sea with a headline, and a lens that bends both.
precision highp float;
uniform vec2 uSize; // the canvas, in pixels
uniform vec2 uLens; // the middle of the lens, y down
uniform float uTime;
uniform float uSide; // the size of the lens
uniform float uMode; // 0 lite, 1 balanced, 2 ultra
uniform sampler2D uWords;
out vec4 pixel;

float swell(float x, float i) {
  return sin(x * (2.1 + i * .37) + uTime * (.16 + .05 * i) + i * 1.9) * .024 +
         sin(x * (4.3 + i * .61) - uTime * (.11 + .04 * i) + i * 3.1) * .010;
}
vec3 scene(vec2 p) { // p in pixels, y down
  vec2 q = p / uSize.y;
  float ax = uSize.x / uSize.y;
  vec3 col = mix(oklch(0.175, 0.046, 283.0), oklch(0.324, 0.122, 292.5), smoothstep(0., .62, q.y));
  float nr = step(ax, 1.);
  vec2 mo = vec2(ax * mix(.70, .60, nr), mix(.40, .47, nr));
  float md = length(q - mo) * mix(1., 1.55, nr);
  col = mix(col, oklch(0.444, 0.144, 295.3), smoothstep(.46, .455, md) * .55);
  col = mix(col, oklch(0.611, 0.125, 313.8), smoothstep(.34, .335, md) * .55);
  col = mix(col, oklch(0.934, 0.060, 79.5), smoothstep(.232, .228, md));
  vec2 st = floor(p / 34.);
  float h = fract(sin(dot(st, vec2(12.99, 78.23))) * 43758.5);
  vec2 so = (fract(vec2(h * 7., h * 13.)) * .7 + .15) * 34.;
  col += step(.955, h) * smoothstep(2.1, .4, length(p - st * 34. - so)) * step(q.y, .55) *
         step(.35, md);
  for (int k = 0; k < 8; k++) {
    float i = float(k);
    float yy = .545 + i * .058 + i * i * .0012 + swell(q.x * 1.35, i);
    float d = q.y - yy;
    vec3 a = mix(oklch(0.517, 0.183, 281.6), oklch(0.184, 0.075, 270.9), i / 7.6);
    a = mix(a, oklch(0.527, 0.147, 253.8), .55 * step(.5, fract(i * .5 + .25)));
    float gl =
        exp(-pow((q.x - mo.x + sin(q.y * 90. + uTime * .9 + i) * .012) / (.075 + .05 * i / 7.),
                 2.)) *
        (1. - i * .095);
    a = mix(
        a, oklch(0.878, 0.088, 66.3),
        gl * .86 *
            smoothstep(.30, .42,
                       abs(fract(q.y * 30. + i * .37 + .14 * sin(q.x * 22. + uTime)) - .5) * 2.));
    col = mix(col, a, smoothstep(-.0012, .0012, d));
    col = mix(col, oklch(0.918, 0.051, 307.8) * .9, smoothstep(.0034, .0012, abs(d)) * .55);
  }
  float tx = texture(uWords, p / uSize).a;
  return mix(col, oklch(0.985, 0.009, 304.2), tx);
}
float box(vec2 p, float b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
vec3 soft(vec2 p, float r) {
  vec3 a = vec3(0.);
  float n = uMode > 1.5 ? 14. : 8.;
  for (float i = 0.; i < 14.; i++) {
    if (i >= n) break;
    float an = i * 2.39996, ra = sqrt((i + .5) / n) * r;
    a += scene(p + vec2(cos(an), sin(an)) * ra);
  }
  return a / n;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 q = p - uLens;
  float b = uSide * .5, r = uSide * .29;
  float d = box(q, b, r);
  vec3 col = scene(p);
  col *=
      1. - .34 * exp(-max(box(q - vec2(0., uSide * .07), b, r), 0.) / (uSide * .10)) * step(0., d);
  if (d < 1.) {
    vec2 e = vec2(1., 0.);
    vec2 n = normalize(
        vec2(box(q + e.xy, b, r) - box(q - e.xy, b, r), box(q + e.yx, b, r) - box(q - e.yx, b, r)) +
        1e-5);
    float bz = uSide * (uMode > .5 ? .25 : .04);
    float t = clamp(-d / bz, 0., 1.);
    float k = 1. - sqrt(1. - (1. - t) * (1. - t));
    vec3 gc;
    if (uMode < .5) {
      gc = soft(p, uSide * .045);
      gc = mix(gc, vec3(1.), .16);
    } else {
      float am = uSide * .52;
      vec2 z = uLens + q * .86;
      if (uMode < 1.5) {
        gc = soft(z - n * k * am, uSide * .006);
      } else {
        float ds = .10 + .16 * k;
        gc = vec3(soft(z - n * k * am * (1. - ds), uSide * .004).r,
                  soft(z - n * k * am, uSide * .004).g,
                  soft(z - n * k * am * (1. + ds), uSide * .004).b);
      }
      gc = mix(gc, vec3(1.), .05);
    }
    vec2 li = normalize(vec2(-.6, -.8));
    float ed = smoothstep(2.2, 0., abs(d + 1.6));
    float f = pow(abs(dot(n, li)), 2.2);
    gc += ed * (.10 + .8 * f) + (1. - t) * (1. - t) * .20 * max(dot(n, li), 0.) * step(.5, uMode);
    if (uMode > 1.5) {
      float a = atan(n.y, n.x);
      gc += .17 * k * (.5 + .5 * cos(a * 3. + vec3(0., 2.1, 4.2) + t * 5.)) * smoothstep(1., .1, t);
    }
    col = mix(col, gc, smoothstep(1., -1., d));
  }
  pixel = vec4(col, 1.);
}
