// Bildberechnung: Die Welt wird mit hohem Kontrastumfang gezeichnet, danach kommen Dunst, raeumliche Wolken,
// Leuchten heller Stellen und die Umrechnung auf den Bildschirm.
import * as THREE from '../vendor/three.module.min.js';
import { SKY_GLSL } from './sky.js';

const V = `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const WEATHER_GLSL = /* glsl */`
uniform sampler2D tWx; uniform float uCloudCover; uniform vec2 uCloudOff; uniform float uCloudBase; uniform float uCloudThick;
// Wie viel Wolke steht ueber diesem Punkt: 0 nichts, 1 Kern einer Haufenwolke
float cloudAt(vec2 xz) { return clamp((texture2D(tWx, (xz + uCloudOff) / 34000.0).r - (1.0 - uCloudCover)) / max(uCloudCover * 0.85, 0.04), 0.0, 1.0); }
float cloudShade(vec3 p, vec3 sun) {
  if (uCloudCover < 0.01 || p.y > uCloudBase + uCloudThick) return 1.0;
  float c = cloudAt(p.xz + sun.xz / max(sun.y, 0.12) * (uCloudBase + uCloudThick * 0.25 - p.y)); return 1.0 - 0.72 * smoothstep(0.02, 0.45, c);
}`;
const DEPTH = /* glsl */`
uniform sampler2D tDepth; uniform float uLogFar; uniform mat4 uInvProj; uniform mat4 uCam;
float viewZ(vec2 uv) { float d = texture2D(tDepth, uv).r; return d > 0.99999 ? 1e9 : exp2(d * uLogFar) - 1.0; }
vec3 rayView(vec2 uv) { vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, 0.5, 1.0); return p.xyz / p.w; }
vec3 rayWorld(vec2 uv, out float perZ) { vec3 v = rayView(uv); float l = length(v); perZ = l / -v.z; return normalize(mat3(uCam) * (v / l)); }`;
const FOG = /* glsl */`
uniform float uFogDen;
float fogAmount(float y0, float y1, float dist) {
  float a = y0 / 1500.0, b = y1 / 1500.0, d = b - a, k = abs(d) < 0.001 ? exp(-a) : (exp(-a) - exp(-b)) / d; return uFogDen * dist * max(k, 0.0);
}
vec3 airColor(vec3 d) { return skyLut(normalize(vec3(d.x, max(d.y, 0.0) * 0.5 + 0.012, d.z))); }
const vec3 AIR = vec3(0.78, 1.0, 1.32);`;

const CLOUDS = /* glsl */`
precision highp float; precision highp sampler3D;
varying vec2 vUv; uniform sampler3D tVol; uniform vec3 uEye; uniform vec3 uSunCol; uniform vec3 uAmbCol; uniform float uSteps; uniform float uTime;
${SKY_GLSL}
${WEATHER_GLSL}
${DEPTH}
${FOG}
float dens(vec3 p, float c, float fine) {
  float hf = (p.y - uCloudBase) / uCloudThick; vec3 q = vec3(p.x + uCloudOff.x, p.y, p.z + uCloudOff.y);
  float big = texture2D(tWx, q.xz / 61000.0 + 0.37).b, top = (0.20 + 0.80 * pow(c, 0.8)) * (0.55 + 0.75 * big);
  float h = hf / top; if (h < 0.0 || h > 1.0) return 0.0;
  float env = pow(c, 0.45) * smoothstep(0.0, 0.10, h) * (1.0 - smoothstep(0.45, 1.0, h) * 0.75);
  float n = texture(tVol, q / vec3(2300.0, 1500.0, 2300.0)).r, m = texture(tVol, q / vec3(760.0, 620.0, 760.0) + 0.31).r;
  float d = env - (1.0 - (n * 0.68 + m * 0.32)) * 0.98 + 0.06;
  if (d <= 0.0) return 0.0;
  if (fine > 0.0) { float w = texture(tVol, (q + vec3(uTime * 1.5, uTime * -0.8, 0.0)) / 270.0).g; float w2 = texture(tVol, q / 118.0 + 0.6).g; d -= ((1.0 - w) * 0.27 + (1.0 - w2) * 0.10) * fine * (1.0 - smoothstep(0.30, 0.85, d)); }
  return clamp(d * 2.6, 0.0, 1.0);
}
void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); if (uCloudCover < 0.01) return;
  float pz; vec3 d = rayWorld(vUv, pz); float scene = viewZ(vUv) * pz, y0 = uCloudBase, y1 = uCloudBase + uCloudThick * 1.25;
  float ta, tb; if (abs(d.y) < 1e-5) { if (uEye.y < y0 || uEye.y > y1) return; ta = 0.0; tb = 60000.0; } else { float a = (y0 - uEye.y) / d.y, b = (y1 - uEye.y) / d.y; ta = max(min(a, b), 0.0); tb = max(a, b); }
  tb = min(min(tb, scene), 62000.0); if (tb <= ta || ta > 60000.0) return;
  vec2 px = mod(floor(gl_FragCoord.xy), 4.0), pa = mod(px, 2.0), pb = floor(px * 0.5); float bay = (4.0 * (pa.x * 2.0 + pa.y * 3.0 - 4.0 * pa.x * pa.y) + (pb.x * 2.0 + pb.y * 3.0 - 4.0 * pb.x * pb.y) + 0.5) / 16.0;
  float t = ta, T = 1.0, cs = dot(d, uSunDir), tm = 0.0, tw = 0.0; vec3 L = vec3(0.0);
  float ph = mix(0.25 + 0.75 * pow(max(cs, 0.0), 2.0), 0.30 + 3.4 * pow(max(cs, 0.0), 24.0) + 0.7 * pow(max(cs, 0.0), 5.0), 0.55);
  vec3 up = skyLut(vec3(uSunDir.z, 1.6, -uSunDir.x)) * 0.9 + uAmbCol * 0.55, lo = uAmbCol * 0.42 + uSunCol * 0.045; bool skip = false;
  float dt = max(42.0, t * 0.0165); t += dt * bay;
  for (int i = 0; i < 160; i++) {
    if (float(i) >= uSteps || t > tb || T < 0.02) break;
    vec3 p = uEye + d * t; float c = cloudAt(p.xz); dt = max(42.0, t * 0.0165);
    if (c <= 0.001) { t += dt * 1.8; skip = true; continue; } if (skip) { skip = false; t -= dt * 0.8; continue; }
    float fine = 1.0 - smoothstep(9000.0, 26000.0, t), D = dens(p, c, fine);
    if (D > 0.002) {
      float sh = 0.0, st = 55.0; vec3 q = p; for (int k = 0; k < 4; k++) { q += uSunDir * st; sh += dens(q, cloudAt(q.xz), 0.0) * st; st *= 1.9; }
      float hf = clamp((p.y - uCloudBase) / uCloudThick, 0.0, 1.0), od = sh * 0.011, sun = max(exp(-od), 0.42 * exp(-od * 0.22)) * (1.0 - 0.45 * exp(-D * 5.0));
      vec3 e = uSunCol * sun * (1.05 + ph) * 1.15 + mix(lo, up, 0.25 + 0.75 * hf); float a = 1.0 - exp(-D * 0.020 * dt);
      L += e * a * T; tm += t * a * T; tw += a * T; T *= 1.0 - a;
    }
    t += dt;
  }
  if (tw > 0.0) { tm /= tw; vec3 f = exp(-fogAmount(uEye.y, uEye.y + d.y * tm, tm) * AIR * 0.85); L = L * f + airColor(d) * (1.0 - f) * (1.0 - T); float far = smoothstep(46000.0, 60000.0, tm); L *= 1.0 - far; T = mix(T, 1.0, far); }
  gl_FragColor = vec4(L, T);
}`;

const COMBINE = /* glsl */`
varying vec2 vUv; uniform sampler2D tCol; uniform sampler2D tCloud; uniform vec2 uCloudPx; uniform vec3 uEye; uniform float uCloudOn;
${SKY_GLSL}
${DEPTH}
${FOG}
void main() {
  vec3 c = texture2D(tCol, vUv).rgb; float pz; vec3 d = rayWorld(vUv, pz); float z = viewZ(vUv);
  if (z < 5e8) { float dist = z * pz; vec3 f = exp(-fogAmount(uEye.y, uEye.y + d.y * dist, dist) * AIR); c = c * f + airColor(d) * (1.0 - f); }
  if (uCloudOn > 0.5) {
    vec4 s = vec4(0.0); float w = 0.0;
    for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -0.5 : 0.5, i < 2 ? -0.5 : 0.5) * uCloudPx, u = vUv + o; float zz = viewZ(u), k = 1.0 / (0.02 + abs(min(zz, 60000.0) - min(z, 60000.0)) / min(max(z, 1.0), 60000.0)); s += texture2D(tCloud, u) * k; w += k; }
    s /= w; c = c * s.a + s.rgb;
  }
  gl_FragColor = vec4(min(c, vec3(60.0)), 1.0);
}`;
const SMOOTH = /* glsl */`
varying vec2 vUv; uniform sampler2D tCloud; uniform vec2 uCloudPx;
${DEPTH}
void main() {
  float z = min(viewZ(vUv), 60000.0), w = 0.0; vec4 s = vec4(0.0);
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec2 u = vUv + (vec2(float(i), float(j)) - 1.5 + 0.5) * uCloudPx; float k = 1.0 / (0.03 + abs(min(viewZ(u), 60000.0) - z) / z); s += texture2D(tCloud, u) * k; w += k; }
  gl_FragColor = s / w;
}`;
const DOWN = `varying vec2 vUv; uniform sampler2D tCol; uniform vec2 uPx; uniform float uFirst;
vec3 g(vec2 o) { vec3 c = texture2D(tCol, vUv + o * uPx).rgb; return uFirst > 0.5 ? c / (1.0 + max(c.r, max(c.g, c.b)) * 0.08) : c; }
void main() { vec3 c = g(vec2(0.0)) * 4.0 + g(vec2(-1.0)) + g(vec2(1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)); gl_FragColor = vec4(c / 8.0, 1.0); }`;
const UP = `varying vec2 vUv; uniform sampler2D tCol; uniform vec2 uPx; uniform float uK;
void main() { vec3 c = vec3(0.0); c += texture2D(tCol, vUv + vec2(-2.0, 0.0) * uPx).rgb + texture2D(tCol, vUv + vec2(2.0, 0.0) * uPx).rgb + texture2D(tCol, vUv + vec2(0.0, 2.0) * uPx).rgb + texture2D(tCol, vUv + vec2(0.0, -2.0) * uPx).rgb;
  c += 2.0 * (texture2D(tCol, vUv + vec2(-1.0, 1.0) * uPx).rgb + texture2D(tCol, vUv + uPx).rgb + texture2D(tCol, vUv + vec2(1.0, -1.0) * uPx).rgb + texture2D(tCol, vUv - uPx).rgb); gl_FragColor = vec4(c / 12.0 * uK, 1.0); }`;
const FINAL = /* glsl */`
varying vec2 vUv; uniform sampler2D tCol; uniform sampler2D tBloom; uniform float uBloom; uniform float uExp; uniform vec2 uPx; uniform float uSharp;
vec3 tone(vec3 x) {                       // unten fast unveraendert, oben weich auslaufend
  float p = max(x.r, max(x.g, x.b)); if (p < 1e-5) return x; float a = 0.62, q = p < a ? p : a + (1.0 - a) * (1.0 - exp(-(p - a) / (1.0 - a) * 0.82)); vec3 c = x * (q / p); return mix(c, vec3(q), smoothstep(1.2, 9.0, p) * 0.85);
}
float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec3 c = texture2D(tCol, vUv).rgb;
  if (uSharp > 0.0) { vec3 b = (min(texture2D(tCol, vUv + vec2(uPx.x, 0.0)).rgb, 2.0) + min(texture2D(tCol, vUv - vec2(uPx.x, 0.0)).rgb, 2.0) + min(texture2D(tCol, vUv + vec2(0.0, uPx.y)).rgb, 2.0) + min(texture2D(tCol, vUv - vec2(0.0, uPx.y)).rgb, 2.0)) * 0.25; c = max(c + clamp(min(c, 2.0) - b, -0.12, 0.12) * uSharp, 0.0); }
  if (uBloom > 0.0) c = mix(c, texture2D(tBloom, vUv).rgb, uBloom);
  c *= uExp; vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.28;
  c = tone(c); c = pow(max(c, 0.0), vec3(1.0 / 2.2));
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.30); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.12);
  gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;

