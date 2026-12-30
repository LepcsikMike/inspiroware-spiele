// Himmel, Sonne, Dunst, Meer und Wolken. Dazu Tageszeit und Wetter.
import * as THREE from '../vendor/three.module.min.js';
import { DEG, clamp, lerp, smoothstep } from './geo.js';

// Dunst und Wolken rechnet post.js nach dem Zeichnen, hier entstehen Himmel, Meer, Licht und Wetterwerte.
import { makeSky, SKY_GLSL } from './sky.js';
import { WEATHER_GLSL } from './post.js';

export const WEATHER = {
  klar: { name: 'Klar', vis: 95000, cover: 0.07, base: 1500, thick: 450, cirrus: 0.35, wind: 6, turb: 0.0 },
  heiter: { name: 'Leicht bewölkt', vis: 60000, cover: 0.28, base: 1300, thick: 850, cirrus: 0.75, wind: 10, turb: 0.08 },
  passat: { name: 'Passatwolken', vis: 45000, cover: 0.55, base: 1000, thick: 800, cirrus: 0.5, wind: 16, turb: 0.18 },
  windig: { name: 'Windig und böig', vis: 35000, cover: 0.4, base: 1100, thick: 1000, cirrus: 0.85, wind: 24, turb: 0.45 },
  dunst: { name: 'Dunstig (Calima)', vis: 9000, cover: 0.1, base: 1600, thick: 400, cirrus: 0.15, wind: 8, turb: 0.1 },
};
export const TIMES = { morgen: { name: 'Morgen', h: 8.2 }, mittag: { name: 'Mittag', h: 13.0 }, abend: { name: 'Abend', h: 19.3 }, nacht: { name: 'Nacht', h: 23.0 } };

