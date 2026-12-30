// Baukasten fuer die Cockpits: Formen, Oberflaechen, Beschriftung, Leuchtfelder.
// Unbewegliche Teile werden je Material zu einem Netz verschmolzen, bewegliche gleichartige Teile laufen als Instanzen.
import { LANG, tr, fit } from '../i18n.js';
import * as THREE from '../../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
// ---------- Oberflaechen (Rauheit als Normalentextur) ----------
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function normalTex(S, heightFn, strength) {
  const h = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) h[y * S + x] = heightFn(x, y);
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), H = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4; im.data[i] = (dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function cells(S, n) {        // gekachelte Zellen, ergibt Leder- und Narbenstruktur
  const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.push([(i + rnd()) * S / n, (j + rnd()) * S / n]); const q = S / n;
  return (x, y) => { const ci = Math.floor(x / q), cj = Math.floor(y / q); let a = 1e9, b = 1e9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const I = ci + i, J = cj + j, k = p[((I + n) % n) * n + ((J + n) % n)], px = k[0] + (I < 0 ? -S : I >= n ? S : 0), py = k[1] + (J < 0 ? -S : J >= n ? S : 0), d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, (b - a) / q * 2.2); };
}
let MATS = null;
function materials() {
  if (MATS) return MATS;
  const S = 256, fine = cells(S, 42), hide = cells(S, 20), cr = normalTex(S, (x, y) => fine(x, y), 1.1), le = normalTex(S, (x, y) => hide(x, y) * 1.6 + fine(x, y) * 0.3, 1.0), we = normalTex(S, (x, y) => { const a = Math.floor(x / 8) + Math.floor(y / 8), u = (x % 8) / 8 - 0.5, v = (y % 8) / 8 - 0.5; return (a % 2 ? 1 - 4 * u * u : 1 - 4 * v * v) * 1.4 + rnd() * 0.35; }, 1.2);
  const brush = normalTex(S, (() => { const r = Array.from({ length: S }, () => rnd()); return (x, y) => r[y] * 0.6 + rnd() * 0.05; })(), 0.5);
  const m = (o) => { const q = new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 0.3, ...o }); return q; };
  const ns = (v) => new THREE.Vector2(v, v);
  MATS = {
    plastic: m({ roughness: 0.72, normalMap: cr, normalScale: ns(0.35) }), panel: m({ roughness: 0.62, metalness: 0.05, normalMap: cr, normalScale: ns(0.22) }), soft: m({ roughness: 0.93, normalMap: le, normalScale: ns(0.8) }),
    leather: m({ roughness: 0.52, normalMap: le, normalScale: ns(0.7) }), fabric: m({ roughness: 0.97, normalMap: we, normalScale: ns(0.9) }), gloss: m({ roughness: 0.24, envMapIntensity: 0.6 }), satin: m({ roughness: 0.42 }),
    metal: m({ roughness: 0.34, metalness: 0.85, envMapIntensity: 1.1 }), brushed: m({ roughness: 0.42, metalness: 0.7, normalMap: brush, normalScale: ns(0.4), envMapIntensity: 0.9 }), rubber: m({ roughness: 0.88 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.05, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 1.3 }),
  };
  return MATS;
}

