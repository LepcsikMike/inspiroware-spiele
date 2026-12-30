// Echte Haeuser, Strassen und Baeume rund um das Flugzeug. Daten: OpenStreetMap (ODbL), Kacheln von 2048 m.
import * as THREE from '../vendor/three.module.min.js';
import { islands, groundAt } from './terrainData.js';
import { WEATHER_GLSL } from './post.js';

const R = { niedrig: { near: 2300, far: 6500, extra: 2300 }, mittel: { near: 3600, far: 11000, extra: 3300 }, hoch: { near: 5200, far: 17000, extra: 4600 } };

const RELIEF = 'uniform sampler2D tCoast; uniform vec4 uIslV; varying vec3 vWp; float hillSh() { vec2 u = (vWp.xz - uIslV.xy) * uIslV.zw; return u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0 ? smoothstep(0.12, 0.88, texture2D(tCoast, u).b) : 1.0; }';
const hill = (s, S) => { s.uniforms.tCoast = S.tCoast; s.uniforms.uIslV = S.uIslV; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RELIEF).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directDiffuse *= hillSh();'); };
function buildingMaterial(U, S) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    hill(s, S); s.uniforms.uNight = U.uNight; s.uniforms.uFar = U.uFar;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; attribute vec2 aUv; attribute vec4 aPar; varying vec2 vU; varying vec4 vP; uniform float uFar;')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vU = aUv; vP = aPar;
        float gd = distance((modelMatrix * vec4(position, 1.0)).xz, cameraPosition.xz); transformed.y += aH * (1.0 - smoothstep(uFar * 0.84, uFar * 0.98, gd));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vU; varying vec4 vP; uniform float uNight; vec3 gLit;
      float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float n21(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      float bx(vec2 f, vec2 a, vec2 b, vec2 w) { vec2 s = smoothstep(a - w, a + w, f) * (1.0 - smoothstep(b - w, b + w, f)); return s.x * s.y; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      gLit = vec3(0.0); float kd = floor(vP.x + 0.5), sd = floor(vP.y + 0.5), fl = floor(vP.z + 0.5); vec2 fw = fwidth(vU) + 1e-4; vec3 cw = diffuseColor.rgb;
      if (kd < 1.5 || kd == 8.0) {
        vec2 c = floor(vU), f = fract(vU); vec2 w = clamp(fw * 0.7, 0.004, 0.5); float dist = smoothstep(0.35, 1.1, max(fw.x, fw.y));
        float r = h21(c + sd * 1.7 + vP.w * 3.1), up = step(0.0, vU.y), g = step(vU.y, 1.0);
        vec3 glass = mix(vec3(0.10, 0.14, 0.18), vec3(0.30, 0.38, 0.45), r * r); float win, cover = 0.0;
        cw *= 0.94 + 0.10 * n21(vU * vec2(1.3, 0.7) + sd);
        if (kd == 0.0) { float has = step(0.16, r); win = bx(f, vec2(0.30, 0.34), vec2(0.70, 0.80), w) * has; float fr = bx(f, vec2(0.26, 0.30), vec2(0.74, 0.84), w) * has; cw = mix(cw, mix(vec3(0.92), vec3(0.42, 0.28, 0.18), step(150.0, sd)), (fr - win) * 0.75); float door = bx(f, vec2(0.34, 0.0), vec2(0.66, 0.70), w) * g * step(0.72, h21(c.xx + sd)); cw = mix(cw, vec3(0.32, 0.20, 0.13), door); win *= 1.0 - door * 0.9; cover = 0.17; }
        else if (kd == 1.0) { float shop = g * bx(f, vec2(0.10, 0.05), vec2(0.90, 0.78), w); win = mix(bx(f, vec2(0.18, 0.12), vec2(0.82, 0.80), w), shop, g); float bal = step(0.45, h21(vec2(c.x, sd))) * (1.0 - g); float rail = bx(f, vec2(0.04, 0.02), vec2(0.96, 0.34), w) * bal; cw *= 1.0 - 0.28 * bal * bx(f, vec2(0.04, 0.34), vec2(0.96, 0.92), w); cw = mix(cw, diffuseColor.rgb * 1.04, rail); win *= 1.0 - rail; float slab = 1.0 - smoothstep(0.02, 0.06, f.y); cw *= 1.0 - 0.16 * slab; cover = 0.36; }
        else { win = bx(f, vec2(0.05, 0.22), vec2(0.95, 0.80), w); cover = 0.5; }
        win *= up * step(vU.y, fl - 0.02); float lit = step(0.62, h21(c * 1.31 + sd + 9.0));
        float W = mix(win, cover * up, dist); cw = mix(cw, mix(glass, vec3(0.17, 0.21, 0.25), dist), W);
        gLit = mix(vec3(1.0, 0.72, 0.38), vec3(0.95, 0.88, 0.72), h21(c + 4.0)) * W * mix(lit * (0.6 + 0.8 * h21(c + sd * 0.7)), 0.05 + 0.26 * h21(vec2(sd, floor(vP.w + 0.5))), dist) * uNight * 1.9; cw *= mix(1.0, 0.72, smoothstep(0.2, -1.5, vU.y) * 0.6);
      } else if (kd == 2.0 || kd == 6.0) { float a = kd == 2.0 ? vU.x * 12.0 : vU.x * 1.8; float fa = fwidth(a); cw *= 1.0 - 0.14 * (0.5 + 0.5 * sin(a * 6.283)) * (1.0 - smoothstep(0.2, 0.6, fa)); cw *= 0.9 + 0.16 * n21(vU * 0.5 + sd); if (kd == 2.0) { vec2 f = fract(vU); float d = bx(f, vec2(0.2, -0.1), vec2(0.8, 0.62), clamp(fw, 0.004, 0.4)) * step(0.7, h21(floor(vU.xx) + sd)) * step(vU.y, 0.9) * step(0.0, vU.y); cw = mix(cw, vec3(0.28, 0.33, 0.38), d); } }
      else if (kd == 3.0) { vec2 q = vU * vec2(1.0, 0.25); float a = fract(vU.x * 0.33), l = smoothstep(0.0, 0.05 + fwidth(vU.x * 0.33), abs(a - 0.5)); cw *= 0.82 + 0.18 * l; cw *= 0.86 + 0.22 * n21(vU * 0.3 + sd); }
      else if (kd == 4.0) { cw *= 0.80 + 0.30 * n21(vU * 0.45 + sd) ; cw *= 0.92 + 0.14 * n21(vU * 2.3 + sd); }
      else if (kd == 5.0) { float r = vU.y * 3.2, fr = fwidth(r); cw *= 1.0 - 0.28 * smoothstep(0.55, 1.0, fract(r)) * (1.0 - smoothstep(0.25, 0.7, fr)); cw *= 0.82 + 0.32 * n21(vU * vec2(4.0, 3.2) + sd); }
      else cw *= 0.92 + 0.12 * n21(vU + sd);
      diffuseColor.rgb = cw;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += gLit;');
  };
  return m;
}
function roadMaterial(U, S) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
  m.onBeforeCompile = (s) => {
    hill(s, S); s.uniforms.uNight = U.uNight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; varying vec4 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 0.9962; gl_Position = projectionMatrix * mvPosition;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vR; uniform float uNight;').replace('#include <color_fragment>', `#include <color_fragment>
      { float x = vR.x, e = abs(x), w = vR.z, k = vR.w; float px = fwidth(x) * 0.8 + 0.001; vec3 c = mix(vec3(0.150, 0.150, 0.152), vec3(0.255, 0.240, 0.215), clamp(k * 0.5, 0.0, 1.0)); float rn = 0.9 + 0.2 * fract(sin(floor(vR.y / 7.0) * 12.9898) * 43758.5); c *= mix(1.0, rn, 0.35); c *= 1.0 - 0.10 * smoothstep(0.5, 0.0, abs(abs(x) - 0.45));
        float mid = (1.0 - smoothstep(0.12 / w, 0.12 / w + px, e)) * step(k, 1.5) * (k < 0.5 ? step(0.55, fract(vR.y / 12.0)) : step(0.4, fract(vR.y / 9.0))); float ed = smoothstep(0.86 - px, 0.86, e) * (1.0 - smoothstep(0.92, 0.92 + px, e)) * step(k, 1.5);
        c = mix(c, vec3(0.72), max(mid, ed) * 0.8 * (1.0 - smoothstep(0.15, 0.6, px))); diffuseColor.rgb = c; diffuseColor.a = mix(0.94, 0.62, clamp(k * 0.5, 0.0, 1.0)) * (1.0 - smoothstep(0.90, 1.0, e)); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float d = fract(vR.y / 38.0) - 0.5; float g = exp(-d * d * 60.0) * step(0.5, vR.w); totalEmissiveRadiance += vec3(1.0, 0.68, 0.34) * g * uNight * 0.85; }');
  };
  return m;
}
// Baeume: Bilder echter 3D-Vorlagen von der Seite und von schraeg oben, immer zur Kamera gedreht
function treeMaterial(U, S, tex) {
  const vs = (sun) => `attribute vec4 aOff; attribute float aKind; uniform float uTreeFar; uniform vec3 uFace; uniform float uTime; varying vec2 vT; varying vec2 vQ; varying vec3 vWp; varying float vTint; varying vec3 vR3; varying vec3 vF3;
#include <common>\n#include <logdepthbuf_pars_vertex>
void main() {
  vec3 base = (modelMatrix * vec4(aOff.xyz, 1.0)).xyz; float hs = fract(sin(dot(aOff.xz, vec2(12.9898, 78.233))) * 43758.5453), td = distance(base.xz, cameraPosition.xz), k = aOff.w * (1.0 - smoothstep(uTreeFar * 0.82, uTreeFar, td));
  vec3 to = ${sun ? 'uFace' : 'normalize(cameraPosition - base)'}; float el = clamp(to.y, 0.0, 1.0); vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), to)); float tilt = smoothstep(0.30, 0.42, el); vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), cross(to, rt), 0.35 + 0.5 * tilt));
  float fl = hs > 0.5 ? 1.0 : -1.0; vec2 q = position.xy; q.x += (sin(uTime * 1.3 + base.x * 0.13 + base.z * 0.09) * 0.012) * q.y * q.y;
  vec3 wp = base + (rt * q.x + up * q.y) * k; vWp = wp; vQ = position.xy; vR3 = rt; vF3 = to; vTint = hs; vT = vec2((aKind * 4.0 + floor(hs * 3.999) + 0.5 + position.x * fl * 0.97) / 12.0, (tilt > 0.5 ? 0.0 : 0.5) + position.y * 0.5 * 0.985 + 0.004);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <logdepthbuf_vertex>\n}`;
  const u = { tMap: tex, uTreeFar: U.uTreeFar, uTime: U.uTime, uFace: S.uSunDir };
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...u, uSunDir: S.uSunDir, uSunCol: S.uSunCol, uAmbCol: S.uAmbCol, tCoast: S.tCoast, uIslV: S.uIslV, tWx: S.tWx, uCloudCover: S.uCloudCover, uCloudOff: S.uCloudOff, uCloudBase: S.uCloudBase, uCloudThick: S.uCloudThick }, vertexShader: vs(false), fragmentShader: `
uniform sampler2D tMap; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmbCol; varying vec2 vT; varying vec2 vQ; varying float vTint; varying vec3 vR3; varying vec3 vF3;
#include <common>\n#include <logdepthbuf_pars_fragment>\n${RELIEF}\n${WEATHER_GLSL}
void main() {\n#include <logdepthbuf_fragment>
  vec2 px = vec2(3072.0, 512.0) * vT; float lod = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px))))); vec4 t = texture2D(tMap, vT, -0.4); if (t.a * (1.0 + lod * 1.15) < 0.42) discard;
  vec3 alb = t.rgb * mix(vec3(0.80, 0.86, 0.78), vec3(1.16, 1.10, 1.0), vTint) * 1.10;
  vec3 n = normalize(vR3 * vQ.x * 1.7 + vec3(0.0, 1.0, 0.0) * (vQ.y - 0.42) * 1.6 + vF3 * 0.55); float wrap = clamp(dot(n, uSunDir) * 0.62 + 0.38, 0.0, 1.0), sh = hillSh() * cloudShade(vWp, uSunDir), back = pow(max(dot(-vF3, uSunDir), 0.0), 3.0) * 0.5;
  float inner = mix(0.55, 1.0, smoothstep(0.05, 0.75, vQ.y));
  gl_FragColor = vec4(alb * (uAmbCol * 1.25 * inner + uSunCol * (wrap * 1.45 + back) * sh * inner), 1.0);
}` });
  const d = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: vs(true), fragmentShader: `uniform sampler2D tMap; varying vec2 vT;\n#include <packing>\nvoid main() { if (texture2D(tMap, vT).a < 0.35) discard; gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }` });
  return { m, d };
}
function treeQuad() { return { p: new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3), i: [0, 1, 2, 0, 2, 3] }; }