const SKY_V = `varying vec3 vDir; void main() { vDir = position; vec4 p = modelViewMatrix * vec4(position, 0.0); gl_Position = projectionMatrix * vec4(p.xyz, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
const SKY_F = `uniform vec3 uSunCol; uniform float uNight; uniform float uAlt; uniform float uCirrus; uniform float uTime; uniform sampler2D tWx; uniform vec3 uMoon;
varying vec3 vDir;
${SKY_GLSL}
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vDir); vec3 col = skyLut(vec3(d.x, max(d.y, 0.0), d.z)) * mix(1.0, 0.72, clamp(uAlt / 14000.0, 0.0, 1.0) * smoothstep(0.0, 0.5, d.y));
  float sd = dot(d, uSunDir);
  col += uSunCol * (smoothstep(0.999955, 0.999975, sd) * 45.0 + pow(max(sd, 0.0), 900.0) * 0.55 + pow(max(sd, 0.0), 90.0) * 0.10);
  if (d.y > 0.015 && uCirrus > 0.0) {        // Schleierwolken in 9 km Hoehe
    vec2 q = d.xz / d.y * max(9000.0 - uAlt, 800.0) + cameraPosition.xz; float c = texture2D(tWx, q / 74000.0 + uTime * 0.00004).g * (0.55 + 0.9 * texture2D(tWx, q / 210000.0).b); c = clamp(c * uCirrus * 1.35 - 0.24, 0.0, 0.55) * smoothstep(0.015, 0.16, d.y);
    col = mix(col, uSunCol * (0.75 + 1.6 * pow(max(sd, 0.0), 8.0)) + col * 0.55, c);
  }
  if (uNight > 0.01 && d.y > -0.02) {
    vec3 g = d * 170.0, c0 = floor(g); float s = hash(c0); if (s > 0.976) { vec3 o = vec3(hash(c0 + 3.1), hash(c0 + 5.7), hash(c0 + 9.3)) * 0.7 + 0.15; float r = length(g - c0 - o), b = pow(hash(c0 + 1.7), 5.0); vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.68), hash(c0 + 2.3)); col += tint * smoothstep(0.16, 0.0, r) * (0.22 + 2.6 * b) * uNight * smoothstep(0.0, 0.22, d.y); }
    float band = exp(-pow(dot(d, normalize(vec3(0.55, 0.45, -0.7))) * 3.6, 2.0)); col += vec3(0.020, 0.021, 0.030) * band * (0.35 + texture2D(tWx, d.xz * 0.7 + d.y * 0.3).b) * uNight * smoothstep(0.02, 0.35, d.y);
    float m = dot(d, uMoon); if (m > 0.99) { col += vec3(0.05, 0.06, 0.08) * pow(m, 1800.0) * uNight; vec3 mr = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0))); vec2 mu = vec2(dot(d, mr), dot(d, cross(mr, uMoon))) * 190.0; col += vec3(1.0, 0.97, 0.88) * smoothstep(0.99996 , 0.999968, m) * (0.62 + 0.38 * texture2D(tWx, mu * 0.09 + 0.4).b) * 1.2 * uNight; }
  }
  gl_FragColor = vec4(col, 1.0);
}`;

const SEA_V = `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vWorld;
void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;\n#include <logdepthbuf_vertex>\n}`;
const SEA_F = `uniform sampler2D tDetail; uniform float uTime; uniform vec3 uSunCol; uniform vec3 uAmbCol; uniform vec2 uWindDir; uniform float uWind; uniform float uNight; uniform vec3 uMoon;
uniform sampler2D tShore; uniform vec4 uIslV;
#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vWorld;
${SKY_GLSL}
${WEATHER_GLSL}
mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float hgt(vec2 q) {
  vec2 w = uWindDir * uTime;
  return texture2D(tDetail, rot(0.35) * q * 0.0013 + w * 0.0012).g * 0.42 + texture2D(tDetail, rot(-0.6) * q * 0.0047 + w * 0.0042).g * 0.30 + texture2D(tDetail, rot(1.1) * q * 0.0171 - w.yx * 0.009).g * 0.17 + texture2D(tDetail, rot(0.2) * q * 0.063 + w * 0.024).g * 0.08 + texture2D(tDetail, q * 0.19 + w * 0.05).r * 0.03;
}
void main() {
  #include <logdepthbuf_fragment>
  vec3 V = cameraPosition - vWorld; float dist = length(V); V /= dist;
  vec2 p = vWorld.xz; float ep = 0.9 + dist * 0.0032;
  float hx = hgt(p + vec2(ep, 0.0)) - hgt(p - vec2(ep, 0.0)), hz = hgt(p + vec2(0.0, ep)) - hgt(p - vec2(0.0, ep));
  float gust = texture2D(tWx, p / 9000.0 + uWindDir * uTime * 0.0006).b, wind = uWind * (0.55 + 0.9 * gust);
  vec2 cu = (p - uIslV.xy) * uIslV.zw; float shore = 0.0; if (cu.x > 0.001 && cu.y > 0.001 && cu.x < 0.999 && cu.y < 0.999) shore = texture2D(tShore, cu).r * 1.25;
  float str = (1.7 + wind * 0.24) / (1.0 + dist * 0.00055) * (1.0 - 0.35 * shore);
  vec3 n = normalize(vec3(-hx * str, 1.0, -hz * str));
  float nv = max(dot(n, V), 0.0), fres = 0.02 + 0.98 * pow(1.0 - nv, 5.0) / (1.0 + 0.035 * wind * smoothstep(300.0, 6000.0, dist) * 1.6);
  vec3 R = reflect(-V, n); R.y = abs(R.y) + 0.02; R = normalize(R); vec3 sky = skyLut(R);
  float cs = cloudShade(vWorld, uSunDir), sun = max(uSunDir.y, 0.0); vec3 lit = uSunCol * (0.25 + 0.75 * sun) * mix(0.55, 1.0, cs) + uAmbCol * 0.8;
  vec3 deep = vec3(0.0045, 0.036, 0.078) + vec3(0.0, 0.010, 0.012) * (gust - 0.5), turq = vec3(0.030, 0.235, 0.255), sand = vec3(0.30, 0.42, 0.36);
  float sh2 = min(shore * shore, 1.0), patchy = 0.75 + 0.5 * texture2D(tDetail, p * 0.0024).g; vec3 body = mix(deep, turq, clamp(sh2 * patchy, 0.0, 1.0)); body = mix(body, sand, smoothstep(0.95, 1.04, shore) * 0.45);
  body += vec3(0.0, 0.05, 0.05) * max(hgt(p) - 0.52, 0.0) * 1.6;
  vec3 col = mix(body * lit, sky, clamp(fres, 0.0, 1.0));
  float gl = max(dot(R, uSunDir), 0.0), rough = 1.0 / (0.0016 + 0.00016 * wind + min(dist, 20000.0) * 1.5e-7);
  col += uSunCol * cs * exp((gl - 1.0) * rough) * (0.6 + 1.6 * fres) * 5.0 + uSunCol * cs * pow(gl, 12.0) * 0.035;
  col += vec3(0.62, 0.76, 1.0) * (pow(max(dot(R, uMoon), 0.0), 700.0) * 0.55 + pow(max(dot(R, uMoon), 0.0), 40.0) * 0.012) * uNight;
  float fo = texture2D(tDetail, rot(0.5) * p * 0.017 + uWindDir * uTime * 0.012).g * texture2D(tDetail, p * 0.083).r * 1.9, foam = smoothstep(0.90 - wind * 0.0065, 1.02 - wind * 0.0045, fo) * (1.0 - smoothstep(1200.0, 7000.0, dist)) * smoothstep(6.0, 16.0, wind);
  float sn = texture2D(tDetail, p * 0.021 + uTime * 0.004).g, surf = smoothstep(0.90, 0.99, shore + (sn - 0.5) * 0.09) * (0.45 + 0.55 * smoothstep(1.08, 1.0, shore)) * smoothstep(0.42, 0.70, texture2D(tDetail, p * 0.034 - uTime * 0.012).g * 0.6 + 0.4 * (0.5 + 0.5 * sin(shore * 95.0 - uTime * 0.7 + sn * 9.0)));
  col = mix(col, vec3(0.86) * lit, clamp(foam * 0.5 + surf * 0.75, 0.0, 0.85));
  gl_FragColor = vec4(col, 1.0);
}`;

