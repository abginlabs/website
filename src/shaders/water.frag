// The pool with a word on the bottom. Rough water breaks the word up; when it is still, it is
// glass.
precision highp float;
uniform vec2 uSize; // the canvas, in pixels
uniform float uTime;
uniform float uRough;
uniform float uStill;   // 1 when the water has settled
uniform vec3 uRings[8]; // where and when the pointer touched the water
uniform sampler2D uWord;
out vec4 pixel;

float waves(vec2 q) {
  float v = 0.;
  vec2 p = q * 3.1;
  float a = .5;
  for (int i = 0; i < 5; i++) {
    float k = float(i);
    vec2 d = vec2(cos(k * 2.3 + .6), sin(k * 2.3 + .6));
    v += a * sin(dot(p, d) * 1.35 + uTime * (.55 + .13 * k) +
                 1.2 * sin(dot(p, d.yx) * .7 + uTime * .25 + k));
    p *= 1.62;
    a *= .56;
  }
  return v * uRough;
}
float rings(vec2 q) {
  float v = 0.;
  for (int i = 0; i < 8; i++) {
    float t = uTime - uRings[i].z;
    if (t < 0. || t > 3.2) continue;
    float d = length(q - uRings[i].xy);
    float w = d - t * .34;
    v += sin(w * 62.) * exp(-w * w * 170.) * exp(-t * 1.25) * .34;
  }
  return v;
}
float surface(vec2 q) {
  return waves(q) + rings(q);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 q = p / uSize.x * 1.7;
  float e = .004;
  float z = surface(q);
  vec2 n = vec2(surface(q + vec2(e, 0.)) - z, surface(q + vec2(0., e)) - z) / e;
  vec2 uv = p / uSize;
  float y = uv.y;
  vec3 deep = mix(oklch(0.846, 0.066, 225.2), oklch(0.736, 0.106, 239.6), smoothstep(0., .42, y));
  deep = mix(deep, oklch(0.922, 0.031, 265.5), smoothstep(.52, .86, y));
  deep = mix(oklch(0.943, 0.015, 252.1), deep, smoothstep(0., .10, y));
  vec2 r = n * .0075;
  vec2 c = q + n * .05;
  float ca = 0.;
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    vec2 w = c * (5. + k * 2.6) + k * 4.;
    w += .9 * vec2(sin(w.y * 1.1 + uTime * .5 + k), cos(w.x * 1.2 - uTime * .42 + k * 2.));
    ca += pow(1. - abs(sin(w.x + sin(w.y * .8 + uTime * .2)) * cos(w.y)), 5.);
  }
  vec3 col = deep + oklch(0.947, 0.032, 229.2) * ca * .085 * (.25 + .75 * min(uRough * 1.5, 1.)) *
                        smoothstep(1., .6, y);
  float sh = 0.;
  for (int i = 0; i < 10; i++) {
    float an = float(i) * 2.4;
    vec2 off = vec2(cos(an), sin(an)) * sqrt(float(i) / 10.) * .011;
    sh += texture(uWord, uv + r * 1.7 + vec2(-.010, -.020) + off).a;
  }
  col *= 1. - .20 * sh / 10.;
  float tr = texture(uWord, uv + r * 1.10).a, tg = texture(uWord, uv + r).a,
        tb = texture(uWord, uv + r * .90).a;
  vec3 inkc = mix(oklch(0.332, 0.158, 275.7), oklch(0.467, 0.128, 250.6),
                  smoothstep(.1, .5, y) + n.x * .05);
  vec3 m = vec3(tr, tg, tb);
  float rim = clamp(tg - texture(uWord, uv + r + vec2(.0016, .0030)).a, 0., 1.);
  float rim2 = clamp(tg - texture(uWord, uv + r - vec2(.0016, .0030)).a, 0., 1.);
  col = mix(col, inkc, m);
  col += rim * oklch(0.784, 0.089, 266.2) * .95;
  col += rim2 * oklch(0.615, 0.108, 240.9) * .5;
  vec3 N = normalize(vec3(-n * .55, 1.)), L = normalize(vec3(-.45, -.62, .72));
  float sp = pow(max(dot(reflect(-L, N), vec3(0., 0., 1.)), 0.), 46.);
  col += sp * .34 * oklch(0.978, 0.025, 87.5);
  col += clamp(dot(n, vec2(-.5, -.8)), -1., 1.) * .045;
  float g1 = uv.x * 1.15 + uv.y * .62;
  float sheen = smoothstep(.62, .66, g1) * smoothstep(.86, .80, g1) * .12 +
                smoothstep(.90, .905, g1) * smoothstep(.94, .935, g1) * .16;
  col += sheen * uStill * smoothstep(.75, .45, y);
  pixel = vec4(col, 1.);
}
