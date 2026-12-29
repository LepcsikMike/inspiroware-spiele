// Baut im Hintergrund aus gepackten Grundrissen (OpenStreetMap) die 3D-Haeuser einer Kachel.
import earcut from '../vendor/earcut.js';

const inflate = async (buf) => new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const hex = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
const WALL = ['f4f1ea', 'f1ede3', 'f6f4f0', 'efe9dc', 'f3efe6', 'f7f5f1', 'ead9b8', 'e6cfa0', 'e2c08c', 'dcae84', 'e0b8a0', 'd99f80', 'e9d6c4', 'c9d8de', 'd3dfcf', 'd9d2c4', 'b9b4aa', 'cfc3ae', 'edd9a4', 'f0e2c4'].map(hex);
const ROOF = ['b9b4ab', 'a9a49b', 'c9c4ba', '9d6a58', 'a87d6c', 'bdb6a9', 'd8d5cd', 'c2b9a8', '9aa092', 'b5a893', 'cbc7be', '8d6355', 'aeaaa2', 'd0cbc0'].map(hex), TILE = ['a9684e', '9d5f48', 'b1745a', '935540'].map(hex), METAL = ['aab2b8', '8fa3b0', 'c5c9cb', '7f95a5', '9aa79a', 'b5a18c'].map(hex);

function reader(u8) { let p = 0; const R = { get p() { return p; }, set p(v) { p = v; }, u8: () => u8[p++], vu: () => { let s = 0, m = 1, b; do { b = u8[p++]; s += (b & 127) * m; m *= 128; } while (b & 128); return s; }, vi: () => { const v = R.vu(); return v & 1 ? -(v + 1) / 2 : v / 2; } }; return R; }

