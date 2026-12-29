// Himmel, Sonne, Dunst, Meer und Wolken. Dazu Tageszeit und Wetter.
import * as THREE from '../vendor/three.module.min.js';
import { DEG, clamp, lerp, smoothstep } from './geo.js';

// Dunst, der mit der Hoehe duenner wird. Ersetzt den eingebauten Nebel fuer alle Materialien,
// damit Gelaende, Meer, Gebaeude und Flugzeuge gleich im Dunst verschwinden.
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\n varying float vFogDepth; varying float vFogY;\n#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG\n vFogDepth = length(mvPosition.xyz); vFogY = (transpose(mat3(viewMatrix)) * mvPosition.xyz).y + cameraPosition.y;\n#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying float vFogY;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 #ifdef FOG_EXP2
  float fhc = cameraPosition.y / 1700.0, fhp = vFogY / 1700.0, fdh = fhp - fhc;
  float fk = abs(fdh) < 0.001 ? exp(-fhc) : (exp(-fhc) - exp(-fhp)) / fdh;
  float fogFactor = 1.0 - exp(-fogDensity * vFogDepth * max(fk, 0.0));
 #else
  float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
 #endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;

export const WEATHER = {
  klar: { name: 'Klar', vis: 90000, cover: 0.06, base: 1500, wind: 6, turb: 0.0 },
  heiter: { name: 'Leicht bewölkt', vis: 60000, cover: 0.28, base: 1300, wind: 10, turb: 0.08 },
  passat: { name: 'Passatwolken', vis: 45000, cover: 0.55, base: 1000, wind: 16, turb: 0.18 },
  windig: { name: 'Windig und böig', vis: 35000, cover: 0.4, base: 1100, wind: 24, turb: 0.45 },
  dunst: { name: 'Dunstig (Calima)', vis: 9000, cover: 0.1, base: 1600, wind: 8, turb: 0.1 },
};
export const TIMES = { morgen: { name: 'Morgen', h: 8.2 }, mittag: { name: 'Mittag', h: 13.0 }, abend: { name: 'Abend', h: 19.3 }, nacht: { name: 'Nacht', h: 23.0 } };

const SKY_V = `varying vec3 vDir; void main() { vDir = position; vec4 p = modelViewMatrix * vec4(position, 0.0); gl_Position = projectionMatrix * vec4(p.xyz, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
const SKY_F = `uniform vec3 uHor; uniform vec3 uZen; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uNight; uniform float uAlt;
varying vec3 vDir;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vDir);
  float e = d.y + uAlt * 0.00001;
  float t = pow(clamp(e, 0.0, 1.0), 0.42);
  vec3 col = mix(uHor, uZen, t);
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSunCol * (pow(sd, 6.0) * 0.12 + pow(sd, 64.0) * 0.25 + smoothstep(0.99985, 0.99996, sd) * 3.0);
  if (uNight > 0.01 && d.y > 0.0) { vec3 q = floor(d * 260.0); float s = hash(q); col += vec3(0.9, 0.92, 1.0) * step(0.9972, s) * uNight * smoothstep(0.0, 0.25, d.y) * (0.5 + 0.5 * hash(q + 7.0)); }
  gl_FragColor = vec4(col, 1.0);
}`;

const SEA_V = `#include <common>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vWorld;
void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;\n#include <logdepthbuf_vertex>\n#include <fog_vertex>\n}`;
const SEA_F = `uniform sampler2D tDetail; uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uHorL; uniform vec3 uZenL; uniform vec3 uAmbCol; uniform vec2 uWindDir; uniform float uWind;
#include <common>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vWorld;
float hgt(vec2 q) {
  vec2 w = uWindDir * uTime;
  return texture2D(tDetail, q * 0.0011 + w * 0.0012).g * 0.5 + texture2D(tDetail, q * 0.0053 + w * 0.004).g * 0.3 + texture2D(tDetail, q * 0.031 - w.yx * 0.011).r * 0.14 + texture2D(tDetail, q * 0.13 + w * 0.03).r * 0.06;
}
void main() {
  #include <logdepthbuf_fragment>
  vec3 V = cameraPosition - vWorld; float dist = length(V); V /= dist;
  vec2 p = vWorld.xz; float ep = 1.2 + dist * 0.004;
  float hx = hgt(p + vec2(ep, 0.0)) - hgt(p - vec2(ep, 0.0)), hz = hgt(p + vec2(0.0, ep)) - hgt(p - vec2(0.0, ep));
  float str = (2.0 + uWind * 0.22) / (1.0 + dist * 0.00035);
  vec3 n = normalize(vec3(-hx * str, 1.0, -hz * str));
  float fres = 0.025 + 0.975 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  vec3 R = reflect(-V, n); R.y = abs(R.y);
  vec3 sky = mix(uHorL, uZenL, pow(R.y, 0.5));
  float day = clamp(dot(uSunCol, vec3(0.4)) + dot(uAmbCol, vec3(0.5)), 0.0, 1.2);
  vec3 deep = vec3(0.008, 0.055, 0.115) * day + vec3(0.0, 0.03, 0.035) * day * (hgt(p * 0.2) - 0.4);
  vec3 col = mix(deep, sky, fres * 0.85);
  col += uSunCol * pow(max(dot(R, uSunDir), 0.0), 260.0) * 2.2 + uSunCol * pow(max(dot(R, uSunDir), 0.0), 24.0) * 0.06;
  float foam = smoothstep(0.83 - uWind * 0.004, 0.93, texture2D(tDetail, p * 0.02 + uWindDir * uTime * 0.01).g * texture2D(tDetail, p * 0.11).r * 1.9) * (1.0 - smoothstep(1500.0, 9000.0, dist));
  col = mix(col, vec3(0.8) * day, foam * clamp(uWind / 30.0, 0.05, 0.6));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const CLOUD_V = `#include <common>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>