export class City {
  constructor(scene, env) {
    this.scene = scene; this.env = env; this.tiles = new Map(); this.isl = {}; this.quality = 'mittel'; this.jobs = new Map(); this.nid = 1; this.queue = []; this.boxes = new Map(); this.count = 0;
    this.U = { uNight: { value: 0 }, uFar: { value: 11000 }, uTreeFar: { value: 3300 }, uTime: { value: 0 } }; const S = env.shared, tt = { value: null };
    tt.value = new THREE.TextureLoader().load('data/baeume.webp'); tt.value.colorSpace = THREE.SRGBColorSpace; tt.value.anisotropy = 4;
    this.mat = buildingMaterial(this.U, S); this.road = roadMaterial(this.U, S); const tr = treeMaterial(this.U, S, tt); this.tree = tr.m; this.treeD = tr.d; this.quad = treeQuad();
    this.matD = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); this.matD.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH;').replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); transformed.y += aH;'); };
    this.workers = []; for (let i = 0; i < 2; i++) { const w = new Worker(new URL('./cityWorker.js', import.meta.url), { type: 'module' }); w.busy = 0; w.onmessage = (e) => this.done(w, e.data); w.onerror = (e) => { window.__err && window.__err.push('Worker: ' + e.message); }; this.workers.push(w); }
  }
  setQuality(q) { this.quality = R[q] ? q : 'mittel'; const r = R[this.quality]; this.U.uFar.value = r.far; this.U.uTreeFar.value = r.extra; }
  async load(i) {
    const S = this.isl[i.id] = { ready: false };
    try {
      const b = await (await fetch(new URL(`../data/city_${i.id}.bin`, import.meta.url))).arrayBuffer(), n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
      S.S = J.s; S.buf = b; S.o = 4 + n; S.list = J.tiles.map((t) => ({ k: i.id + '/' + t[0] + '/' + t[1], tx: t[0], tz: t[1], off: t[2], len: t[3], nb: t[4], top: t[5], isl: S, cx: (t[0] + 0.5) * J.s, cz: (t[1] + 0.5) * J.s })); S.ready = true;
    } catch (e) { S.err = e; window.__err && window.__err.push('Stadtdaten: ' + e); }
  }
  done(w, d) { w.busy--; const j = this.jobs.get(d.id); this.jobs.delete(d.id); if (!j) return; j.T.wait[j.mode === 'extra' ? 'extra' : 'b'] = null; if (d.err) { window.__err && window.__err.push(d.err); return; } this.queue.push({ ...j, out: d.out }); }
  ask(t, T, mode) { const w = this.workers.reduce((a, b) => (b.busy < a.busy ? b : a)); if (w.busy > 1) return false; w.busy++; const id = this.nid++; this.jobs.set(id, { t, T, mode }); T.wait[mode === 'extra' ? 'extra' : 'b'] = mode; const buf = t.isl.buf.slice(t.isl.o + t.off, t.isl.o + t.off + t.len); w.postMessage({ id, buf, tx: t.tx, tz: t.tz, S: t.isl.S, mode }, [buf]); return true; }
  update(cam, dt) {
    this.U.uNight.value = this.env.night; this.U.uTime.value += dt; const r = R[this.quality], S = 2048, half = S * 0.72;
    for (const i of islands) { const dx = Math.max(i.x0 - cam.x, cam.x - i.x1, 0), dz = Math.max(i.z0 - cam.z, cam.z - i.z1, 0); if (!this.isl[i.id] && Math.hypot(dx, dz) < r.far + 9000) this.load(i); }
    // fertige Kacheln einhaengen, hoechstens eine je Bild
    const q = this.queue.shift(); if (q && this.tiles.get(q.t.k) === q.T) { if (q.mode === 'extra') this.addExtra(q.t, q.T, q.out); else this.addBuildings(q.t, q.T, q.mode, q.out); }
    if ((this._f = (this._f || 0) + 1) % 6 && this._last) return; this._last = true;
    const hy = Math.max(0, cam.y - 300), want = [];
    for (const id in this.isl) { const L = this.isl[id]; if (!L.ready) continue; for (const t of L.list) { const d = Math.hypot(Math.hypot(t.cx - cam.x, t.cz - cam.z), hy * 0.8) - half; if (d < r.far) want.push([d, t]); else if (d > r.far * 1.12 && this.tiles.has(t.k)) this.drop(t.k); } }
    want.sort((a, b) => a[0] - b[0]);
    for (const [d, t] of want) {
      let T = this.tiles.get(t.k); if (!T) this.tiles.set(t.k, T = { t, wait: {}, grp: null });
      const mode = d < r.near ? 'near' : d < r.near * 1.15 && T.mode === 'near' ? 'near' : 'far';
      if (t.nb && T.mode !== mode && !T.wait.b && !(this.queue.some((q2) => q2.T === T && q2.mode !== 'extra'))) { if (!this.ask(t, T, mode)) break; }
      if (d < r.extra && !T.extra && !T.wait.extra && !this.queue.some((q2) => q2.T === T && q2.mode === 'extra')) { if (!this.ask(t, T, 'extra')) break; }
      if (d > r.extra * 1.25 && T.extra) { for (const m of T.extra) { this.scene.remove(m); m.geometry.dispose(); } T.extra = null; }
    }
  }
  addBuildings(t, T, mode, o) {
    if (T.mesh) { this.scene.remove(T.mesh); this.count -= T.mesh.userData.tris; T.mesh.geometry.dispose(); T.mesh = null; } T.mode = mode; T.box = o.box; if (!o.idx.length) return;
    const g = new THREE.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm));
    A('position', o.pos, 3); A('normal', o.nrm, 4, true); A('color', o.col, 4, true); A('aH', o.h, 1); A('aUv', o.uv, 2); A('aPar', o.par, 4); g.setIndex(new THREE.BufferAttribute(o.idx, 1));
    // Farben liegen als sRGB vor
    const c = o.col; for (let i = 0; i < c.length; i++) if ((i & 3) !== 3) c[i] = LIN[c[i]];
    const S = t.isl.S; let y0 = 1e9, y1 = -1e9; for (let i = 1; i < o.pos.length; i += 3) { if (o.pos[i] < y0) y0 = o.pos[i]; if (o.pos[i] > y1) y1 = o.pos[i]; }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(S / 2, (y0 + y1 + 60) / 2, S / 2), Math.hypot(S * 0.75, (y1 - y0 + 90) / 2));
    const m = new THREE.Mesh(g, this.mat); m.position.set(t.tx * S, 0, t.tz * S); m.matrixAutoUpdate = false; m.updateMatrix(); m.updateMatrixWorld(true); m.userData.tris = o.idx.length / 3; m.castShadow = mode === 'near'; m.receiveShadow = true; m.customDepthMaterial = this.matD; this.count += m.userData.tris; this.scene.add(m); T.mesh = m;
  }
  addExtra(t, T, o) {
    const S = t.isl.S, ox = t.tx * S, oz = t.tz * S; T.extra = [];
    if (o.roads.length) {
      const P = [], Q = [], N = [], I = [];
      for (const rd of o.roads) {
        const p = rd.p, n = p.length / 2, L = []; for (let i = 0; i < n; i++) { const x = p[i * 2], z = p[i * 2 + 1]; if (i) { const a = L[L.length - 1], d = Math.hypot(x - a[0], z - a[1]), c = Math.ceil(d / 28); for (let k = 1; k < c; k++) L.push([a[0] + (x - a[0]) * k / c, a[1] + (z - a[1]) * k / c]); } L.push([x, z]); }
        let s = 0, b = P.length / 3; const hw = rd.w / 2;
        for (let i = 0; i < L.length; i++) {
          const a = L[Math.max(0, i - 1)], c = L[Math.min(L.length - 1, i + 1)]; let dx = c[0] - a[0], dz = c[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; if (i) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
          for (const e of [-1, 1]) { const x = L[i][0] - dz * hw * e, z = L[i][1] + dx * hw * e; P.push(x, groundAt(x + ox, z + oz) + 0.35, z); N.push(0, 1, 0); Q.push(e, s, hw, rd.k); }
          if (i) { const v = b + i * 2; I.push(v - 2, v, v - 1, v - 1, v, v + 1); }
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(Q, 4)); g.setIndex(I);
      const m = new THREE.Mesh(g, this.road); m.material.side = THREE.DoubleSide; m.position.set(ox, 0, oz); m.renderOrder = 8; m.receiveShadow = true; g.computeBoundingSphere(); this.scene.add(m); T.extra.push(m);
    }
    if (o.trees.length) {
      // Waelder dichter: jeder Baum bekommt Nachbarn, Kiefern mehr als Gartenbaeume
      const src = o.trees, ex = this.quality === 'hoch' ? [1, 0, 4] : this.quality === 'mittel' ? [0, 0, 2] : [0, 0, 0], L = []; for (let i = 0; i < src.length; i += 3) { const k = src[i + 2]; L.push(src[i], src[i + 1], k); for (let e = 0; e < ex[k]; e++) { const a = (src[i] * 3.1 + e * 2.4) % 6.283, r = 4 + ((src[i + 1] * 5.3 + e * 3.7) % 6); L.push(src[i] + Math.cos(a) * r, src[i + 1] + Math.sin(a) * r, k); } }
      o.trees = L; const n = L.length / 3;
      const off = new Float32Array(n * 4), kd = new Float32Array(n); let y0 = 1e9, y1 = -1e9; const H = [8, 11, 17];
      for (let i = 0; i < n; i++) { const x = o.trees[i * 3], z = o.trees[i * 3 + 1], k = o.trees[i * 3 + 2], y = groundAt(x + ox, z + oz); off[i * 4] = x; off[i * 4 + 1] = y - 0.2; off[i * 4 + 2] = z; off[i * 4 + 3] = H[k] * (0.70 + 0.65 * ((x * 7.13 + z * 3.7) % 1)); kd[i] = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', this.quad.p); g.setIndex(this.quad.i); g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); g.setAttribute('aKind', new THREE.InstancedBufferAttribute(kd, 1)); g.instanceCount = n;
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(S / 2, (y0 + y1) / 2, S / 2), Math.hypot(S * 0.72, (y1 - y0) / 2 + 20)); const m = new THREE.Mesh(g, this.tree); m.position.set(ox, 0, oz); m.castShadow = true; m.customDepthMaterial = this.treeD; this.scene.add(m); T.extra.push(m);
    }
  }
  drop(k) { const T = this.tiles.get(k); if (!T) return; if (T.mesh) { this.scene.remove(T.mesh); this.count -= T.mesh.userData.tris; T.mesh.geometry.dispose(); } if (T.extra) for (const m of T.extra) { this.scene.remove(m); m.geometry.dispose(); } this.tiles.delete(k); }
  // Trifft ein Punkt ein Haus?
  hit(x, y, z) {
    const S = 2048, tx = Math.floor(x / S), tz = Math.floor(z / S);
    for (const id in this.isl) { const T = this.tiles.get(id + '/' + tx + '/' + tz); if (!T || !T.box) continue; const b = T.box, lx = x - tx * S, lz = z - tz * S; for (let i = 0; i < b.length; i += 8) { if (y > b[i + 7] || y < b[i + 6]) continue; const dx = lx - b[i], dz = lz - b[i + 1]; if (Math.abs(dx * b[i + 2] + dz * b[i + 3]) < b[i + 4] * 0.94 && Math.abs(-dx * b[i + 3] + dz * b[i + 2]) < b[i + 5] * 0.94) return true; } }
    return false;
  }
  get pending() { return this.jobs.size + this.queue.length; }
}
const LIN = new Uint8Array(256); for (let i = 0; i < 256; i++) LIN[i] = Math.round(255 * Math.pow(i / 255, 2.2));
