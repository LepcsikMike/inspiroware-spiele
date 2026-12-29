// Gelaendedarstellung: jede Insel als Baum aus Kacheln, die in der Naehe der Kamera immer feiner werden.
// Die Farbe kommt aus dem Luftbild der Insel, das Relief aus dem Hoehenraster.
import * as THREE from '../vendor/three.module.min.js';
import { islands, groundAt, airports } from './terrainData.js';
import { ORTHO } from './data/ortho.js';

const N = 32;               // Felder je Kachelseite
const ROOT = 30720;         // Kantenlaenge der groebsten Kachel in Metern
const MAXLVL = 7;           // feinste Stufe: 240 m Kachel, 7,5 m Raster
const SPLIT = 2.3;          // Kachel teilen, wenn die Kamera naeher ist als SPLIT * Kantenlaenge
const V1 = N + 1, NV = V1 * V1 + 4 * V1;

function makeIndex() {
  const idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * V1 + i, b = a + 1, c = a + V1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  // Schuerzen an den vier Raendern gegen Ritzen zwischen verschieden feinen Kacheln
  const edge = [(k) => k, (k) => N * V1 + k, (k) => k * V1, (k) => k * V1 + N];
  for (let e = 0; e < 4; e++) for (let k = 0; k < N; k++) {
    const a = edge[e](k), b = edge[e](k + 1), c = V1 * V1 + e * V1 + k, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  return new THREE.BufferAttribute(new Uint16Array(idx), 1);
}
const INDEX = makeIndex();

const VERT = /* glsl */`
#include <common>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
}`;
const FRAG = /* glsl */`
uniform sampler2D tAlbedo; uniform sampler2D tNormal; uniform sampler2D tDetail; uniform sampler2D tPatch;
uniform sampler2D tOrtho; uniform vec2 uSlot[16];
uniform vec4 uIsl; uniform vec4 uPatch; uniform float uPatchOn;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmbCol;
uniform vec3 uLLPos; uniform vec3 uLLDir; uniform float uLLInt;
uniform float uCloudCover; uniform vec2 uCloudOff; uniform float uCloudBase;
#include <common>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
varying vec3 vWorld;
void main() {
  #include <logdepthbuf_fragment>
  vec2 uv = (vWorld.xz - uIsl.xy) * uIsl.zw;
  vec3 alb = texture2D(tAlbedo, uv).rgb;
  float dist = length(vWorld - cameraPosition);
  { vec2 ot = vWorld.xz / 5120.0, tl = floor(ot), sl = mod(tl, 4.0); vec3 o = texture2D(tOrtho, ot * 0.25).rgb; vec2 have = uSlot[int(sl.y * 4.0 + sl.x + 0.5)]; if (have == tl) alb = mix(alb, o, 1.0 - smoothstep(4800.0, 7300.0, dist)); }
  vec2 pu = (vWorld.xz - uPatch.xy) * uPatch.zw;
  if (uPatchOn > 0.5 && pu.x > 0.0 && pu.y > 0.0 && pu.x < 1.0 && pu.y < 1.0) {
    vec2 e = min(pu, 1.0 - pu);
    alb = mix(alb, texture2D(tPatch, pu).rgb, smoothstep(0.0, 0.08, min(e.x, e.y)));
  }
  vec4 nt = texture2D(tNormal, uv);
  vec2 nxz = nt.xy * 2.0 - 1.0;
  vec3 n = vec3(nxz.x, sqrt(max(0.05, 1.0 - dot(nxz, nxz))), nxz.y);
  // Feines Korn in der Naehe, damit der Boden im Tiefflug nicht verwaschen wirkt
  float d1 = texture2D(tDetail, vWorld.xz * 0.0041).r, d2 = texture2D(tDetail, vWorld.xz * 0.023).r, d3 = texture2D(tDetail, vWorld.xz * 0.117).r, d4 = texture2D(tDetail, vWorld.xz * 0.61).r;
  float nearF = 1.0 - smoothstep(60.0, 900.0, dist), midF = 1.0 - smoothstep(600.0, 7000.0, dist), farF = 1.0 - smoothstep(4000.0, 30000.0, dist);
  float dn = (d1 - 0.5) * 0.30 * farF + (d2 - 0.5) * 0.42 * midF + (d3 - 0.5) * 0.36 * midF + (d4 - 0.5) * 0.34 * nearF;
  float lum = dot(alb, vec3(0.3, 0.5, 0.2));
  alb = max(alb * (1.0 + dn * 1.25) + (alb - lum) * dn * 0.6, 0.0);
  float ndl = max(dot(n, uSunDir), 0.0);
  // Wolkenschatten: dasselbe Rauschen wie fuer die Wolkenfelder
  float sh = 1.0;
  if (uCloudCover > 0.01 && vWorld.y < uCloudBase) {
    vec2 cp = (vWorld.xz + uSunDir.xz / max(uSunDir.y, 0.15) * (uCloudBase - vWorld.y) + uCloudOff) / 9000.0;
    float c = texture2D(tDetail, cp).g * 0.65 + texture2D(tDetail, cp * 3.1).g * 0.35;
    sh = 1.0 - 0.45 * smoothstep(1.0 - uCloudCover * 0.75 - 0.08, 1.0 - uCloudCover * 0.75 + 0.08, c);
  }
  vec3 light = uAmbCol * (0.55 + 0.45 * n.y) + uSunCol * (0.28 + 0.72 * ndl) * sh;
  // Landescheinwerfer
  if (uLLInt > 0.0) {
    vec3 d = vWorld - uLLPos; float dl = length(d); d /= max(dl, 0.01);
    float cone = smoothstep(0.90, 0.985, dot(d, uLLDir));
    light += vec3(1.0, 0.96, 0.85) * uLLInt * cone * 900.0 / (dl * dl + 900.0);
  }
  gl_FragColor = vec4(alb * light, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

function makeDetailTexture() {
  // Kachelbares Rauschen, in R feines Korn und in G weiche Flecken (fuer Wolkenschatten)
  const S = 256, d = new Uint8Array(S * S * 4), r = new Float32Array(S * S);
  let seed = 1234567; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < S * S; i++) r[i] = rnd();
  const blur = (src, rad) => { const o = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let a = 0, n = 0; for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) { a += src[((y + j + S) % S) * S + ((x + i + S) % S)]; n++; } o[y * S + x] = a / n; } return o; };
  const f1 = blur(r, 1), f2 = blur(blur(r, 6), 6);
  let lo = 1, hi = 0; for (const v of f2) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < S * S; i++) { d[i * 4] = Math.min(255, Math.max(0, (f1[i] - 0.5) * 3.2 * 128 + 128)); d[i * 4 + 1] = ((f2[i] - lo) / (hi - lo)) * 255; d[i * 4 + 2] = r[i] * 255; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

function makeNormalTexture(isl) {
  const w = isl.hw, h = isl.hh, H = isl.H, d = new Uint8Array(w * h * 4), k = 1 / (2 * isl.hres);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    const hx = (H[r * w + Math.min(w - 1, c + 1)] - H[r * w + Math.max(0, c - 1)]) * k, hz = (H[Math.min(h - 1, r + 1) * w + c] - H[Math.max(0, r - 1) * w + c]) * k;
    const l = 1 / Math.hypot(hx, 1, hz);
    d[i * 4] = (-hx * l * 0.5 + 0.5) * 255; d[i * 4 + 1] = (-hz * l * 0.5 + 0.5) * 255; d[i * 4 + 2] = 255; d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// Scharfe Luftbildkacheln (10 m je Pixel) rund um die Kamera, ringfoermig in einer 2048er Textur abgelegt
class Ortho {
  constructor(renderer, aniso) {
    this.r = renderer; this.have = new Set(ORTHO.map((t) => t.join('_'))); this.slots = Array.from({ length: 16 }, () => new THREE.Vector2(1e6, 1e6)); this.want = new Array(16).fill(''); this.cache = new Map(); this.ready = [];
    const t = this.tex = new THREE.DataTexture(new Uint8Array(2048 * 2048 * 4), 2048, 2048, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; renderer.initTexture(t);
  }
  update(c) {
    const T = 5120, bx = Math.round(c.x / T) - 2, bz = Math.round(c.z / T) - 2;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const tx = bx + i, tz = bz + j, k = tx + '_' + tz, s = (((tz % 4) + 4) % 4) * 4 + (((tx % 4) + 4) % 4); if (this.want[s] === k) continue; this.want[s] = k;
      if (this.slots[s].x === tx && this.slots[s].y === tz) continue; if (!this.have.has(k)) continue;
      fetch(new URL(`../data/ortho/${k}.webp`, import.meta.url)).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((img) => { if (this.want[s] === k) this.ready.push({ s, tx, tz, img }); }).catch(() => { if (this.want[s] === k) this.want[s] = ''; });
    }
    for (let n = 0; n < 2; n++) this.put();
  }
  put() {
    const q = this.ready.shift(); if (!q || this.want[q.s] !== q.tx + '_' + q.tz) return;
    const src = new THREE.Texture(q.img); src.colorSpace = THREE.SRGBColorSpace; src.flipY = false; src.generateMipmaps = false; this.r.copyTextureToTexture(new THREE.Vector2((q.s % 4) * 512, Math.floor(q.s / 4) * 512), src, this.tex); this.slots[q.s].set(q.tx, q.tz); q.img.close && q.img.close();
  }
}

class Node {
  constructor(isl, level, x0, z0, size, parent) {
    this.isl = isl; this.level = level; this.x0 = x0; this.z0 = z0; this.size = size;
    this.children = null; this.mesh = null; this.state = 0; this.sel = -1;
    this.minH = parent ? parent.minH : -40; this.maxH = parent ? parent.maxH : isl.maxh;
  }
}

export class Terrain {
  constructor(scene, shared, renderer) {
    this.group = new THREE.Group(); this.group.name = 'terrain'; scene.add(this.group);
    this.shared = shared; this.frame = 0; this.queue = []; this.shown = new Set();
    this.detail = makeDetailTexture();
    this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.blank = new THREE.DataTexture(new Uint8Array([150, 135, 110, 255]), 1, 1, THREE.RGBAFormat); this.blank.colorSpace = THREE.SRGBColorSpace; this.blank.needsUpdate = true;
    this.loader = new THREE.TextureLoader();
    this.ortho = new Ortho(renderer, this.aniso);
    this.mats = new Map(); this.roots = []; this.patchCache = new Map();
    this.stats = { tiles: 0, built: 0 };
  }

  addIsland(isl) {
    const u = {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      tAlbedo: { value: this.blank }, tNormal: { value: makeNormalTexture(isl) }, tDetail: { value: this.detail }, tPatch: { value: this.blank },
      uIsl: { value: new THREE.Vector4(isl.x0, isl.z0, 1 / (isl.x1 - isl.x0), 1 / (isl.z1 - isl.z0)) }, uPatch: { value: new THREE.Vector4(0, 0, 1, 1) }, uPatchOn: { value: 0 },
      tOrtho: { value: this.ortho.tex }, uSlot: { value: this.ortho.slots },
      uSunDir: this.shared.uSunDir, uSunCol: this.shared.uSunCol, uAmbCol: this.shared.uAmbCol,
      uLLPos: this.shared.uLLPos, uLLDir: this.shared.uLLDir, uLLInt: this.shared.uLLInt,
      uCloudCover: this.shared.uCloudCover, uCloudOff: this.shared.uCloudOff, uCloudBase: this.shared.uCloudBase,
    };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, fog: true, side: THREE.DoubleSide });
    this.mats.set(isl.id, mat); isl.mat = mat; isl.texState = 0; isl.patchId = null;
    for (let z = isl.z0; z < isl.z1; z += ROOT) for (let x = isl.x0; x < isl.x1; x += ROOT) {
      const n = new Node(isl, 0, x, z, ROOT, null); this.build(n); this.roots.push(n);
    }
  }

  loadTexture(isl) {
    if (isl.texState) return; isl.texState = 1;
    this.loader.load(`data/tex_${isl.id}.jpg`, (t) => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
      isl.mat.uniforms.tAlbedo.value = t; isl.texState = 2;
    });
  }
  setPatch(isl, apt) {
    if (isl.patchId === apt.id) return; isl.patchId = apt.id;
    const p = apt.patch, u = isl.mat.uniforms;
    const use = (t) => { if (isl.patchId !== apt.id) return; u.tPatch.value = t; u.uPatch.value.set(p.e0, -p.n1, 1 / (p.e1 - p.e0), 1 / (p.n1 - p.n0)); u.uPatchOn.value = 1; };
    if (this.patchCache.has(apt.id)) return use(this.patchCache.get(apt.id));
    this.loader.load(`data/apt_${apt.id}.jpg`, (t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.aniso; t.needsUpdate = true; this.patchCache.set(apt.id, t); use(t); });
  }

  build(node) {
    const { x0, z0, size } = node, step = size / N, pos = new Float32Array(NV * 3), cx = x0 + size / 2, cz = z0 + size / 2;
    let lo = 1e9, hi = -1e9, k = 0;
    for (let j = 0; j < V1; j++) for (let i = 0; i < V1; i++) {
      const x = x0 + i * step, z = z0 + j * step, h = groundAt(x, z);
      if (h < lo) lo = h; if (h > hi) hi = h;
      pos[k++] = x - cx; pos[k++] = h; pos[k++] = z - cz;
    }
    node.minH = lo; node.maxH = hi; this.stats.built++;
    if (hi < -0.3) { node.state = 2; return; }
    const drop = size * 0.06 + 6, at = (i, j) => (j * V1 + i) * 3;
    const edges = [(q) => at(q, 0), (q) => at(q, N), (q) => at(0, q), (q) => at(N, q)];
    for (let e = 0; e < 4; e++) for (let q = 0; q < V1; q++) { const s = edges[e](q); pos[k++] = pos[s]; pos[k++] = pos[s + 1] - drop; pos[k++] = pos[s + 2]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(INDEX);
    const ymid = (lo + hi) / 2 - drop / 2;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, ymid, 0), Math.hypot(size * 0.7072, (hi - lo + drop) / 2) + 1);
    const m = new THREE.Mesh(g, node.isl.mat);
    m.position.set(cx, 0, cz); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false;
    this.group.add(m); node.mesh = m; node.state = 1;
  }

  dist(node, c) {
    const dx = Math.max(node.x0 - c.x, 0, c.x - node.x0 - node.size), dz = Math.max(node.z0 - c.z, 0, c.z - node.z0 - node.size), dy = Math.max(node.minH - c.y, 0, c.y - node.maxH);
    return Math.hypot(dx, dy, dz);
  }

  select(node, c) {
    if (node.state === 2) return;
    const d = this.dist(node, c);
    if (node.level < MAXLVL && d < node.size * SPLIT) {
      if (!node.children) {
        const h = node.size / 2, l = node.level + 1;
        node.children = [new Node(node.isl, l, node.x0, node.z0, h, node), new Node(node.isl, l, node.x0 + h, node.z0, h, node), new Node(node.isl, l, node.x0, node.z0 + h, h, node), new Node(node.isl, l, node.x0 + h, node.z0 + h, h, node)];
      }
      let ready = true;
      for (const ch of node.children) if (ch.state === 0) { ready = false; this.queue.push([d, ch]); }
      if (ready) { node.sel = this.frame; for (const ch of node.children) this.select(ch, c); return; }
    }
    node.sel = this.frame;
    if (node.mesh) { node.mesh.visible = true; this.now.add(node.mesh); }
  }

  prune(node) {
    if (!node.children) return;
    let old = true;
    for (const ch of node.children) { this.prune(ch); if (ch.children || this.frame - ch.sel < 900) old = false; }
    if (old) { for (const ch of node.children) if (ch.mesh) { this.group.remove(ch.mesh); ch.mesh.geometry.dispose(); } node.children = null; }
  }

  // budgetMs: wie lange pro Bild neue Kacheln gebaut werden duerfen
  update(camPos, budgetMs = 5) {
    this.ortho.update(camPos);
    this.frame++; this.queue.length = 0; this.now = new Set();
    for (const isl of islands) {
      if (!isl.mat) continue;
      const d = Math.hypot(Math.max(isl.x0 - camPos.x, 0, camPos.x - isl.x1), Math.max(isl.z0 - camPos.z, 0, camPos.z - isl.z1));
      if (d < 260000) this.loadTexture(isl);
      if (d < 30000) { let best = null, bd = 1e12; for (const a of airports) if (a.island === isl.id) { const q = Math.hypot(a.x - camPos.x, a.z - camPos.z); if (q < bd) { bd = q; best = a; } } if (best) this.setPatch(isl, best); }
    }
    for (const r of this.roots) this.select(r, camPos);
    for (const m of this.shown) if (!this.now.has(m)) m.visible = false;
    this.shown = this.now; this.stats.tiles = this.now.size;
    if (this.queue.length) {
      this.queue.sort((a, b) => a[0] - b[0]);
      const t0 = performance.now(); let n = 0;
      for (const [, node] of this.queue) { if (node.state === 0) this.build(node); if (++n >= 2 && performance.now() - t0 > budgetMs) break; }
    }
    if (this.frame % 300 === 0) for (const r of this.roots) this.prune(r);
    return this.queue.length;
  }

  // Nach einem Ortswechsel alles in voller Schaerfe aufbauen
  prewarm(camPos) { for (let i = 0; i < 40; i++) if (this.update(camPos, 60) === 0) break; }
}
