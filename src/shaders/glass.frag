// The lens. It lies over the picture that night.frag painted, and bends it.
precision highp float;
uniform vec2 uSize; // the canvas, in pixels
uniform vec2 uLens; // the middle of the lens, y down
uniform float uSide; // the size of the lens
uniform float uMode; // 0 lite, 1 balanced, 2 ultra
uniform sampler2D uNight;
out vec4 pixel;

vec3 scene(vec2 p) { // p in pixels, y down
  return textureLod(uNight, vec2(p.x, uSize.y - p.y) / uSize, 0.).rgb;
}
float box(vec2 p, float b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
vec3 soft(vec2 p, float r) {
  vec3 a = vec3(0.);
  float n = uMode > 1.5 ? 14. : uMode > .5 ? 8. : 32.;
  for (float i = 0.; i < 32.; i++) {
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