export class Environment {
  constructor(scene, detailTex) {
    this.scene = scene;
    this.shared = {
      uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.3).normalize() }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uAmbCol: { value: new THREE.Color(0.4, 0.45, 0.55) },
      uLLPos: { value: new THREE.Vector3() }, uLLDir: { value: new THREE.Vector3(0, 0, -1) }, uLLInt: { value: 0 },
      uCloudCover: { value: 0.2 }, uCloudOff: { value: new THREE.Vector2() }, uCloudBase: { value: 1200 }, uCloudThick: { value: 900 }, uFogDen: { value: 4e-5 }, uMoon: { value: new THREE.Vector3(-0.45, 0.42, -0.6).normalize() },
      tSky: { value: null }, tWx: { value: null }, tVol: { value: null }, tCoast: { value: null }, tShore: { value: null }, tShMap: { value: null }, uShMat: { value: new THREE.Matrix4() }, uShOn: { value: 0 }, uIslV: { value: new THREE.Vector4(1e9, 0, 1, 1) },
    };
    this.skyTab = makeSky(); this.shared.tSky.value = this.skyTab.tex;
    const wx = new THREE.TextureLoader().load(new URL('../data/wetter.png', import.meta.url).href); wx.wrapS = wx.wrapT = THREE.RepeatWrapping; wx.minFilter = THREE.LinearMipmapLinearFilter; this.shared.tWx.value = wx;
    fetch(new URL('../data/wolke.bin', import.meta.url)).then((r) => r.arrayBuffer()).then((b) => { const t = new THREE.Data3DTexture(new Uint8Array(b), 64, 64, 64); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; this.shared.tVol.value = t; }).catch((e) => window.__err && window.__err.push('Wolken: ' + e));
    this.wind = { x: 0, y: 0, z: 0 }; this.windDir = 30; this.windKt = 8; this.turb = 0; this.night = 0; this.time = 0; this.hour = 13;
    this.weather = WEATHER.heiter; this.drift = new THREE.Vector3();

    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      uniforms: { tSky: this.shared.tSky, tWx: this.shared.tWx, uSunDir: this.shared.uSunDir, uMoon: this.shared.uMoon, uSunCol: { value: new THREE.Vector3(1, 1, 1) }, uNight: { value: 0 }, uAlt: { value: 0 }, uCirrus: { value: 0.5 }, uTime: { value: 0 } },
      vertexShader: SKY_V, fragmentShader: SKY_F, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -1000; scene.add(this.sky);

    this.sun = new THREE.DirectionalLight(0xffffff, 2.5); scene.add(this.sun); scene.add(this.sun.target);
    const c = this.sun.shadow; c.mapSize.set(2048, 2048); c.camera.near = 10; c.camera.far = 6000; c.bias = -0.0005; c.normalBias = 0.6; c.autoUpdate = false; this.shPos = new THREE.Vector3(1e9, 0, 0);
    this.hemi = new THREE.HemisphereLight(0xbfd4ff, 0x6b6250, 1.2); scene.add(this.hemi);
    this.detail = detailTex;
  }

  // Kleine Himmelskugel als Spiegelbild fuer glaenzende Flaechen (Flugzeuglack, Scheiben)
  reflections(renderer) {
    if (this.envRT && this.envHour === this.hour && this.envW === this.weather) return this.envRT.texture;
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), pos = g.attributes.position, col = [], u = this.sky.material.uniforms, H = this.horV, Z = this.zenV, d = this.shared.uSunDir.value, S = u.uSunCol.value, f = 0.12 + 0.88 * this.day;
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
    const S = this.shared;
    this.seaMat = new THREE.ShaderMaterial({
      uniforms: { tDetail: { value: detailTex }, uTime: { value: 0 }, uNight: { value: 0 }, uWindDir: { value: new THREE.Vector2(1, 0) }, uWind: { value: 8 }, uSunDir: S.uSunDir, uSunCol: S.uSunCol, uAmbCol: S.uAmbCol, uMoon: S.uMoon, tSky: S.tSky, tWx: S.tWx, uCloudCover: S.uCloudCover, uCloudOff: S.uCloudOff, uCloudBase: S.uCloudBase, uCloudThick: S.uCloudThick, tShore: S.tShore, uIslV: S.uIslV },
      vertexShader: SEA_V, fragmentShader: SEA_F });
    this.sea = new THREE.Mesh(g, this.seaMat); this.sea.frustumCulled = false; this.scene.add(this.sea);
  }

  setWeather(w, windDirDeg, windKt) {
    this.weather = w; this.windDir = windDirDeg ?? this.windDir; this.windKt = windKt ?? w.wind; this.turb = w.turb;
    const a = this.windDir * DEG, v = this.windKt * 0.514444;
    this.wind.x = -Math.sin(a) * v; this.wind.z = Math.cos(a) * v; this.wind.y = 0;      // Wind weht aus windDir
    this.shared.uFogDen.value = 2.6 / w.vis;
    this.shared.uCloudCover.value = w.cover; this.shared.uCloudBase.value = w.base; this.shared.uCloudThick.value = w.thick; this.sky.material.uniforms.uCirrus.value = w.cirrus;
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
    this.horV = new THREE.Vector3(...hor); this.zenV = new THREE.Vector3(...zen); this.sky.material.uniforms.uSunCol.value.set(...sunC.map((v) => v * 1.1)); this.sky.material.uniforms.uNight.value = clamp((1 - day - 0.3) / 0.7, 0, 1);
    if (this.tabKey !== h + '/' + haze) { this.tabKey = h + '/' + haze; this.skyTab.compute(e, haze); }
    this.shared.uSunCol.value.setRGB(sunC[0] * 0.98, sunC[1] * 0.98, sunC[2] * 0.98);
    const amb = mix3([0.040, 0.052, 0.088], mix3([0.36, 0.33, 0.36], [0.33, 0.40, 0.52], high), day);
    this.shared.uAmbCol.value.setRGB(amb[0], amb[1], amb[2]);
    this.night = 1 - day; this.day = day;
    this.sun.color.setRGB(sunC[0], sunC[1], sunC[2]); this.sun.intensity = 3.7; this.cabSun = 2.6;
    this.hemi.color.setRGB(amb[0] * 1.6, amb[1] * 1.6, amb[2] * 1.6); this.hemi.groundColor.setRGB(amb[0] * 0.9, amb[1] * 0.8, amb[2] * 0.7); this.hemi.intensity = 2.2;
    if (this.seaMat) this.seaMat.uniforms.uNight.value = clamp((this.night - 0.3) / 0.7, 0, 1); if (this.onHour) this.onHour(sd, e);
  }

  // Schattenkarte wandert in Schritten mit der Kamera mit, gezeichnet wird sie nur, wenn sich etwas geaendert hat
  shadows(p) {
    const s = this.sun, S = this.shared, on = this.shadowOn && this.sunElev > 1.2 && p.y < 3500; s.castShadow = !!this.shadowOn; S.uShOn.value = on && s.shadow.map ? 1 : 0;
    const agl = Math.max(20, p.y - (this.ground ? this.ground(p.x, p.z) : 0)), half = clamp(Math.round((320 + agl * 1.5) / 200) * 200, 400, 2200), f = this.fwd || { x: 0, z: 0 }, cx = p.x + f.x * half * 0.6, cz = p.z + f.z * half * 0.6;
    this.shT = (this.shT || 0) + 1; const mv = Math.hypot(cx - this.shPos.x, cz - this.shPos.z);
    if (mv > half * 0.12 || half !== this.shHalf || this.shT > 90 || this.shHour !== this.hour) {
      const c = s.shadow.camera; if (half !== this.shHalf) { c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); }
      this.shHalf = half; this.shT = 0; this.shHour = this.hour; this.shPos.set(cx, this.ground ? Math.max(0, this.ground(cx, cz)) : 0, cz); s.target.position.copy(this.shPos); s.position.copy(this.shPos).addScaledVector(S.uSunDir.value, 3000); s.updateMatrixWorld(); s.target.updateMatrixWorld(); s.shadow.needsUpdate = on;
    }
    if (s.shadow.map) { S.tShMap.value = s.shadow.map.texture; S.uShMat.value = s.shadow.matrix; }
  }

  update(dt, cam) {
    this.time += dt;
    const p = cam.position;
    this.sky.position.copy(p); this.sky.scale.setScalar(1000); this.sky.material.uniforms.uAlt.value = p.y; this.sky.material.uniforms.uTime.value = this.time;
    this.shadows(p);
    if (this.sea) { this.sea.position.set(Math.round(p.x / 2000) * 2000, 0, Math.round(p.z / 2000) * 2000); this.seaMat.uniforms.uTime.value = this.time; }
    this.drift.x += this.wind.x * dt * 0.6; this.drift.z += this.wind.z * dt * 0.6;
    this.shared.uCloudOff.value.set(-this.drift.x, -this.drift.z);
  }
}
