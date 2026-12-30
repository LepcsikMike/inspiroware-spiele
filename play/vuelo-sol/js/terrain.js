// Gelaendedarstellung: jede Insel als Baum aus Kacheln, die in der Naehe der Kamera immer feiner werden.
// Die Farbe kommt aus dem Luftbild der Insel, das Relief aus dem Hoehenraster.
import * as THREE from '../vendor/three.module.min.js';
import { islands, groundAt, airports } from './terrainData.js';
import { ORTHO } from './data/ortho.js';
import { reliefData, sunShadows, SHMAP_GLSL } from './shade.js';
import { WEATHER_GLSL } from './post.js';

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
#include <logdepthbuf_pars_vertex>
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}`;
const FRAG = /* glsl */`
uniform sampler2D tAlbedo; uniform sampler2D tNormal; uniform sampler2D tBoden; uniform sampler2D tBodenN; uniform sampler2D tPatch;
uniform sampler2D tOrtho; uniform vec2 uSlot[16];
uniform vec4 uIsl; uniform vec4 uPatch; uniform float uPatchOn;
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmbCol;
uniform vec3 uLLPos; uniform vec3 uLLDir; uniform float uLLInt;
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vWorld;
${WEATHER_GLSL}
${SHMAP_GLSL}
void main() {
  #include <logdepthbuf_fragment>
  vec2 uv = (vWorld.xz - uIsl.xy) * uIsl.zw;
  vec3 alb = texture2D(tAlbedo, uv).rgb, soft = texture2D(tAlbedo, uv, 2.5).rgb; alb = max(alb + clamp(alb - soft, -0.07, 0.07) * 0.6, 0.0);
  float dist = length(vWorld - cameraPosition);
  // Kleinere Luftbildkacheln rund um die Kamera, leicht nachgeschaerft
  { vec2 ot = vWorld.xz / 5120.0, tl = floor(ot), sl = mod(tl, 4.0); vec3 o = texture2D(tOrtho, ot * 0.25, -0.5).rgb, ob = texture2D(tOrtho, ot * 0.25, 2.2).rgb; o = max(o + clamp(o - ob, -0.12, 0.12) * 0.7, 0.0); vec2 have = uSlot[int(sl.y * 4.0 + sl.x + 0.5)]; if (have == tl) alb = mix(alb, o, 1.0 - smoothstep(4800.0, 7300.0, dist)); }
  float pad = 0.0;
  vec2 pu = (vWorld.xz - uPatch.xy) * uPatch.zw;
  if (uPatchOn > 0.5 && pu.x > 0.0 && pu.y > 0.0 && pu.x < 1.0 && pu.y < 1.0) {
    vec2 e = min(pu, 1.0 - pu);
    pad = smoothstep(0.0, 0.08, min(e.x, e.y)); alb = mix(alb, texture2D(tPatch, pu).rgb, pad);
  }
  float lum = dot(alb, vec3(0.3, 0.55, 0.15)); { vec3 ch = alb - lum; float cm = max(max(abs(ch.r), abs(ch.g)), abs(ch.b)); alb = max(vec3(lum) + ch * min(1.22, (0.055 + lum * 0.22) / max(cm, 0.001)), 0.0); } alb *= mix(0.80, 1.12, smoothstep(0.03, 0.34, lum));
  vec4 nt = texture2D(tNormal, uv);
  vec2 nxz = nt.xy * 2.0 - 1.0;
  vec3 n = vec3(nxz.x, sqrt(max(0.05, 1.0 - dot(nxz, nxz))), nxz.y);
  float steep = 1.0 - n.y, green = clamp((alb.g - max(alb.r, alb.b)) * 16.0 + 0.35, 0.0, 1.0);
  // Felswaende: Schichten laufen waagerecht um den Hang, wie in den Barrancos
  vec2 aw = abs(n.xz); float side = smoothstep(-0.12, 0.12, (aw.x - aw.y) / (aw.x + aw.y + 0.001)); vec2 wx = vec2(vWorld.z, vWorld.y * 1.7), wz = vec2(vWorld.x, vWorld.y * 1.7);
  vec4 rkA = mix(vec4(texture2D(tBoden, wz / 230.0).g, texture2D(tBodenN, wz / 230.0).rgb), vec4(texture2D(tBoden, wx / 230.0).g, texture2D(tBodenN, wx / 230.0).rgb), side);
  float rkB = mix(texture2D(tBoden, wz / 1150.0 + 0.3).g, texture2D(tBoden, wx / 1150.0 + 0.3).g, side);
  vec3 bA = texture2D(tBoden, vWorld.xz / 185.0).rgb, bB = texture2D(tBoden, vec2(vWorld.x * 0.8 - vWorld.z * 0.6, vWorld.x * 0.6 + vWorld.z * 0.8) / 97.0).rgb, bC = texture2D(tBoden, vec2(vWorld.z, -vWorld.x) / 1400.0).rgb;
  vec3 gA = texture2D(tBodenN, vWorld.xz / 26.0).rgb; float gB = texture2D(tBodenN, vWorld.zx / 6.1).b;
  float rock = smoothstep(0.10, 0.34, steep + (rkB - 0.5) * 0.12) * (1.0 - pad * 0.8);
  float dScrub = (bA.r - 0.5) * 0.85 + (bB.r - 0.5) * 0.50 + (bC.r - 0.5) * 0.35, dRock = (rkA.x - 0.5) * 1.25 + (rkB - 0.5) * 0.75, dGr = (gA.b - 0.5) * 0.42 + (gB - 0.5) * 0.36;
  float amt = mix(1.0, 0.45, pad), dn = (mix(dScrub, dRock, rock) + dGr * (1.0 - rock * 0.5)) * amt;
  float bush = max(bA.b, bB.b * 0.7) * (1.0 - rock) * (0.40 + 0.60 * green) * amt;
  alb *= exp(dn * 1.35); alb = mix(alb, alb * vec3(0.48, 0.63, 0.38), bush * 0.72); alb = mix(alb, alb * vec3(1.07, 1.0, 0.90), rock * 0.6);
  vec3 nd = n; nd.xz += (rkA.yz - 0.5) * vec2(1.0, 0.25) * rock * 0.95 + (vec2(bA.r, bB.r) - 0.5) * 0.10 * amt; nd = normalize(nd);
  float ndl = max(dot(nd, uSunDir), 0.0) * smoothstep(-0.02, 0.10, dot(n, uSunDir));
  float sh = cloudShade(vWorld, uSunDir) * smoothstep(0.12, 0.88, nt.b); if (sh > 0.01 && dist < 4000.0) sh *= sunMap(vWorld);
  float ao = clamp(nt.a * 2.0 - 1.0, 0.0, 1.0); if (vWorld.y < 6.0) ao = max(ao, 0.75); ao *= 1.0 - 0.35 * clamp(-dn * 2.0, 0.0, 1.0);
  vec3 light = uAmbCol * (0.62 + 0.38 * n.y) * ao * 1.12 + uSunCol * vec3(0.9, 0.85, 0.78) * 0.10 * ao + uSunCol * ndl * sh * 1.55;
  // Landescheinwerfer
  if (uLLInt > 0.0) {
    vec3 d = vWorld - uLLPos; float dl = length(d); d /= max(dl, 0.01);
    float cone = smoothstep(0.90, 0.985, dot(d, uLLDir));
    light += vec3(1.0, 0.96, 0.85) * uLLInt * cone * 900.0 / (dl * dl + 900.0);
  }
  gl_FragColor = vec4(alb * light, 1.0);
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
  const t = new THREE.DataTexture(reliefData(isl), isl.hw, isl.hh, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const s = isl.shoreTex = new THREE.DataTexture(isl.shore, isl.hw, isl.hh, THREE.RedFormat); s.unpackAlignment = 1; s.magFilter = s.minFilter = THREE.LinearFilter; s.needsUpdate = true; return t;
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
    const grey = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1, THREE.RGBAFormat), greyN = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, THREE.RGBAFormat); grey.needsUpdate = greyN.needsUpdate = true; this.uB = { value: grey }; this.uBN = { value: greyN };
    for (const [f, u] of [['boden', this.uB], ['boden_n', this.uBN]]) new THREE.TextureLoader().load(`data/${f}.webp`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; u.value = t; });
    this.blank = new THREE.DataTexture(new Uint8Array([150, 135, 110, 255]), 1, 1, THREE.RGBAFormat); this.blank.colorSpace = THREE.SRGBColorSpace; this.blank.needsUpdate = true;
    this.loader = new THREE.TextureLoader();
    this.ortho = new Ortho(renderer, this.aniso);
    this.mats = new Map(); this.roots = []; this.patchCache = new Map();
    this.stats = { tiles: 0, built: 0 };
  }

  addIsland(isl) {
    const u = {
      tAlbedo: { value: this.blank }, tNormal: { value: makeNormalTexture(isl) }, tBoden: this.uB, tBodenN: this.uBN, tPatch: { value: this.blank },
      uIsl: { value: new THREE.Vector4(isl.x0, isl.z0, 1 / (isl.x1 - isl.x0), 1 / (isl.z1 - isl.z0)) }, uPatch: { value: new THREE.Vector4(0, 0, 1, 1) }, uPatchOn: { value: 0 },
      tOrtho: { value: this.ortho.tex }, uSlot: { value: this.ortho.slots },
      uSunDir: this.shared.uSunDir, uSunCol: this.shared.uSunCol, uAmbCol: this.shared.uAmbCol,
      uLLPos: this.shared.uLLPos, uLLDir: this.shared.uLLDir, uLLInt: this.shared.uLLInt,
      uCloudCover: this.shared.uCloudCover, uCloudOff: this.shared.uCloudOff, uCloudBase: this.shared.uCloudBase, uCloudThick: this.shared.uCloudThick, tWx: this.shared.tWx,
      tShMap: this.shared.tShMap, uShMat: this.shared.uShMat, uShOn: this.shared.uShOn,
    };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
    this.mats.set(isl.id, mat); isl.mat = mat; isl.texState = 0; isl.patchId = null;
    for (let z = isl.z0; z < isl.z1; z += ROOT) for (let x = isl.x0; x < isl.x1; x += ROOT) {
      const n = new Node(isl, 0, x, z, ROOT, null); this.build(n); this.roots.push(n);
    }
  }

  // Bergschatten fuer die aktuelle Sonne neu rechnen
  setSun(dir) {
    for (const isl of islands) { if (!isl.mat) continue; const t = isl.mat.uniforms.tNormal.value; sunShadows(isl, t.image.data, dir); t.needsUpdate = true; }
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
    { let b = null, bd = 1e12; for (const i of islands) { if (!i.mat) continue; const d = Math.hypot(Math.max(i.x0 - camPos.x, 0, camPos.x - i.x1), Math.max(i.z0 - camPos.z, 0, camPos.z - i.z1)); if (d < bd) { bd = d; b = i; } } if (b && b !== this.nearIsl) { this.nearIsl = b; this.shared.tCoast.value = b.mat.uniforms.tNormal.value; this.shared.tShore.value = b.shoreTex; this.shared.uIslV.value.copy(b.mat.uniforms.uIsl.value); } }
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