export class Post {
  constructor(renderer, env) {
    this.r = renderer; this.env = env; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.time = 0; this.cfg = { samples: 4, cloudDiv: 2, steps: 80, bloom: 1, sharp: 0.45 }; this.w = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const S = env.shared, sky = { tSky: S.tSky, uSunDir: S.uSunDir }, depth = { tDepth: { value: null }, uLogFar: { value: 1 }, uInvProj: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Matrix4() } }, eye = { uEye: { value: new THREE.Vector3() } }, fog = { uFogDen: S.uFogDen };
    const wx = { tWx: S.tWx, uCloudCover: S.uCloudCover, uCloudOff: S.uCloudOff, uCloudBase: S.uCloudBase, uCloudThick: S.uCloudThick }; this.depth = depth; this.eye = eye;
    const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, fog: false, blending: THREE.NoBlending });
    this.mCloud = mat(CLOUDS, { ...sky, ...depth, ...eye, ...fog, ...wx, tVol: S.tVol, uSunCol: S.uSunCol, uAmbCol: S.uAmbCol, uSteps: { value: 80 }, uTime: { value: 0 } });
    this.mComb = mat(COMBINE, { ...sky, ...depth, ...eye, ...fog, tCol: { value: null }, tCloud: { value: null }, uCloudPx: { value: new THREE.Vector2() }, uCloudOn: { value: 1 } });
    this.mSmooth = mat(SMOOTH, { ...depth, tCloud: { value: null }, uCloudPx: this.mComb.uniforms.uCloudPx });
    this.mDown = mat(DOWN, { tCol: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.mUp = mat(UP, { tCol: { value: null }, uPx: { value: new THREE.Vector2() }, uK: { value: 1 } }); this.mUp.blending = THREE.AdditiveBlending; this.mUp.transparent = true;
    this.mFinal = mat(FINAL, { tCol: { value: null }, tBloom: { value: null }, uBloom: { value: 0.05 }, uExp: { value: 1 }, uPx: { value: new THREE.Vector2() }, uSharp: { value: 0.4 } });
    const e = renderer.extensions; this.type = e.has('EXT_color_buffer_float') || e.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  }
  setup(cfg) { Object.assign(this.cfg, cfg); this.w = 0; }
  free() { for (const t of [this.rt, this.rtB, this.rtC, this.rtD, ...(this.chain || [])]) if (t) t.dispose(); if (this.rt && this.rt.depthTexture) this.rt.depthTexture.dispose(); }
  size() {
    const s = this.r.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(16, s.x), h = Math.max(16, s.y); if (this.w === w && this.h === h) return; this.free(); this.w = w; this.h = h; const c = this.cfg;
    const mk = (a, b, o = {}) => new THREE.WebGLRenderTarget(a, b, { type: this.type, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, ...o });
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.rt = mk(w, h, { depthBuffer: true, samples: c.samples, depthTexture: dt }); this.rtB = mk(w, h); this.rtC = mk(Math.ceil(w / c.cloudDiv), Math.ceil(h / c.cloudDiv)); this.rtD = mk(this.rtC.width, this.rtC.height); this.chain = [];
    for (let i = 1; i <= 6; i++) this.chain.push(mk(Math.max(2, w >> i), Math.max(2, h >> i)));
  }
  pass(m, t, clear) { this.quad.material = m; this.r.setRenderTarget(t); const a = this.r.autoClear; this.r.autoClear = clear !== false; this.r.render(this.scene, this.cam); this.r.autoClear = a; }
  render(scene, camera, dt) {
    if (this.skip) return;
    const r = this.r, c = this.cfg, shE = r.shadowMap.enabled; this.size(); this.time += dt;
    r.setRenderTarget(this.rt); r.render(scene, camera); r.shadowMap.enabled = false;
    this.depth.tDepth.value = this.rt.depthTexture; this.depth.uLogFar.value = Math.log2(camera.far + 1); this.depth.uInvProj.value.copy(camera.projectionMatrixInverse); this.depth.uCam.value.copy(camera.matrixWorld); this.eye.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    const cl = this.env.shared.uCloudCover.value > 0.01 && this.env.shared.tVol.value; this.mComb.uniforms.uCloudOn.value = cl ? 1 : 0;
    if (cl) { this.mCloud.uniforms.uSteps.value = c.steps; this.mCloud.uniforms.uTime.value = this.time; this.pass(this.mCloud, this.rtC); this.mComb.uniforms.uCloudPx.value.set(1 / this.rtC.width, 1 / this.rtC.height); this.mSmooth.uniforms.tCloud.value = this.rtC.texture; this.pass(this.mSmooth, this.rtD); this.mComb.uniforms.tCloud.value = this.rtD.texture; }
    this.mComb.uniforms.tCol.value = this.rt.texture; this.pass(this.mComb, this.rtB);
    if (c.bloom) {
      let src = this.rtB; const D = this.mDown.uniforms, U = this.mUp.uniforms, C = this.chain;
      for (let i = 0; i < C.length; i++) { D.tCol.value = src.texture; D.uPx.value.set(1 / src.width, 1 / src.height); D.uFirst.value = i ? 0 : 1; this.pass(this.mDown, C[i]); src = C[i]; }
      for (let i = C.length - 1; i > 0; i--) { U.tCol.value = C[i].texture; U.uPx.value.set(0.5 / C[i].width, 0.5 / C[i].height); U.uK.value = 1; this.pass(this.mUp, C[i - 1], false); }
      this.mFinal.uniforms.tBloom.value = C[0].texture;
    }
    const F = this.mFinal.uniforms; F.uBloom.value = c.bloom ? 0.012 + 0.012 * this.env.night : 0; F.tCol.value = this.rtB.texture; F.uPx.value.set(1 / this.w, 1 / this.h); F.uSharp.value = c.sharp; this.pass(this.mFinal, null); r.shadowMap.enabled = shE;
  }
}