// ---------- Formen ----------
const cyl = (r0, r1, h, n = 20, open = false) => { const g = new THREE.CylinderGeometry(r1, r0, h, n, 1, open); g.rotateX(Math.PI / 2); g.translate(0, 0, h / 2); return g; };   // steht auf z = 0, zeigt nach +z
export const G3 = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  rb: (w, h, d, r = 0.004, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)),
  cyl,
  ball: (r, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b),
  // Drehkoerper um z: Punkte [Radius, z]
  lathe: (pts, n = 28) => { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n); g.rotateX(Math.PI / 2); return g; },
  ring: (ri, ro, h, n = 36) => G3.lathe([[ri, 0], [ri, h * 0.75], [ri + (ro - ri) * 0.25, h], [ro - (ro - ri) * 0.25, h], [ro, h * 0.6], [ro, 0]], n),
  tube: (pts, r, seg = 40, rad = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.35), seg, r, rad, closed),
  // Platte mit runden Ecken und Fase, optional mit Loechern [[u, v, w, h, r] oder [u, v, d]]
  plate: (w, h, d, r = 0.006, holes = [], bevel = 0.0012) => {
    const rr = (s, x, y, W, H, R) => { s.moveTo(x - W / 2 + R, y - H / 2); s.lineTo(x + W / 2 - R, y - H / 2); s.quadraticCurveTo(x + W / 2, y - H / 2, x + W / 2, y - H / 2 + R); s.lineTo(x + W / 2, y + H / 2 - R); s.quadraticCurveTo(x + W / 2, y + H / 2, x + W / 2 - R, y + H / 2); s.lineTo(x - W / 2 + R, y + H / 2); s.quadraticCurveTo(x - W / 2, y + H / 2, x - W / 2, y + H / 2 - R); s.lineTo(x - W / 2, y - H / 2 + R); s.quadraticCurveTo(x - W / 2, y - H / 2, x - W / 2 + R, y - H / 2); };
    const s = new THREE.Shape(); rr(s, 0, 0, w - 2 * bevel, h - 2 * bevel, r);
    for (const q of holes) { const p = new THREE.Path(); if (q.length === 3) p.absarc(q[0], q[1], q[2] / 2 + bevel, 0, TAU, true); else rr(p, q[0], q[1], q[2] + 2 * bevel, q[3] + 2 * bevel, q[4] || 0.003); s.holes.push(p); }
    return new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, d - bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  },
  // Umriss (Punkte [x, y]) auf Tiefe d ausgezogen
  poly: (pts, d, bevel = 0.002, seg = 2) => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 8 }); },
  // Flaeche ueber mehrere Schnitte: S[i][k] = [x, y, z]; glatt, beidseitig
  loft: (S, flip = false) => {
    const n = S.length, m = S[0].length, p = [], ix = []; for (const a of S) for (const q of a) p.push(...q);
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + 1, c = a + m, d = c + 1; if (flip) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  },
  // Polster: gerundeter Quader mit Woelbung und Naehten
  cushion: (w, h, d, bulge = 0.02, seams = 0) => {
    const g = new THREE.BoxGeometry(w, h, d, 18, 18, 6), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { let x = P.getX(i) / (w / 2), y = P.getY(i) / (h / 2), z = P.getZ(i) / (d / 2); const e = 7, l = Math.pow(Math.pow(Math.abs(x), e) + Math.pow(Math.abs(y), e) + Math.pow(Math.abs(z), 4), 1 / 5.5); const k = l > 1 ? 1 / l : 1; x *= k; y *= k; z *= k; const f = (1 - x * x) * (1 - y * y); let b = bulge * f; if (seams) { const s = Math.abs(((x * 0.5 + 0.5) * (seams + 1)) % 1 - 0.5); b -= 0.006 * Math.pow(s * 2, 14) * (Math.abs(x) < 0.9 ? 1 : 0); } P.setXYZ(i, x * w / 2, y * h / 2, z * d / 2 + Math.sign(z) * b); }
    g.computeVertexNormals(); return g;
  },
};

