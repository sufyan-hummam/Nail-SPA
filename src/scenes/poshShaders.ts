/*
  Adapted procedural GLSL shader family for Posh Nail Spa (Garner, NC).
  Zero external textures or HDRI dependencies.
  Tuned for a moody luxury cosmetic studio: warm ivory key softbox, brushed champagne fill,
  deep burgundy-rose rim light, velvet espresso ambient bounce, thin-film aurora/chrome
  interference, Beer-Lambert crystal glass with caustic base glow, and Ward brushed gold.
*/

const ENV = /* glsl */ `
uniform vec2 uLights;
uniform float uSweep;
const vec3 KEY_DIR = vec3(-0.7533, 0.2216, 0.4874);
const vec3 WARM_DIR = vec3(0.9480, 0.1497, 0.2495);
const vec3 RIM_DIR = vec3(0.3511, 0.3511, -0.8682);

vec3 studioEnv(vec3 r) {
  float y = r.y;
  float amb = 0.30 + 0.70 * max(uLights.x, uLights.y);
  // Moody velvet espresso floor grading into warm champagne-ivory studio ceiling
  vec3 col = mix(vec3(0.10, 0.05, 0.07), vec3(0.88, 0.79, 0.71), smoothstep(-0.35, 0.9, y) * 0.52) * amb;
  // Tall warm-ivory studio softbox, camera-left
  float b1 = smoothstep(0.80, 0.96, dot(r, KEY_DIR));
  b1 *= (1.0 - smoothstep(0.30, 0.75, abs(r.y - 0.25)));
  // Brushed champagne fill box, camera-right
  float b2 = smoothstep(0.88, 0.98, dot(r, WARM_DIR));
  float top = smoothstep(0.86, 0.99, y);
  col += vec3(1.00, 0.96, 0.91) * b1 * 2.75 * uLights.x;
  col += vec3(0.92, 0.78, 0.56) * b2 * 1.85 * uLights.y;
  col += vec3(0.98, 0.93, 0.86) * top * 1.35 * uLights.x;
  // Deep burgundy-rose back rim strip for luminous glass & lacquer edges
  float b3 = smoothstep(0.83, 0.97, dot(r, RIM_DIR)) * (1.0 - smoothstep(0.55, 0.90, abs(r.y - 0.30)));
  col += vec3(0.92, 0.44, 0.54) * b3 * 2.25 * uLights.y;
  // Warm burgundy-espresso bounce from beneath
  col += vec3(0.24, 0.09, 0.12) * (1.0 - smoothstep(-0.6, 0.0, y)) * amb;
  // Animated champagne light sweep across the set on shade / finish switch
  if (uSweep > 0.0 && uSweep < 1.0) {
    float a = mix(-1.25, 1.25, uSweep);
    vec2 d = vec2(sin(a), cos(a));
    float band = smoothstep(0.974, 0.998, dot(normalize(r.xz + 1e-5), d)) * (1.0 - smoothstep(0.45, 0.85, abs(y)));
    col += vec3(1.0, 0.92, 0.78) * band * 2.5 * sin(uSweep * 3.14159);
  }
  return col;
}

vec3 studioIrr(vec3 n) {
  float amb = 0.32 + 0.68 * max(uLights.x, uLights.y);
  vec3 col = mix(vec3(0.14, 0.07, 0.09), vec3(0.82, 0.74, 0.68), smoothstep(-0.6, 0.9, n.y)) * amb;
  col += vec3(1.0, 0.96, 0.91) * pow(max(dot(n, KEY_DIR), 0.0), 2.0) * 0.60 * uLights.x;
  col += vec3(0.92, 0.78, 0.56) * pow(max(dot(n, WARM_DIR), 0.0), 2.0) * 0.38 * uLights.y;
  col += vec3(0.28, 0.11, 0.14) * (1.0 - smoothstep(-0.7, 0.1, n.y)) * amb;
  return col;
}

vec3 irradiance(vec3 n) {
  return (studioIrr(n) + studioIrr(normalize(n + KEY_DIR * 0.8)) + studioIrr(normalize(n + vec3(0.0, -0.9, 0.0)))) / 3.0;
}
`;

const BRDF = /* glsl */ `
float dGGX(float NdH, float a) {
  float a2 = a * a;
  float d = NdH * NdH * (a2 - 1.0) + 1.0;
  return a2 / (3.14159 * d * d);
}
float gSmith(float NdV, float NdL, float a) {
  float k = a * 0.5;
  return (NdV / (NdV * (1.0 - k) + k)) * (NdL / (NdL * (1.0 - k) + k));
}
float ggx(vec3 N, vec3 V, vec3 L, float a) {
  vec3 H = normalize(L + V);
  float NdL = max(dot(N, L), 0.0);
  float NdV = max(dot(N, V), 1e-3);
  float NdH = max(dot(N, H), 0.0);
  return min(dGGX(NdH, a) * gSmith(NdV, NdL, a) * NdL / (4.0 * NdV), 24.0);
}
`;