attribute vec3 aOff; attribute vec4 aPar; uniform vec3 uDrift; varying vec2 vUv; varying float vShade; varying float vFade;
void main() {
  vec3 c = aOff + uDrift; float size = aPar.x;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float a = aPar.w, cs = cos(a), sn = sin(a); vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
  vec3 wp = c + (right * q.x + up * q.y * 0.72) * size;
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = (position.xy * 0.5 + 0.5) * 0.5 + vec2(mod(aPar.z, 2.0), floor(aPar.z / 2.0)) * 0.5; vShade = aPar.y;
  float d = length(mvPosition.xyz); vFade = smoothstep(60.0, 700.0, d) * (1.0 - smoothstep(60000.0, 82000.0, d));
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
}`;
const CLOUD_F = `uniform sampler2D tPuff; uniform vec3 uSunCol; uniform vec3 uAmbCol;
#include <common>\n#include <fog_pars_fragment>\n#include <logdepthbuf_pars_fragment>\nvarying vec2 vUv; varying float vShade; varying float vFade;
void main() {
  #include <logdepthbuf_fragment>
  float a = texture2D(tPuff, vUv).a * vFade; if (a < 0.01) discard;
  vec3 col = (uSunCol * (0.55 + 0.45 * vShade) + uAmbCol * 1.6) * mix(0.72, 1.0, vShade);
  gl_FragColor = vec4(min(col, vec3(1.0)), a * 0.92);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

function puffAtlas() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S * 2; const g = c.getContext('2d');
  let seed = 99; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * S, oy = Math.floor(k / 2) * S;
    g.save(); g.beginPath(); g.rect(ox, oy, S, S); g.clip();
    for (let i = 0; i < 46; i++) {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * S * 0.24, x = ox + S / 2 + Math.cos(a) * r * 1.25, y = oy + S / 2 + Math.sin(a) * r * 0.8, rad = S * (0.09 + rnd() * 0.13);
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.34)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const hash2 = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export class Environment {
  constructor(scene, detailTex) {
    this.scene = scene;
    this.shared = {
      uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.3).normalize() }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uAmbCol: { value: new THREE.Color(0.4, 0.45, 0.55) },
      uLLPos: { value: new THREE.Vector3() }, uLLDir: { value: new THREE.Vector3(0, 0, -1) }, uLLInt: { value: 0 },
      uCloudCover: { value: 0.2 }, uCloudOff: { value: new THREE.Vector2() }, uCloudBase: { value: 1200 },
    };
    scene.fog = new THREE.FogExp2(0xbcd0e4, 4e-5);
    this.wind = { x: 0, y: 0, z: 0 }; this.windDir = 30; this.windKt = 8; this.turb = 0; this.night = 0; this.time = 0; this.hour = 13;
    this.weather = WEATHER.heiter; this.drift = new THREE.Vector3();

    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      uniforms: { uHor: { value: new THREE.Vector3() }, uZen: { value: new THREE.Vector3() }, uSunDir: this.shared.uSunDir, uSunCol: { value: new THREE.Vector3(1, 1, 1) }, uNight: { value: 0 }, uAlt: { value: 0 } },
      vertexShader: SKY_V, fragmentShader: SKY_F, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -1000; scene.add(this.sky);

    this.sun = new THREE.DirectionalLight(0xffffff, 2.5); scene.add(this.sun); scene.add(this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xbfd4ff, 0x6b6250, 1.2); scene.add(this.hemi);
    this.detail = detailTex;
  }

  // Kleine Himmelskugel als Spiegelbild fuer glaenzende Flaechen (Flugzeuglack, Scheiben)
  reflections(renderer) {
    if (this.envRT && this.envHour === this.hour && this.envW === this.weather) return this.envRT.texture;
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), pos = g.attributes.position, col = [], u = this.sky.material.uniforms, H = u.uHor.value, Z = u.uZen.value, d = this.shared.uSunDir.value, S = u.uSunCol.value, f = 0.12 + 0.88 * this.day;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 10, s = Math.max(0, (pos.getX(i) * d.x + pos.getY(i) * d.y + pos.getZ(i) * d.z) / 10), w = Math.pow(s, 40) * 6; const k = Math.pow(Math.max(0, y), 0.5);
      const lin = (v) => Math.pow(v, 2.2); if (y >= 0) col.push(lin(H.x + (Z.x - H.x) * k) + S.x * w, lin(H.y + (Z.y - H.y) * k) + S.y * w, lin(H.z + (Z.z - H.z) * k) + S.z * w); else col.push(0.16 * f, 0.15 * f, 0.13 * f);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    const pm = new THREE.PMREMGenerator(renderer); if (this.envRT) this.envRT.dispose(); this.envRT = pm.fromScene(sc, 0.02); pm.dispose(); g.dispose(); this.envHour = this.hour; this.envW = this.weather; return this.envRT.texture;
  }

  initWater(detailTex) {
    this.detail = detailTex;
    const g = new THREE.PlaneGeometry(900000, 900000, 96, 96); g.rotateX(-Math.PI / 2);
    this.seaMat = new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tDetail: { value: detailTex }, uTime: { value: 0 }, uSunDir: this.shared.uSunDir, uSunCol: this.shared.uSunCol, uAmbCol: this.shared.uAmbCol,
        uHorL: { value: new THREE.Color() }, uZenL: { value: new THREE.Color() }, uWindDir: { value: new THREE.Vector2(1, 0) }, uWind: { value: 8 } },
      vertexShader: SEA_V, fragmentShader: SEA_F, fog: true });
    this.sea = new THREE.Mesh(g, this.seaMat); this.sea.frustumCulled = false; this.scene.add(this.sea);

    const MAXP = 2600, quad = new THREE.PlaneGeometry(2, 2), ig = new THREE.InstancedBufferGeometry();
    ig.index = quad.index; ig.setAttribute('position', quad.attributes.position);
    this.cOff = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 3), 3); this.cPar = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4);
    ig.setAttribute('aOff', this.cOff); ig.setAttribute('aPar', this.cPar); ig.instanceCount = 0;
    this.cloudMat = new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tPuff: { value: puffAtlas() }, uSunCol: this.shared.uSunCol, uAmbCol: this.shared.uAmbCol, uDrift: { value: this.drift } },
      vertexShader: CLOUD_V, fragmentShader: CLOUD_F, fog: true, transparent: true, depthWrite: false });
    this.clouds = new THREE.Mesh(ig, this.cloudMat); this.clouds.frustumCulled = false; this.clouds.renderOrder = 50; this.scene.add(this.clouds);
    this.cloudGeo = ig; this.cloudMax = MAXP; this.cloudCenter = new THREE.Vector3(1e9, 0, 1e9); this.cloudList = [];
  }

  setWeather(w, windDirDeg, windKt) {
    this.weather = w; this.windDir = windDirDeg ?? this.windDir; this.windKt = windKt ?? w.wind; this.turb = w.turb;
    const a = this.windDir * DEG, v = this.windKt * 0.514444;
    this.wind.x = -Math.sin(a) * v; this.wind.z = Math.cos(a) * v; this.wind.y = 0;      // Wind weht aus windDir
    this.scene.fog.density = 3.2 / w.vis;
    this.shared.uCloudCover.value = w.cover; this.shared.uCloudBase.value = w.base + 300;
    this.cloudCenter.set(1e9, 0, 1e9);
    if (this.seaMat) { this.seaMat.uniforms.uWind.value = this.windKt; this.seaMat.uniforms.uWindDir.value.set(-Math.sin(a), Math.cos(a)); }
    this.setHour(this.hour);
  }

  setHour(h) {
    this.hour = h;
    const lat = 28.2 * DEG, dec = 11 * DEG, H = (h - 13.2) * 15 * DEG;
    const sinE = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H), E = Math.asin(sinE);
    let A = Math.acos(clamp((Math.sin(dec) - sinE * Math.sin(lat)) / (Math.cos(E) * Math.cos(lat)), -1, 1)); if (H > 0) A = 2 * Math.PI - A;
    const e = E / DEG, sd = this.shared.uSunDir.value;
    const Ev = Math.max(E, -0.05);
    sd.set(Math.sin(A) * Math.cos(Ev), Math.sin(Ev), -Math.cos(A) * Math.cos(Ev)).normalize();
    this.sunElev = e;
    const day = smoothstep(-7, 7, e), high = smoothstep(0, 24, e), inten = smoothstep(-2.5, 5, e);
    const haze = clamp(1 - this.weather.vis / 40000, 0, 0.75);
    const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    let hor = mix3([0.93, 0.62, 0.42], [0.74, 0.83, 0.92], high); hor = mix3(hor, [0.82, 0.78, 0.70], haze); hor = mix3([0.035, 0.045, 0.075], hor, day);
    let zen = mix3([0.22, 0.30, 0.50], [0.16, 0.37, 0.72], high); zen = mix3(zen, [0.55, 0.62, 0.68], haze * 0.6); zen = mix3([0.008, 0.012, 0.03], zen, day);
    const sunC = mix3([1.0, 0.50, 0.22], [1.0, 0.96, 0.90], high).map((v) => v * inten * (1 - haze * 0.35));
    this.sky.material.uniforms.uHor.value.set(...hor); this.sky.material.uniforms.uZen.value.set(...zen); this.sky.material.uniforms.uSunCol.value.set(...sunC.map((v) => v * 1.2));
    this.sky.material.uniforms.uNight.value = 1 - day;
    this.scene.fog.color.setRGB(hor[0], hor[1], hor[2], THREE.SRGBColorSpace);
    this.shared.uSunCol.value.setRGB(sunC[0] * 0.98, sunC[1] * 0.98, sunC[2] * 0.98);
    const amb = mix3([0.025, 0.032, 0.055], mix3([0.36, 0.33, 0.36], [0.33, 0.40, 0.52], high), day);
    this.shared.uAmbCol.value.setRGB(amb[0], amb[1], amb[2]);
    this.night = 1 - day; this.day = day;
    this.sun.color.setRGB(sunC[0], sunC[1], sunC[2]); this.sun.intensity = 2.6;
    this.hemi.color.setRGB(amb[0] * 1.6, amb[1] * 1.6, amb[2] * 1.6); this.hemi.groundColor.setRGB(amb[0] * 0.9, amb[1] * 0.8, amb[2] * 0.7); this.hemi.intensity = 2.2;
    if (this.seaMat) { this.seaMat.uniforms.uHorL.value.setRGB(hor[0], hor[1], hor[2], THREE.SRGBColorSpace); this.seaMat.uniforms.uZenL.value.setRGB(zen[0], zen[1], zen[2], THREE.SRGBColorSpace); }
  }

  buildClouds(cx, cz) {
    const CELL = 5200, R = 13, w = this.weather, off = this.cOff.array, par = this.cPar.array; let n = 0;
    const gx = Math.round(cx / CELL), gz = Math.round(cz / CELL);
    for (let j = -R; j <= R && n < this.cloudMax - 20; j++) for (let i = -R; i <= R && n < this.cloudMax - 20; i++) {
      if (i * i + j * j > R * R) continue;
      const X = gx + i, Z = gz + j;
      const big = hash2(Math.floor(X / 4), Math.floor(Z / 4), 5) * 0.6 + hash2(X, Z, 1) * 0.4;
      if (big > w.cover) continue;
      const px = (X + hash2(X, Z, 2) - 0.5) * CELL, pz = (Z + hash2(X, Z, 3) - 0.5) * CELL, base = w.base + hash2(X, Z, 4) * 220;
      const cnt = 5 + Math.floor(hash2(X, Z, 6) * 9), wid = 900 + hash2(X, Z, 7) * 2200, tall = 250 + hash2(X, Z, 8) * 650;
      for (let k = 0; k < cnt && n < this.cloudMax; k++) {
        const a = hash2(X * 31 + k, Z, 9) * 6.283, r = Math.sqrt(hash2(X, Z * 17 + k, 10)) * wid, hgt = hash2(X + k, Z - k, 11);
        const size = (520 + hash2(X - k, Z + k, 12) * 820) * (1 - hgt * 0.35);
        off[n * 3] = px + Math.cos(a) * r; off[n * 3 + 1] = base + size * 0.3 + hgt * tall; off[n * 3 + 2] = pz + Math.sin(a) * r * 0.7;
        par[n * 4] = size; par[n * 4 + 1] = 0.25 + hgt * 0.75; par[n * 4 + 2] = Math.floor(hash2(X, k, Z) * 4); par[n * 4 + 3] = (hash2(k, X, Z) - 0.5) * 0.6;
        n++;
      }
    }
    this.cloudCount = n; this.cloudCenter.set(cx, 0, cz); this.sortClouds(cx, 0, cz, true);
  }
  sortClouds(cx, cy, cz, force) {
    const n = this.cloudCount, off = this.cOff.array, par = this.cPar.array; if (!n) { this.cloudGeo.instanceCount = 0; return; }
    const idx = Array.from({ length: n }, (_, i) => i), d = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = off[i * 3] - cx, y = off[i * 3 + 1] - cy, z = off[i * 3 + 2] - cz; d[i] = x * x + y * y + z * z; }
    idx.sort((a, b) => d[b] - d[a]);
    const o2 = new Float32Array(n * 3), p2 = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const s = idx[i]; o2.set(off.subarray(s * 3, s * 3 + 3), i * 3); p2.set(par.subarray(s * 4, s * 4 + 4), i * 4); }
    off.set(o2); par.set(p2); this.cOff.needsUpdate = true; this.cPar.needsUpdate = true; this.cloudGeo.instanceCount = n;
  }

  update(dt, cam) {
    this.time += dt;
    const p = cam.position;
    this.sky.position.copy(p); this.sky.scale.setScalar(1000); this.sky.material.uniforms.uAlt.value = p.y;
    this.sun.position.copy(p).addScaledVector(this.shared.uSunDir.value, 1000); this.sun.target.position.copy(p);
    if (this.sea) { this.sea.position.set(Math.round(p.x / 2000) * 2000, 0, Math.round(p.z / 2000) * 2000); this.seaMat.uniforms.uTime.value = this.time; }
    this.drift.x += this.wind.x * dt * 0.6; this.drift.z += this.wind.z * dt * 0.6;
    this.shared.uCloudOff.value.set(-this.drift.x, -this.drift.z);
    if (this.clouds) {
      const cx = p.x - this.drift.x, cz = p.z - this.drift.z;
      if (Math.hypot(cx - this.cloudCenter.x, cz - this.cloudCenter.z) > 6000) this.buildClouds(cx, cz);
      else if ((this._cs = (this._cs || 0) + 1) % 45 === 0) this.sortClouds(cx, p.y, cz);
    }
  }
}