// ---------- Schriftbogen: alle Beschriftungen in einer Textur ----------
class TextAtlas {
  constructor(S = 2048) { this.S = S; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = S; this.g = this.cv.getContext('2d'); this.g.fillStyle = '#fff'; this.g.fillRect(2, 2, 12, 12); this.x = 20; this.y = 2; this.map = new Map(); this.PX = 34; this.H = 44; this.solid = [6 / S, 1 - 6 / S, 10 / S, 1 - 10 / S]; }
  get(t, bold = true) {
    const key = (bold ? 'b' : 'n') + t; let e = this.map.get(key); if (e) return e; const g = this.g; g.font = `${bold ? '600 ' : ''}${this.PX}px "Helvetica Neue", Arial, sans-serif`; const w = Math.ceil(g.measureText(t).width) + 8;
    if (this.x + w > this.S) { this.x = 2; this.y += this.H + 2; } g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(t, this.x + 4, this.y + this.H / 2 + 1);
    e = { uv: [this.x / this.S, 1 - this.y / this.S, (this.x + w) / this.S, 1 - (this.y + this.H) / this.S], a: w / this.H }; this.x += w + 2; this.map.set(key, e); return e;
  }
  texture() { const t = new THREE.CanvasTexture(this.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
}

const _c = new THREE.Color();
export class Kit {
  constructor() { this.M = materials(); this.group = new THREE.Group(); this.st = [new THREE.Matrix4()]; this.buf = {}; this.atlas = new TextAtlas(); this.txt = { p: [], n: [], u: [], c: [] }; this.lamps = { p: [], u: [], on: [], v: [] }; this.pools = {}; this.hits = []; this.shade = null; this.own = []; }
  push(o) { const m = this.mat(o); this.st.push(this.top.clone().multiply(m)); } pop() { this.st.pop(); } get top() { return this.st[this.st.length - 1]; }
  mat({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) { return new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)); }
  static bake(B, geom, M, color, uvk, shade) {
    const g = geom.index ? geom.toNonIndexed() : geom, P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(M); _c.set(color); const flip = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      const j = flip ? i - (i % 3) + (2 - (i % 3)) : i; v.fromBufferAttribute(P, j); n.fromBufferAttribute(N, j); const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      if (az >= ax && az >= ay) B.u.push(v.x * uvk, v.y * uvk); else if (ax >= ay) B.u.push(v.z * uvk, v.y * uvk); else B.u.push(v.x * uvk, v.z * uvk);
      v.applyMatrix4(M); n.applyMatrix3(nm).normalize(); B.p.push(v.x, v.y, v.z); B.n.push(n.x, n.y, n.z); const s = shade ? shade(v, n) : 1; B.c.push(_c.r * s, _c.g * s, _c.b * s);
    }
  }
  static geo(B) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); if (B.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); return g; }
  // festes Teil
  add(mat, geom, o = {}) { const B = this.buf[mat] = this.buf[mat] || { p: [], n: [], u: [], c: [] }; Kit.bake(B, geom, this.top.clone().multiply(this.mat(o)), o.c || '#ffffff', o.uv || (mat === 'plastic' || mat === 'panel' ? 24 : 12), this.shade); return this; }
  // bewegliches Einzelteil: list = [[Material, Form, {p, r, c}], ...]
  mover(list, o = {}) {
    const root = new THREE.Group(); this.top.decompose(root.position, root.quaternion, root.scale); const g = new THREE.Group(); root.add(g); this.group.add(root); const by = {};
    for (const [mat, geom, q = {}] of list) Kit.bake(by[mat] = by[mat] || { p: [], n: [], u: [], c: [] }, geom, this.mat(q), q.c || '#ffffff', q.uv || 9, null);
    for (const k in by) { const m = new THREE.Mesh(Kit.geo(by[k]), this.M[k]); m.castShadow = o.shadow !== false; m.receiveShadow = true; g.add(m); this.own.push(m.geometry); } return g;
  }
  // Instanz aus einem Vorrat gleicher Teile
  inst(kind, make, color = '#ffffff') { let P = this.pools[kind]; if (!P) { const by = {}; for (const [mat, geom, q = {}] of make()) Kit.bake(by[mat] = by[mat] || { p: [], n: [], u: [], c: [] }, geom, this.mat(q), q.c || '#ffffff', 9, null); P = this.pools[kind] = { by, list: [] }; } const h = { base: this.top.clone(), i: P.list.length, P, col: color, set: (o) => { const m = h.base.clone().multiply(this.mat(o)); h.m = m; if (P.meshes) for (const q of P.meshes) { q.setMatrixAt(h.i, m); q.instanceMatrix.needsUpdate = true; } } }; h.set({}); P.list.push(h); return h; }
  // Beschriftung: Hoehe in Metern
  text(t, u, v, h, { c = '#e8e8e2', al = 'center', z = 0.0006, bold = true, rot = 0, raw = false } = {}) { if (t === '' || t == null) return; if (LANG !== 'de' && !raw || String(t).includes('§')) { const q = tr(String(t)); h *= fit(String(t), q); t = q; } const e = this.atlas.get(String(t), bold), H = h * 44 / 25, W = H * e.a, x0 = al === 'left' ? 0 : al === 'right' ? -W : -W / 2; this.quad(x0, -H / 2, W, H, e.uv, c, u, v, z, rot); }
  rect(u, v, w, h, c, z = 0.0005) { this.quad(-w / 2, -h / 2, w, h, this.atlas.solid, c, u, v, z, 0); }
  line(u0, v0, u1, v1, w, c = '#cfd2cf', z = 0.0005) { const L = Math.hypot(u1 - u0, v1 - v0); this.quad(0, -w / 2, L, w, this.atlas.solid, c, u0, v0, z, Math.atan2(v1 - v0, u1 - u0)); }
  frame(u, v, w, h, t = 0.0006, c = '#aeb3b0') { const a = w / 2, b = h / 2; this.line(u - a, v - b, u + a, v - b, t, c); this.line(u - a, v + b, u + a, v + b, t, c); this.line(u - a, v - b, u - a, v + b, t, c); this.line(u + a, v - b, u + a, v + b, t, c); }
  quad(x, y, w, h, uv, c, u, v, z, rot, T = this.txt) {
    const M = this.top, cs = Math.cos(rot), sn = Math.sin(rot), q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => new THREE.Vector3(u + a * cs - b * sn, v + a * sn + b * cs, z).applyMatrix4(M)), t = [[uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]]], nn = new THREE.Vector3(0, 0, 1).transformDirection(M); _c.set(c);
    for (const i of [0, 1, 2, 0, 2, 3]) { T.p.push(q[i].x, q[i].y, q[i].z); T.u.push(...t[i]); if (T.n) { T.n.push(nn.x, nn.y, nn.z); T.c.push(_c.r, _c.g, _c.b); } }
  }
  // Leuchtfeld (Text oder volle Flaeche), Helligkeit spaeter ueber set(0..1)
  lamp(t, u, v, h, color, { w = 0, z = 0.001 } = {}) {
    if (t) { const q = tr(t); h *= fit(t, q); t = q; }
    const L = this.lamps, i = L.v.length; _c.set(color); const on = [_c.r, _c.g, _c.b]; if (t) { const e = this.atlas.get(t), H = h * 44 / 25, W = H * e.a; this.quad(-W / 2, -H / 2, W, H, e.uv, '#fff', u, v, z, 0, { p: L.p, u: L.u }); } else this.quad(-w / 2, -h / 2, w, h, this.atlas.solid, '#fff', u, v, z, 0, { p: L.p, u: L.u });
    L.on.push(on); L.v.push(0); return { set: (k) => { if (L.v[i] === k) return; L.v[i] = k; L.dirty = true; } };
  }
  hit(u, v, w, h, ctl, d = 0.03, z = 0.012) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), HIT); m.applyMatrix4(this.top.clone().multiply(new THREE.Matrix4().makeTranslation(u, v, z))); m.userData.ctl = ctl; this.group.add(m); this.hits.push(m); return m; }
  finish() {
    for (const k in this.buf) { const m = new THREE.Mesh(Kit.geo(this.buf[k]), this.M[k]); m.castShadow = k !== 'glass'; m.receiveShadow = k !== 'glass'; m.frustumCulled = false; if (k === 'glass') m.renderOrder = 20; this.group.add(m); this.own.push(m.geometry); }
    for (const k in this.pools) { const P = this.pools[k]; P.meshes = []; for (const mk in P.by) { const q = new THREE.InstancedMesh(Kit.geo(P.by[mk]), this.M[mk], P.list.length); P.list.forEach((h, i) => { q.setMatrixAt(i, h.m); q.setColorAt(i, _c.set(h.col)); }); q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; this.group.add(q); P.meshes.push(q); this.own.push(q.geometry); } }
    const tex = this.atlas.texture(); this.own.push(tex);
    this.glow = { value: 0 }; const tm = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, roughness: 0.6, envMapIntensity: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    tm.onBeforeCompile = (s) => { s.uniforms.uGlow = this.glow; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uGlow;'); };
    const t = new THREE.Mesh(Kit.geo(this.txt), tm); t.frustumCulled = false; t.receiveShadow = true; t.renderOrder = 5; this.group.add(t); this.own.push(t.geometry, tm);
    const L = this.lamps, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); L.col = new THREE.Float32BufferAttribute(new Float32Array(L.p.length), 3); g.setAttribute('color', L.col);
    const lm = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); const l = new THREE.Mesh(g, lm); l.frustumCulled = false; l.renderOrder = 6; if (L.v.length) this.group.add(l); this.own.push(g, lm); L.dirty = true;
    return this.group;
  }
  tick() { const L = this.lamps; if (!L.dirty) return; L.dirty = false; const a = L.col.array; for (let i = 0; i < L.v.length; i++) for (let k = 0; k < 6; k++) { a[(i * 6 + k) * 3] = L.on[i][0] * L.v[i]; a[(i * 6 + k) * 3 + 1] = L.on[i][1] * L.v[i]; a[(i * 6 + k) * 3 + 2] = L.on[i][2] * L.v[i]; } L.col.needsUpdate = true; }
  dispose() { for (const o of this.own) o.dispose(); for (const h of this.hits) h.geometry.dispose(); }
}
const HIT = new THREE.MeshBasicMaterial({ visible: false });