const NOISE = /* glsl */ `
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
vec3 grad3(vec3 i) {
  return normalize(vec3(hash13(i), hash13(i + 17.13), hash13(i + 41.71)) * 2.0 - 1.0 + 1e-4);
}
float gnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(grad3(i), f);
  float n100 = dot(grad3(i + vec3(1, 0, 0)), f - vec3(1, 0, 0));
  float n010 = dot(grad3(i + vec3(0, 1, 0)), f - vec3(0, 1, 0));
  float n110 = dot(grad3(i + vec3(1, 1, 0)), f - vec3(1, 1, 0));
  float n001 = dot(grad3(i + vec3(0, 0, 1)), f - vec3(0, 0, 1));
  float n101 = dot(grad3(i + vec3(1, 0, 1)), f - vec3(1, 0, 1));
  float n011 = dot(grad3(i + vec3(0, 1, 1)), f - vec3(0, 1, 1));
  float n111 = dot(grad3(i + vec3(1, 1, 1)), f - vec3(1, 1, 1));
  float n = mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
  return clamp(n * 0.9 + 0.5, 0.0, 1.0);
}
`;

export const filmVertex = /* glsl */ `
#ifdef USE_INSTANCING
attribute float aSeed;
#endif
#ifdef RIBBON
attribute vec3 aCenter;
attribute float aT;
uniform float uGrow;
#endif
varying vec3 vNormalW;
varying vec3 vNormalO;
varying vec3 vTanW;
varying vec3 vPosW;
varying vec3 vPosO;
varying float vSeed;

void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  vec3 t = vec3(-position.z, 0.0, position.x) + vec3(1e-5, 0.0, 0.0);
  vSeed = 0.0;
  #ifdef RIBBON
    float k = clamp((uGrow * 1.06 - aT) * 16.0, 0.0, 1.0);
    k = sqrt(k);
    p.xyz = aCenter + (position - aCenter) * k;
    vSeed = aT * 0.55;
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
    vSeed = aSeed;
  #endif
  vec4 world = modelMatrix * p;
  vPosW = world.xyz;
  vPosO = position;
  vNormalO = normal;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vTanW = normalize(mat3(modelMatrix) * t);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const filmFragment = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uBare;
uniform float uFilm;
uniform float uThickness;
uniform float uMetal;
uniform float uSparkle;
uniform float uTime;
uniform float uSwirlScale;
uniform float uSeedShade;
uniform float uRough;
uniform float uPaint;

varying vec3 vNormalW;
varying vec3 vNormalO;
varying vec3 vTanW;
varying vec3 vPosW;
varying vec3 vPosO;
varying float vSeed;

${NOISE}
${ENV}
${BRDF}

vec3 thinFilm(float cosI, float d) {
  const float n = 1.42;
  float sinT2 = (1.0 - cosI * cosI) / (n * n);
  float cosT = sqrt(max(0.0, 1.0 - sinT2));
  float opd = 2.0 * n * d * cosT;
  vec3 phase = 6.28318530718 * opd / vec3(650.0, 532.0, 450.0);
  return 0.5 + 0.5 * cos(phase);
}

void main() {
  float bare = 0.0;
  float wet = 0.0;
  float rimDark = 0.0;
  #ifdef SWATCH
    float hole = length(vPosO.xy - vec2(0.0, HOLE_Y));
    if (hole < 0.03) discard;
    rimDark = 1.0 - smoothstep(0.03, 0.045, hole);
    float under = gl_FrontFacing ? 1.0 - smoothstep(-0.5, -0.2, normalize(vNormalO).z) : 1.0;
    float front = (uPaint - vSeed * 0.45) * (NAIL_LEN + 0.06) - 0.03;
    float y = vPosO.y + 0.035;
    float m = smoothstep(y - 0.032, y + 0.032, front);
    bare = 1.0 - m * (1.0 - under);
    wet = 4.0 * m * (1.0 - m) * (1.0 - under);
  #endif

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  if (dot(N, V) < 0.0) N = -N;

  #ifdef CAP_RIBS
    // 36 analytic couture fluted grip ribs on the espresso cap
    float ang = atan(vPosO.z, vPosO.x) * 36.0;
    float slope = cos(ang) * exp(-4.0 * sin(ang) * sin(ang));
    float band = smoothstep(1.61, 1.63, vPosO.y) * (1.0 - smoothstep(2.49, 2.51, vPosO.y));
    N = normalize(N + normalize(vTanW) * slope * 0.58 * band);
  #endif

  float NdV = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 keyCol = vec3(1.0, 0.96, 0.91) * uLights.x;
  vec3 warmCol = vec3(0.92, 0.78, 0.56) * uLights.y * 0.7;
  vec3 irr = irradiance(N);
  float Fc = 0.04 + 0.96 * pow(1.0 - NdV, 5.0);

  vec3 base = min(uBase * mix(1.32, 0.65, vSeed * uSeedShade), vec3(1.0));

  float sw = gnoise(vPosO * uSwirlScale + vec3(0.0, uTime * 0.07, uTime * 0.03));
  sw = mix(sw, gnoise(vPosO * uSwirlScale * 2.3 - uTime * 0.05), 0.35);
  float d = uThickness * (0.55 + 0.9 * sw) + vSeed * 150.0;
  vec3 film = thinFilm(NdV, d);
  vec3 filmCol = mix(vec3(1.0), film * 1.65, uFilm);

  vec3 diffuse = base * (irr * 0.92 + keyCol * 0.28 * max(dot(N, KEY_DIR), 0.0)) * (1.0 - uMetal * 0.85);
  vec3 pigment = diffuse + base * keyCol * ggx(N, V, KEY_DIR, 0.34) * 0.26;
  pigment *= 1.0 - Fc;

  float a = mix(uRough, 0.032, wet);
  float reflAmt = mix(Fc + uFilm * 0.16 + wet * 0.25, 0.92, uMetal);
  vec3 specTint = mix(vec3(1.0), base * 1.3 + 0.06, uMetal);
  vec3 coat = studioEnv(R) * specTint * filmCol * reflAmt;
  float lobe = mix(0.24, 1.0, uMetal) + wet * 0.4;
  coat += filmCol * specTint * (ggx(N, V, KEY_DIR, a) * keyCol + ggx(N, V, WARM_DIR, a) * warmCol) * lobe;
  coat += film * uFilm * 0.14 * pow(1.0 - NdV, 1.5);

  vec3 col = pigment + coat;

  if (uSparkle > 0.001) {
    vec3 H = normalize(KEY_DIR + V);
    vec3 cell = floor(vPosO * 140.0);
    float h = hash13(cell);
    vec3 fd = normalize(vec3(hash13(cell + 1.7), hash13(cell + 4.1), hash13(cell + 7.3)) * 2.0 - 1.0);
    float glint = pow(max(dot(normalize(N + fd * 0.6), H), 0.0), 210.0) * step(0.55, h);
    col += mix(vec3(1.0, 0.93, 0.78), film, 0.65) * glint * uSparkle * 3.0 * (1.0 - bare);
  }

  #ifdef SWATCH
    vec3 bareCol = uBare * (irr * 0.92 + keyCol * 0.22 * max(dot(N, KEY_DIR), 0.0));
    bareCol += keyCol * ggx(N, V, KEY_DIR, 0.38) * 0.08 + studioEnv(R) * Fc * 0.35;
    col = mix(col, bareCol, bare);
    col *= 1.0 - rimDark * 0.35;
  #endif

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Ward anisotropic brushed champagne gold metal. */
export const metalFragment = /* glsl */ `
uniform vec3 uMetalCol;
varying vec3 vNormalW;
varying vec3 vTanW;
varying vec3 vPosW;
${ENV}

