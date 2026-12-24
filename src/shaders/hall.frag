// The hall: six arches, one for each style, standing in still water with the sun behind them. Every
// pixel sends one ray through the arches, and one more from the water.
precision highp float;
uniform vec2 uSize;    // the canvas, in pixels
uniform vec2 uAnchor;  // the middle of the door and the waterline, in pixels, y down
uniform float uUnit;   // pixels in one unit of the hall
uniform float uPixel;  // the size of one pixel, in units
uniform float uHeight; // how tall the straight part of the first arch is
uniform float uEye;    // how high the eye is
uniform float uTime;
uniform float uWalk; // 0 outside the first arch, 1 behind the last one
uniform float uNight;
uniform vec2 uLook;     // the pointer moves the eye a little
uniform vec3 uPaint[7]; // the color of each arch; the first is the wall of the page
uniform vec3 uSkyTop, uSkyMiddle, uSkyLow, uSun, uRoomLight, uSunLight, uWater, uHaze;
uniform vec4 uSunPlace; // sun x and y, its radius, and the height of the moon
out vec4 pixel;

// How far the eye stands from the first arch, and the depth, thickness and half width of each arch.
const float DISTANCE = 3.3;
const float DEPTH[8] = float[8](0., .36, .88, 1.48, 2.16, 2.94, 3.82, 99.);
const float THICK[7] = float[7](.09, .13, .16, .18, .21, .25, .34);
const float WIDE[7] = float[7](1., .955, .925, .895, .87, .845, .79);
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x),
             f.y);
}
float cloud(vec2 p) {
  return noise(p) * .5 + noise(p * 2.03 + 7.) * .3 + noise(p * 4.1 + 3.) * .2;
}
// a Persian arch: straight, then a tight curve, then an almost straight line to the point. x is the
// distance, yz the way out
vec3 arch(vec2 p, int i) {
  float w = WIDE[i], sx = p.x < 0. ? -1. : 1.;
  p.x = abs(p.x);
  const vec2 n = vec2(.7431, .6691);
  float r = .56 * w, r2 = 2.3 * w;
  vec2 c = vec2(w - r, uHeight - .03 * float(i));
  vec2 q = p - c;
  if (q.y < 0.) return vec3(p.x - w, sx, 0.);
  if (q.x * n.y > q.y * n.x) {
    float l = length(q);
    vec2 u = q / max(l, 1e-4);
    return vec3(l - r, u.x * sx, u.y);
  }
  q = p - (c - n * (r2 - r));
  float l = length(q);
  vec2 u = q / l;
  return vec3(l - r2, u.x * sx, u.y);
}
// how far along the arch, from the water up to the point
float along(vec2 p, int i) {
  float w = WIDE[i];
  p.x = abs(p.x);
  return p.y + (w - min(p.x, w)) * .55;
}
vec3 sky(vec3 rd) {
  vec2 q = rd.xy / max(rd.z, .02);
  float e = q.y;
  vec3 c = mix(uSkyLow, uSkyMiddle, smoothstep(.0, .095, e));
  c = mix(c, uSkyTop, smoothstep(.07, .30, e));
  float d = length(q - uSunPlace.xy), r = uSunPlace.z;
  float aa = uPixel * .36, dy = 1. - uNight * .85;
  c = mix(c, mix(c, uSkyLow * 1.03, .45), smoothstep(r * 3.0 + aa, r * 3.0 - aa, d) * dy);
  c = mix(c, mix(c, uSkyLow * 1.08, .70), smoothstep(r * 1.9 + aa, r * 1.9 - aa, d) * dy);
  c = mix(c, uSun * mix(1.30, .96, smoothstep(-r, r, uSunPlace.y - e)),
          smoothstep(r + aa, r - aa, d));
  vec2 m = q - vec2(.012, uSunPlace.w);
  float md = length(m) / r;
  float ma = aa / r;
  float moon = smoothstep(.95 + ma, .95 - ma, md) *
               smoothstep(.82 - ma, .82 + ma, length(m / r - vec2(.40, .20)));
  c += uNight * exp(-md * .9) * uSkyLow * .8;
  c = mix(c, light(0.969, 0.032, 84.4) * 1.1, moon * smoothstep(.45, .7, uNight));
  vec2 st = q * 110.;
  vec2 id = floor(st);
  float h = hash(id);
  vec2 f = fract(st) - .2 - .6 * vec2(hash(id + 3.), hash(id + 9.));
  c += uNight * step(.88, h) * smoothstep(.12, .0, length(f)) * smoothstep(.02, .08, e) *
       (.5 + .5 * sin(uTime * 1.3 + h * 90.)) * .9;
  float cl = smoothstep(.50, .60, cloud(vec2(q.x * 4. + uTime * .008, q.y * 44.))) *
             smoothstep(.012, .03, e) * smoothstep(.17, .07, e);
  c = mix(c, mix(uSkyMiddle, uSun, .55), cl * .42 * dy);
  float hl =
      .008 + .011 * cloud(vec2(q.x * 9. + 4., 0.)) + .013 * exp(-pow((abs(q.x) - .105) / .035, 2.));
  c = mix(c, mix(uSkyMiddle, uWater, .55), smoothstep(aa, -aa, e - hl));
  hl = .003 + .010 * cloud(vec2(q.x * 15. + 9., 2.)) * smoothstep(.0, .09, abs(q.x));
  c = mix(c, mix(uSkyMiddle * .75, uWater, .80), smoothstep(aa, -aa, e - hl));
  return c;
}
float caustics(vec2 p) {
  float v = 0.;
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 w = p * (3.2 + k * 1.7) + k * 4.;
    w += .9 * vec2(sin(w.y * 1.1 + uTime * .55 + k), cos(w.x * 1.2 - uTime * .45 + k * 2.));
    v += pow(1. - abs(sin(w.x + sin(w.y * .8 + uTime * .25)) * cos(w.y * .9)), 6.);
  }
  return v;
}
vec3 dark(float o) {
  return mix(light(0.749, 0.071, 309.9), vec3(1.), o);
}
vec3 room(vec3 d) {
  float y = d.y;
  vec3 c = mix(uWater * 1.1, uSkyMiddle * .95, smoothstep(-.35, .05, y));
  c = mix(c, uRoomLight * 1.04, smoothstep(.02, .42, y));
  c = mix(c, uSkyTop * .62, smoothstep(.50, .62, y) * smoothstep(.95, .70, y));
  c = mix(c, mix(uWater, uSkyTop, .4) * .35, smoothstep(.10, .02, abs(y + .10)) * .8);
  c += uSunLight * 1.0 * pow(max(d.z, 0.), 3.);
  return c;
}
vec3 bevel(float d, vec2 g, float r) {
  float x = 1. - clamp(d / r, 0., 1.);
  return normalize(vec3(-g * x, -sqrt(max(1. - x * x, 0.)) - 1e-3));
}
const vec3 LAMP = vec3(-.396, .594, -.700);
vec3 shade(int i, int m, vec3 p, float d, vec2 g, bool rev, float dz, vec3 rd, float ds) {
  vec3 b = uPaint[i];
  vec3 toS = normalize(vec3(-p.x * 1.1, .95 - p.y, 1.3));
  vec3 n = rev ? normalize(vec3(-g, 0.)) : vec3(0, 0, -1);
  float o = 1.;
  if (i > 0 && !rev) {
    float dp = arch(p.xy, i - 1).x;
    o = smoothstep(.13, -.20, dp);
    o = .25 + .75 * o;
  }
  vec3 occ = dark(o);
  float back = rev ? .30 + .70 * dz : 0.;
  float s = along(p.xy, i);
  float sl = max(dot(n, toS), 0.);
  vec3 c;
  float ca =
      caustics(rev ? vec2(s * 1.3, p.z * 2.2) : p.xy * vec2(1.2, 1.6)) * smoothstep(1.5, .0, p.y);
  vec3 glow = uSunLight * (rev ? ca * .42 * (.3 + .7 * back) : ca * .10);
  if (m == 0) { // plain paper, cut clean, a stack of thin sheets in the cut
    if (!rev) {
      float st = floor(clamp(d / .036, 0., 3.));
      float fr = d / .036 - st;
      c = b * uRoomLight * occ * mix(vec3(1.), light(0.983, 0.007, 313.4), st);
      if (st > 0.) {
        c *= dark(.62 + .38 * smoothstep(0., .75, fr));
      }
      c += uRoomLight * .10 * smoothstep(1. - uPixel * ds * 40., 1., fr) * step(st, 2.);
      c += b * uSunLight * .10 * exp(-d * 9.);
    } else
      c = b * (uRoomLight * .40 + uSunLight * (.35 + .8 * sl) * back) *
          (.94 + .06 * step(.5, fract(dz * 5.)));
  } else if (m == 1) { // soft plastic: one skin pressed in and out
    float r = .10;
    if (!rev) {
      n = bevel(d, g, r);
      float k = smoothstep(.115, .135, d) * (1. - smoothstep(.135, .160, d)) -
                smoothstep(.190, .215, d) * (1. - smoothstep(.215, .240, d));
      n = normalize(n + vec3(g * k * 1.9, 0.));
      float f = dot(n, LAMP);
      c = b * uRoomLight * mix(light(0.825, 0.041, 311.1), vec3(1.06), smoothstep(.05, .95, f)) *
          occ;
      c += uRoomLight * .16 * smoothstep(.80, 1., f);
      c += b * uSunLight * .25 * exp(-d * 8.);
    } else
      c = b * (uRoomLight * .44 + uSunLight * (.30 + .8 * sl) * back);
  } else if (m == 2) { // clay: fat, soft, a little uneven
    float r = .20;
    float u = cloud(vec2(s * 2.6, d * 5. + float(i) * 4.));
    if (!rev) {
      n = bevel(d + u * .03, g, r);
      float grain = noise(vec2(s * 26., d * 30.));
      n.xy += (vec2(u, cloud(vec2(s * 2.6 + 9., d * 5.))) - .5) * .26 + (grain - .5) * .05;
      n = normalize(n);
      float f = dot(n, LAMP);
      c = b * uRoomLight * mix(light(0.770, 0.055, 318.4), vec3(1.08), smoothstep(-.1, .95, f)) *
          occ;
      c += uRoomLight * .16 * pow(max(dot(reflect(rd, n), LAMP), 0.), 7.) * o;
      c += b * uSunLight * .32 * exp(-d * 7.);
    } else
      c = b * (uRoomLight * .40 + uSunLight * (.34 + .85 * sl) * back) * (.95 + .10 * u);
  } else if (m == 3) { // steel, brushed along the arch
    float br =
        noise(vec2(s * 3., d * 240. + float(i) * 30.)) * .6 + noise(vec2(s * 7., d * 560.)) * .4;
    float fade = smoothstep(.034, .006, uPixel * ds);
    if (!rev) {
      n = bevel(d, g, .036);
      float gv = smoothstep(.010, 0., abs(d - .170)) - smoothstep(.010, 0., abs(d - .186));
      n.xy += g * gv * .7;
      n.xy += (br - .5) * .16 * fade;
      n = normalize(n);
      vec3 rf = reflect(rd, n);
      rf.y += g.y * .25 + .34 * sin(s * 2.7 + .6) + .10 * sin(s * 7.1) - .02;
      rf.x += g.x * .3;
      rf.z *= .55;
      c = room(normalize(rf)) * b * 1.12 * (.90 + .20 * (br - .5) * fade) * occ;
      float k = .56;
      float a = s / k;
      float cs = (floor(a) + .5) * k;
      vec2 sc = vec2(s - cs, d - .105);
      float rr = length(sc);
      float an = atan(sc.y, sc.x) + floor(a) * 1.7;
      float sm = smoothstep(.034 + uPixel * ds, .034 - uPixel * ds, rr);
      vec3 sw = uRoomLight * (.70 + .30 * sin(an * 2. + .8));
      sw *= 1. - .72 * smoothstep(.0065 + uPixel * ds, .0045,
                                  abs(sin(floor(a) * 2.1) * sc.x + cos(floor(a) * 2.1) * sc.y));
      c *= mix(vec3(1.), light(0.771, 0.049, 304.7), smoothstep(.056, .034, rr) * (1. - sm));
      c = mix(c, sw * occ, sm);
      c += uSunLight * .30 * exp(-d * 14.);
    } else {
      n.xy += (br - .5) * .10;
      vec3 rf = reflect(rd, normalize(n));
      c = room(normalize(rf)) * b * (.55 + .45 * back) + uSunLight * .62 * back * (.3 + sl);
    }
  } else if (m == 4) { // jelly: deep, wet, lit from inside
    float r = .16;
    float wob = sin(s * 5. + uTime * 1.1) * .005;
    vec3 lit = mix(b, vec3(1.), .22) * 1.15, deep = b * b * .95 + b * .16;
    if (!rev) {
      float dd = d + wob;
      n = bevel(dd, g, r);
      c = mix(deep, lit, exp(-dd * 7.5) * .95) *
          (uRoomLight * .62 + uSunLight * .50 * exp(-dd * 4.)) * mix(vec3(1.), occ, .7);
      float hl = smoothstep(.84, .93, dot(reflect(rd, n), LAMP));
      c = mix(c, uRoomLight * 1.02, hl * .86);
      c += lit * .34 * smoothstep(.020, .0, abs(dd - .150));
      c += (lit * uSunLight * .6 + uRoomLight * .14) * smoothstep(.022, .0, abs(dd - .014));
      vec2 bc = vec2(s * 5.5, d * 7.);
      vec2 bi = floor(bc);
      float bh = hash(bi + float(i));
      float bd = length(fract(bc) - .5);
      c += step(.80, bh) * (smoothstep(.16, .12, bd) - smoothstep(.12, .06, bd)) * lit * .38;
    } else
      c = lit * (uRoomLight * .36 + uSunLight * (.70 + .5 * sl) * back) +
          uRoomLight * .25 * pow(max(dot(reflect(rd, n), LAMP), 0.), 8.);
  } else
    c = b * (uRoomLight * .3 + uSunLight * .7 * back);
  return c + glow * b;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 q = vec2(px.x - uAnchor.x, uAnchor.y - px.y) / uUnit;
  float walk = uWalk * (DEPTH[6] + THICK[6] + DISTANCE + .4);
  vec3 ro = vec3(uLook.x * .30, uEye + uLook.y * .16, -DISTANCE);
  vec3 rd = normalize(vec3(q, 0.) - ro);
  ro.z += walk;
  ro.x *= 1. - uWalk;
  ro.y = mix(ro.y, uEye, uWalk);
  vec3 col = vec3(0.), thr = vec3(1.);
  float far = 0.;
  float wetEdge = 0.;
  // First find what the ray meets, then paint it once at the end. Painting inside the loops looks simpler, but Direct3D
  // then needs seconds to prepare the shader, and it left the water behind the last arch without a reflection.
  int hit = -1;     // the arch it meets, 7 for the sky
  bool cut = false; // it meets the thickness of the arch, not the front
  vec3 p, a;        // where, and how far inside the edge
  float t = 0.;
  for (int b = 0; b < 2; b++) {
    float tw = rd.y < -1e-4 ? -ro.y / rd.y : 1e5;
    hit = -1;
    cut = false;
    float end = 0.;
    for (int i = 0; i < 7; i++) {
      float zf = DEPTH[i], zb = zf + THICK[i];
      if (ro.z >= zb - 1e-4) continue;
      t = max((zf - ro.z) / rd.z, 0.);
      if (t > tw) break;
      p = ro + rd * t;
      a = arch(p.xy, i);
      if (ro.z < zf && a.x > 0.) {
        hit = i;
        break;
      }
      float t2 = (zb - ro.z) / rd.z;
      end = min(t2, tw);
      if (arch((ro + rd * end).xy, i).x > 0.) {
        hit = i;
        cut = true;
        break;
      }
      if (t2 > tw) break;
    }
    if (cut) {
      for (int k = 0; k < 7; k++) {
        float md = .5 * (t + end);
        if (arch((ro + rd * md).xy, hit).x > 0.)
          end = md;
        else
          t = md;
      }
      p = ro + rd * t;
      a = arch(p.xy, hit);
    }
    if (hit >= 0 && hit < 6) break;
    if (hit == 6) { // glass: bend the way, keep a little light on the edge, go on
      if (cut) {
        float dz = (p.z - DEPTH[6]) / THICK[6];
        col += thr * (uRoomLight * .10 + uSunLight * .42 * dz * dz +
                      uRoomLight * .30 * smoothstep(.10, .0, abs(dz - .92)));
        thr *= mix(vec3(1.), uPaint[6], .65) * .86;
        rd = normalize(rd + vec3(-a.yz * .10, 0.));
      } else {
        float ds = max((far + t) / DISTANCE, .05);
        float r = .13;
        vec3 n = bevel(a.x, a.yz, r);
        float x = 1. - clamp(a.x / r, 0., 1.);
        vec3 tint = mix(vec3(1.), uPaint[6], .62);
        float fr = pow(1. - max(dot(-rd, n), 0.), 3.);
        vec3 e = uRoomLight * (.045 + .30 * smoothstep(.90, .97, dot(reflect(rd, n), LAMP)));
        e += (uRoomLight * .34 + uSunLight * .45) *
             smoothstep(.012 + uPixel * ds, .0, abs(a.x - .006));
        e += uRoomLight * .16 * smoothstep(.010 + uPixel * ds, .0, abs(a.x - r));
        e += uSunLight * .30 * fr * x;
        float sh = fract((p.x + p.y * .8) * .9);
        e += uRoomLight * .07 * smoothstep(.30, .31, sh) * smoothstep(.52, .51, sh);
        vec3 occ = dark(.35 + .65 * smoothstep(.10, -.20, arch(p.xy, 5).x));
        col += thr * (e * occ + uPaint[6] * (uRoomLight * .20 + uSunLight * .10 * x) * occ);
        thr *= tint * mix(.66, .92, smoothstep(.0, .5, x)) * occ;
        rd = normalize(rd + vec3(a.yz * x * x * -.75, 0.));
      }
      far += t;
      ro = p + rd * 1e-3;
      tw = rd.y < -1e-4 ? -ro.y / rd.y : 1e5;
      ro.z = DEPTH[6] + THICK[6];
    }
    if (rd.y >= -1e-4 || b == 1) {
      hit = 7;
      break;
    }
    // water
    p = ro + rd * tw;
    far += tw;
    float am = .042 / (1. + far * .10);
    vec2 w = p.xz;
    vec2 g = vec2(0.);
    float f = 1.7, k = 1.;
    for (int j = 0; j < 5; j++) {
      float jj = float(j);
      vec2 d = vec2(sin(jj * 2.1 + .5) * .55, cos(jj * 1.3) * .5 + .75);
      float ph = dot(w, d) * f * 2.6 + uTime * (.5 + .22 * jj) + sin(w.x * f * .9 + jj) * 1.1;
      float ft = smoothstep(1.6, .3, f * 2.6 * uPixel * far * far * .55 / max(ro.y, .2));
      g += d * cos(ph) * k * ft;
      f *= 1.72;
      k *= .74;
    }
    vec3 n = normalize(vec3(g.x * am * .55, 1., g.y * am));
    float fr = mix(.24, .93, pow(1. - max(-rd.y, 0.), 4.));
    vec3 deep = uWater * (uRoomLight * .34 + .66 * mix(uRoomLight, uSunLight, .4));
    float out1 = smoothstep(.4, -.6, p.z);
    deep = mix(deep, mix(uWater * uRoomLight, uSkyTop * uRoomLight, .35) * 1.05, out1 * .8);
    // where the walls stand in it
    // They stand far enough apart that only one can be this near, and this low an arch is a straight wall.
    float near = 0.;
    int by = 0;
    for (int i = 0; i < 7; i++) {
      float inz =
          smoothstep(-.10, .0, p.z - DEPTH[i]) * smoothstep(.10, .0, p.z - DEPTH[i] - THICK[i]);
      if (inz > near) {
        near = inz;
        by = i;
      }
    }
    wetEdge = max(wetEdge, near * smoothstep(-.10, .0, abs(p.x) - WIDE[by]));
    col += thr * deep * (1. - fr) * (1. - .35 * wetEdge);
    thr *= fr * mix(vec3(1.), uWater * 1.6, .16);
    rd = reflect(rd, n);
    rd.y = max(rd.y, .004);
    rd = normalize(rd);
    if (rd.z < .05) {
      rd.z = .05;
      rd = normalize(rd);
    }
    ro = p + vec3(0., 1e-3, 0.);
  }
  if (hit == 7) {
    col += thr * sky(vec3(rd.x, abs(rd.y), rd.z));
  } else if (hit > 0) {
    float dz = cut ? (p.z - DEPTH[hit]) / THICK[hit] : 0.;
    float ds = cut ? 1. : max((far + t) / DISTANCE, .05);
    col += thr * (cut ? 1.25 : 1.) * shade(hit, hit - 1, p, cut ? 0. : a.x, a.yz, cut, dz, rd, ds);
  } else if (cut) { // the wall of the page, where the first arch is cut out of it
    float dz = (p.z - DEPTH[0]) / THICK[0];
    col += thr * uPaint[0] * (uRoomLight * .62 + uSunLight * .62 * (.3 + .7 * dz)) *
           mix(.8, 1., smoothstep(0., .3, p.y));
  } else { // the wall itself
    vec3 c = uPaint[0] * uRoomLight;
    c *= .90 + .10 * dot(bevel(a.x, a.yz, .02), LAMP) / .70;
    c = mix(c, c * mix(vec3(1.), uSunLight * 1.02, .62), exp(-a.x * 1.25) * .55);
    c += uSunLight * .05 * exp(-a.x * 5.);
    c *= 1. - .05 * cloud(p.xy * 3.) * .6;
    c *= mix(.93, 1., smoothstep(0., .5, p.y));
    c += uSunLight * .10 * caustics(p.xy * vec2(1.1, 1.7)) * smoothstep(.85, .0, p.y) *
         exp(-a.x * .9);
    col += thr * c;
  }
  // light hanging in the air
  vec2 sq = q - vec2(0., uEye) - uSunPlace.xy * DISTANCE;
  float gl = exp(-length(sq) * 1.55);
  col = mix(col, uHaze, gl * .20 * (1. - uNight * .6));
  col += uSunLight * .055 * exp(-length(sq) * .9) * (1. - uNight * .8);
  col = pow(max(col, 0.), vec3(1. / 2.2));
  col += (hash(px + fract(uTime)) - .5) * .010;
  pixel = vec4(col, 1.);
}