class Buf {
  constructor() { this.n = 0; this.cap = 4096; this.pos = new Float32Array(this.cap * 3); this.h = new Float32Array(this.cap); this.uv = new Float32Array(this.cap * 2); this.nrm = new Int8Array(this.cap * 4); this.col = new Uint8Array(this.cap * 4); this.par = new Uint8Array(this.cap * 4); this.idx = []; }
  grow() { const c = this.cap * 2, g = (a, k, T) => { const b = new T(c * k); b.set(a); return b; }; this.pos = g(this.pos, 3, Float32Array); this.h = g(this.h, 1, Float32Array); this.uv = g(this.uv, 2, Float32Array); this.nrm = g(this.nrm, 4, Int8Array); this.col = g(this.col, 4, Uint8Array); this.par = g(this.par, 4, Uint8Array); this.cap = c; }
  v(x, y, z, h, nx, ny, nz, c, kind, u, v, seed, floors, extra) {
    if (this.n >= this.cap) this.grow(); const i = this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.h[i] = h; this.uv[i * 2] = u; this.uv[i * 2 + 1] = v;
    this.nrm[i * 4] = nx * 127; this.nrm[i * 4 + 1] = ny * 127; this.nrm[i * 4 + 2] = nz * 127; this.col[i * 4] = c[0]; this.col[i * 4 + 1] = c[1]; this.col[i * 4 + 2] = c[2]; this.col[i * 4 + 3] = 255;
    this.par[i * 4] = kind; this.par[i * 4 + 1] = seed; this.par[i * 4 + 2] = floors; this.par[i * 4 + 3] = extra; return i;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
}

// Arten der Flaeche fuer den Shader: 0 Putzwand mit Fenstern, 1 Wand mit Balkonen, 2 Hallenwand, 3 Gewaechshaus, 4 Flachdach, 5 Ziegeldach, 6 Blechdach, 7 glatte Wand, 8 Buero/Glas
function build(raw, tx, tz, S, far) {
  const H = reader(raw), nb = H.vu(), la = H.vu(), lc = H.vu(); H.vu(); H.vu(); H.vu();
  const A = reader(raw), C = reader(raw); A.p = H.p; C.p = H.p + la; const B = new Buf(), box = new Float32Array(nb * 8);
  for (let q = 0; q < nb; q++) {
    const c0 = A.u8(), c = c0 & 15, rs = c0 >> 4, h = A.u8() / 2, mh = A.u8() / 2, drop = A.u8() / 2, lo = A.vi() / 4, n = A.vu(), X = new Array(n), Z = new Array(n);
    let x = 0, z = 0; for (let k = 0; k < n; k++) { x += C.vi(); z += C.vi(); X[k] = x / 10; Z[k] = z / 10; }
    // Ausrichtung nach der laengsten Seite
    let bl = 0, ux = 1, uz = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n, dx = X[j] - X[k], dz = Z[j] - Z[k], l = Math.hypot(dx, dz); if (l > bl) { bl = l; ux = dx / l; uz = dz / l; } }
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, area = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = X[k] * ux + Z[k] * uz, b = -X[k] * uz + Z[k] * ux; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; area += X[k] * Z[j] - X[j] * Z[k]; } area = Math.abs(area) / 2;
    const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, cx = ca * ux - cb * uz, cz = ca * uz + cb * ux, hl = (a1 - a0) / 2, hw = (b1 - b0) / 2, base = lo + (drop < 5 ? drop : drop * 0.6), top = base + h - lo;
    box.set([cx, cz, ux, uz, hl, hw, lo + mh, lo + top], q * 8);
    const r1 = hash(Math.round(cx * 10), Math.round(cz * 10), 1), r2 = hash(Math.round(cx * 10), Math.round(cz * 10), 2), r3 = hash(Math.round(cx * 10), Math.round(cz * 10), 3), seed = Math.floor(r3 * 255);
    if (far && (area < 45 || (area < 110 && r1 < 0.35))) continue;
    let wall = WALL[Math.floor(r1 * r1 * 0.55 * WALL.length + r2 * 0.45 * WALL.length)], roof = ROOF[Math.floor(r2 * ROOF.length)], wk = 0, rk = 4;
    if (c === 1) wk = 1; else if (c === 2 || c === 7) { wk = 2; rk = 6; wall = r1 < 0.6 ? hex('d9d7d0') : METAL[Math.floor(r2 * METAL.length)]; roof = METAL[Math.floor(r3 * METAL.length)]; } else if (c === 3) { wk = 1; wall = r1 < 0.75 ? hex('f6f4ef') : wall; }
    else if (c === 4) { wk = 7; wall = hex('efeadf'); } else if (c === 5) { wk = 3; rk = 3; wall = roof = hex(r1 < 0.5 ? 'd2d1c6' : 'c3c4b6'); } else if (c === 6 || c === 8) { wk = 8; if (r1 < 0.6) wall = hex('dfdcd3'); }
    else if (c === 9) { wk = 7; wall = hex('a89c8a'); } else if (c === 10) { wk = 9; rk = 6; roof = METAL[Math.floor(r3 * METAL.length)]; } else if (c === 11) { wk = 7; wall = roof = hex('dfe1e0'); } else if (c === 12) wk = 7;
    if (area < 14) wk = 7;
    const floors = Math.max(1, Math.round(h / 3.05)), tileRoof = rs === 1; if (tileRoof && rk === 4) { rk = 5; roof = TILE[Math.floor(r3 * TILE.length)]; }
    let PX = X, PZ = Z, m = n;
    if (far && n > 4 && area > hl * hw * 4 * 0.55) { m = 4; const P = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => [a * ux - b * uz, a * uz + b * ux]); PX = P.map((p) => p[0]); PZ = P.map((p) => p[1]); }
    // Umlaufrichtung: aussen = (-dz, dx)
    let s2 = 0; for (let k = 0; k < m; k++) { const j = (k + 1) % m; s2 += PX[k] * PZ[j] - PX[j] * PZ[k]; } if (s2 > 0) { PX = PX.slice().reverse(); PZ = PZ.slice().reverse(); }
    const y0 = lo + mh, th = top - mh, vb = -(base - lo) / (h / floors), ridge = tileRoof && m === 4 ? Math.min(2.6, hw * (rk === 6 ? 0.22 : 0.5)) : 0;
    if (wk !== 9) for (let k = 0; k < m; k++) {
      const j = (k + 1) % m, dx = PX[j] - PX[k], dz = PZ[j] - PZ[k], l = Math.hypot(dx, dz); if (l < 0.15) continue; const nx = -dz / l, nz = dx / l;
      const cells = l < 2.2 ? 0 : Math.max(1, Math.round(l / (wk === 1 ? 3.6 : wk === 8 ? 2.6 : wk === 2 ? 5 : 3.3))), kd = cells ? wk : wk === 0 || wk === 1 || wk === 8 ? 7 : wk, u1 = kd === 3 || kd === 2 ? l / 5 : cells;
      const v0 = mh ? mh / (h / floors) : vb, a = B.v(PX[k], y0, PZ[k], 0, nx, 0, nz, wall, kd, 0, v0, seed, floors, k & 255), b = B.v(PX[j], y0, PZ[j], 0, nx, 0, nz, wall, kd, u1, v0, seed, floors, k & 255), c2 = B.v(PX[j], y0, PZ[j], th, nx, 0, nz, wall, kd, u1, floors, seed, floors, k & 255), d = B.v(PX[k], y0, PZ[k], th, nx, 0, nz, wall, kd, 0, floors, seed, floors, k & 255);
      B.tri(a, b, c2); B.tri(a, c2, d);
    }
    if (ridge > 0.3) {                                  // Satteldach entlang der langen Achse
      const o = 0.35, W = (a, b) => [a * ux - b * uz, a * uz + b * ux], E = [W(a0 - o, b0 - o), W(a1 + o, b0 - o), W(a1 + o, b1 + o), W(a0 - o, b1 + o)], R0 = W(a0 - o, cb), R1 = W(a1 + o, cb), L = hypot2(ridge, hw), ny = hw / L, nn = ridge / L;
      const f = (p, q, r, s, sg) => { const N = [uz * sg * nn, ny, -ux * sg * nn], len = (a1 - a0 + 2 * o), i = [B.v(p[0], y0, p[1], th - 0.1, ...N, roof, rk, 0, 0, seed, 1, 0), B.v(q[0], y0, q[1], th - 0.1, ...N, roof, rk, len, 0, seed, 1, 0), B.v(r[0], y0, r[1], th + ridge, ...N, roof, rk, len, L, seed, 1, 0), B.v(s[0], y0, s[1], th + ridge, ...N, roof, rk, 0, L, seed, 1, 0)]; if (sg > 0) { B.tri(i[0], i[2], i[1]); B.tri(i[0], i[3], i[2]); } else { B.tri(i[0], i[1], i[2]); B.tri(i[0], i[2], i[3]); } };
      f(E[0], E[1], R1, R0, 1); f(E[3], E[2], R1, R0, -1);
      for (const [p, q, a, sg] of [[W(a0, b0), W(a0, b1), W(a0, cb), -1], [W(a1, b0), W(a1, b1), W(a1, cb), 1]]) { const N = [ux * sg, 0, uz * sg], i = [p, q, a].map((w, t) => B.v(w[0], y0, w[1], t < 2 ? th : th + ridge, ...N, wall, 7, 0, 0, seed, 1, 0)); if (sg < 0) B.tri(i[0], i[1], i[2]); else B.tri(i[0], i[2], i[1]); }
    } else {
      const flat = new Array(m * 2), id0 = B.n; for (let k = 0; k < m; k++) { flat[k * 2] = PX[k]; flat[k * 2 + 1] = PZ[k]; B.v(PX[k], y0, PZ[k], th, 0, 1, 0, roof, rk, PX[k] * ux + PZ[k] * uz, -PX[k] * uz + PZ[k] * ux, seed, 1, 0); }
      const t = m === 4 ? [0, 1, 2, 0, 2, 3] : earcut(flat); for (let k = 0; k < t.length; k += 3) { const a = t[k], b = t[k + 1], d = t[k + 2], cr = (PX[b] - PX[a]) * (PZ[d] - PZ[a]) - (PZ[b] - PZ[a]) * (PX[d] - PX[a]); if (cr > 0) B.tri(id0 + a, id0 + d, id0 + b); else B.tri(id0 + a, id0 + b, id0 + d); }
      // Treppenhaus und Aufbauten auf dem Dach
      if (!far && rk === 4 && area > 70 && c !== 9 && r2 < 0.8) { const w = 1.6 + r1 * 0.8, d = 1.4 + r3 * 0.8, hh = 2.3, kx = X.reduce((a, b) => a + b) / n + (r1 - 0.5) * hl * 0.5 * ux, kz = Z.reduce((a, b) => a + b) / n + (r1 - 0.5) * hl * 0.5 * uz; cube(B, kx, kz, ux, uz, w, d, y0, th, hh, wall, roof, seed); if (area > 260) cube(B, kx + ux * hl * 0.35, kz + uz * hl * 0.35, ux, uz, 1.1, 0.8, y0, th, 1.2, hex('b8babb'), hex('9fa3a5'), seed); }
    }
  }
  const n = B.n, out = { pos: B.pos.slice(0, n * 3), h: B.h.slice(0, n), uv: B.uv.slice(0, n * 2), nrm: B.nrm.slice(0, n * 4), col: B.col.slice(0, n * 4), par: B.par.slice(0, n * 4), idx: n > 65535 ? new Uint32Array(B.idx) : new Uint16Array(B.idx), box };
  return out;
}
const hypot2 = (a, b) => Math.sqrt(a * a + b * b);
function cube(B, x, z, ux, uz, w, d, y0, th, hh, wall, roof, seed) {
  const P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + a * ux - b * uz, z + a * uz + b * ux]);
  for (let k = 0; k < 4; k++) { const p = P[(4 - k) % 4], q = P[(7 - k) % 4], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), N = [-dz / l, 0, dx / l], i = [B.v(p[0], y0, p[1], th, ...N, wall, 7, 0, 0, seed, 1, 0), B.v(q[0], y0, q[1], th, ...N, wall, 7, 1, 0, seed, 1, 0), B.v(q[0], y0, q[1], th + hh, ...N, wall, 7, 1, 1, seed, 1, 0), B.v(p[0], y0, p[1], th + hh, ...N, wall, 7, 0, 1, seed, 1, 0)]; B.tri(i[0], i[1], i[2]); B.tri(i[0], i[2], i[3]); }
  const i = P.map((p) => B.v(p[0], y0, p[1], th + hh, 0, 1, 0, roof, 4, 0, 0, seed, 1, 0)); B.tri(i[0], i[2], i[1]); B.tri(i[0], i[3], i[2]);
}
// Strassen und Baeume nur auspacken, die Hoehen setzt das Hauptprogramm
function extras(raw) {
  const H = reader(raw); H.vu(); const la = H.vu(), lc = H.vu(), nr = H.vu(), lr = H.vu(); H.vu(); const R = reader(raw); R.p = H.p + la + lc; const roads = [];
  for (let i = 0; i < nr; i++) { const w = R.u8() / 2, k = R.u8(), n = R.vu(), p = new Float32Array(n * 2); let x = 0, z = 0; for (let j = 0; j < n; j++) { x += R.vi(); z += R.vi(); p[j * 2] = x / 2; p[j * 2 + 1] = z / 2; } roads.push({ w, k, p }); }
  const T = reader(raw); T.p = H.p + la + lc + lr; const t = []; for (let k = 0; k < 3; k++) { const n = T.vu(); let v = 0; for (let i = 0; i < n; i++) { v += T.vu(); t.push(((v % 512) + 0.2 + 0.6 * hash(v, k, 4)) * 4, (Math.floor(v / 512) + 0.2 + 0.6 * hash(v, k, 5)) * 4, k); } }
  return { roads, trees: new Float32Array(t) };
}
onmessage = async (e) => {
  const { id, buf, tx, tz, S, mode } = e.data;
  try {
    const raw = await inflate(buf), out = mode === 'extra' ? extras(raw) : build(raw, tx, tz, S, mode === 'far');
    const tr = mode === 'extra' ? [out.trees.buffer, ...out.roads.map((r) => r.p.buffer)] : Object.values(out).map((a) => a.buffer);
    postMessage({ id, out }, tr);
  } catch (err) { postMessage({ id, err: String(err && err.stack || err) }); }
};