float ward(vec3 N, vec3 T, vec3 B, vec3 V, vec3 L, float ax, float ay) {
  float NdL = dot(N, L);
  float NdV = dot(N, V);
  if (NdL <= 0.0 || NdV <= 0.0) return 0.0;
  vec3 H = normalize(L + V);
  float hT = dot(H, T) / ax;
  float hB = dot(H, B) / ay;
  float hN = max(dot(H, N), 1e-3);
  return min(NdL * exp(-(hT * hT + hB * hB) / (hN * hN)) / (12.566 * ax * ay * sqrt(NdL * NdV)), 20.0);
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  if (dot(N, V) < 0.0) N = -N;
  vec3 B = normalize(cross(N, normalize(vTanW)));
  vec3 T = cross(B, N);
  vec3 R = reflect(-V, N);
  vec3 env = (studioEnv(R) + studioEnv(normalize(R + B * 0.22)) + studioEnv(normalize(R - B * 0.22))) / 3.0;
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  vec3 F = uMetalCol + (1.0 - uMetalCol) * pow(1.0 - NdV, 5.0);
  vec3 col = env * F * 0.94 + uMetalCol * irradiance(N) * 0.14;
  col += F * (ward(N, T, B, V, KEY_DIR, 0.06, 0.32) * uLights.x + ward(N, T, B, V, WARM_DIR, 0.06, 0.32) * 0.65 * uLights.y);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const glassVertex = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vPosO;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vPosO = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const glassFragment = /* glsl */ `
uniform vec3 uTint;
uniform vec3 uBase;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec3 vPosO;
${ENV}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  if (dot(N, V) < 0.0) N = -N;
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float F = 0.035 + 0.965 * pow(1.0 - NdV, 4.0);
  vec3 env = studioEnv(reflect(-V, N));
  float rim = 1.0 - smoothstep(0.0, 0.36, NdV);
  float radius = length(vPosO.xz);

  // Beer-Lambert glass wall absorption & thick crystal base
  float t = WALL / max(NdV, 0.12);
  t += step(vPosO.y, 0.145) * step(radius, 0.58) * 0.14;
  vec3 absorb = (vec3(1.0) - uTint) * 8.0 + 0.38;
  vec3 trans = exp(-t * absorb);
  float density = 1.0 - (trans.r + trans.g + trans.b) / 3.0;

  vec3 col = env * (0.20 + F) + uTint * rim * 0.38 + uTint * (1.0 - trans) * 0.28;
  float alpha = 0.06 + F * 0.86 + rim * 0.24 + max(env.r - 1.15, 0.0) * 0.42 + density * 0.35;

  #ifdef REFRACT
    col += studioEnv(refract(-V, N, 1.0 / 1.52)) * (1.0 - F) * 0.26;
  #endif

  // Warm caustic polish glow inside the heavy crystal foot
  float baseBand = smoothstep(0.015, 0.055, vPosO.y) * (1.0 - smoothstep(0.10, 0.15, vPosO.y));
  float ring = baseBand * (0.4 + 0.6 * NdV);
  col += uBase * ring * 0.72 + vec3(0.85, 0.72, 0.50) * ring * 0.16;
  alpha += ring * 0.22;

  gl_FragColor = vec4(col, clamp(alpha, 0.08, 0.92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const planeVertex = /* glsl */ `
varying vec2 vUv;
varying vec2 vP;
void main() {
  vUv = uv;
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const shadowFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec4 uBottle;
uniform vec4 uFan;
uniform float uSpread;
varying vec2 vUv;
varying vec2 vP;
float ao(vec4 o, vec2 r) {
  vec2 p = (vP - o.xy) / (r * o.w);
  return (1.0 - smoothstep(0.0, 1.0, length(p))) * o.z;
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(1.0 / uSpread, 1.6);
  float a = (1.0 - smoothstep(0.0, 0.5, length(p))) * 0.32;
  a += ao(uBottle, vec2(0.82, 0.72)) * 0.48;
  a += ao(uFan, vec2(0.38, 0.28)) * 0.40;
  gl_FragColor = vec4(uColor, min(a, 0.78));
}
`;

export const glowFragment = /* glsl */ `
uniform vec3 uBase;
uniform float uStrength;
varying vec2 vUv;
void main() {
  float d = length((vUv - 0.5) * vec2(1.0, 1.4));
  float g = pow(1.0 - smoothstep(0.0, 0.5, d), 2.0);
  gl_FragColor = vec4(uBase * g * uStrength, 0.0);
}
`;

export const petalVertex = /* glsl */ `
attribute float aSeed;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vSeed;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vUv = uv;
  vSeed = aSeed;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const petalFragment = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uBlush;
uniform float uBloom;
varying vec3 vNormalW;
varying vec3 vPosW;
varying vec2 vUv;
varying float vSeed;
${ENV}
void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float facing = dot(N, V);
  if (facing < 0.0) N = -N;
  float NdV = abs(facing);
  float take = clamp(uBloom * 1.35 - vSeed * 0.35, 0.0, 1.0);
  vec3 tint = mix(uBlush, mix(uBlush, uBase, 0.82), take * 0.8 + 0.2);
  tint *= mix(0.72, 1.06, smoothstep(0.0, 0.8, vUv.y));
  tint = mix(tint, tint * 0.82, (1.0 - smoothstep(0.0, 0.06, abs(vUv.x - 0.5))) * 0.6);
  vec3 col = tint * irradiance(N) * 1.1;
  float back = pow(clamp(dot(-V, KEY_DIR) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  col += tint * back * 0.38 * uLights.x;
  col += vec3(0.95, 0.84, 0.72) * pow(1.0 - NdV, 3.0) * 0.36;
  col += studioEnv(reflect(-V, N)) * 0.05;
  float edge = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
  gl_FragColor = vec4(col, 1.0);
  if (edge < 0.02) discard;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
