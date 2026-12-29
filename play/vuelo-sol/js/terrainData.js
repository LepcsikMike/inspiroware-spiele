// Hoehendaten der Inseln, Flugplaetze mit ihren Bahnen und die Funktion groundAt(x, z),
// die fuer jeden Punkt der Welt die Gelaendehoehe liefert (mit eingeebneten Flugplaetzen).
// Szene: x = Ost, z = Sued (also z = -Nord).
import { WORLD } from './data/world.js';
import { LAYOUTS } from './data/layouts.js';
import { DEG, clamp, smoothstep, wrap360 } from './geo.js';

export const islands = WORLD.islands.map((i) => ({ ...i, x0: i.e0, x1: i.e1, z0: -i.n1, z1: -i.n0, H: null, loaded: false }));
export const SEA_FLOOR = -40;

export async function loadIslandHeights(isl) {
  if (isl.H) return isl;
  const mod = await import(`../data/h_${isl.id}.js`);
  const bin = atob(mod.default), packed = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) packed[i] = bin.charCodeAt(i);
  const buf = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
  const raw = new Uint8Array(buf), n = isl.hw * isl.hh, w = isl.hw;
  const q = new Int32Array(n), H = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let r = raw[i] | (raw[n + i] << 8); if (r > 32767) r -= 65536;
    const c = i % w, row = (i / w) | 0;
    const left = c > 0 ? q[i - 1] : 0, up = row > 0 ? q[i - w] : 0, ul = c > 0 && row > 0 ? q[i - w - 1] : 0;
    q[i] = r + left + up - ul; H[i] = q[i] * 0.5;
  }
  isl.H = H; isl.loaded = true;
  return isl;
}

let lastIsl = null;
function islandAt(x, z) {
  if (lastIsl && x >= lastIsl.x0 && x < lastIsl.x1 && z >= lastIsl.z0 && z < lastIsl.z1) return lastIsl;
  for (const i of islands) if (x >= i.x0 && x < i.x1 && z >= i.z0 && z < i.z1) return (lastIsl = i);
  return null;
}
const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

// Rohes Gelaende, weich interpoliert
export function demAt(x, z) {
  const isl = islandAt(x, z);
  if (!isl || !isl.H) return SEA_FLOOR;
  const H = isl.H, w = isl.hw, h = isl.hh;
  const fx = (x - isl.x0) / isl.hres - 0.5, fz = (z - isl.z0) / isl.hres - 0.5;
  const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
  const c0 = clamp(ix - 1, 0, w - 1), c1 = clamp(ix, 0, w - 1), c2 = clamp(ix + 1, 0, w - 1), c3 = clamp(ix + 2, 0, w - 1);
  let rows = [0, 0, 0, 0];
  for (let k = 0; k < 4; k++) { const r = clamp(iz - 1 + k, 0, h - 1) * w; rows[k] = cr(H[r + c0], H[r + c1], H[r + c2], H[r + c3], tx); }
  return cr(rows[0], rows[1], rows[2], rows[3], tz);
}

// ---------- Flugplaetze ----------
export const airports = WORLD.airports.map((a) => {
  const L = LAYOUTS[a.id], p = a.runways[0];
  const ox = p.lex, oz = -p.ley, dx = p.hex - p.lex, dz = -(p.hey - p.ley), len = Math.hypot(dx, dz);
  const ux = dx / len, uz = dz / len, vx = -uz, vz = ux;
  const apt = { ...a, layout: L, ox, oz, ux, uz, vx, vz, len, x: a.e, z: -a.n, ends: [] };
  apt.toST = (x, z) => ({ s: (x - ox) * ux + (z - oz) * uz, t: (x - ox) * vx + (z - oz) * vz });
  apt.toXZ = (s, t) => ({ x: ox + ux * s + vx * t, z: oz + uz * s + vz * t });
  apt.padH = (s) => a.elev0 + a.slope * s;
  apt.heading = wrap360(Math.atan2(ux, -uz) / DEG);       // Richtung der ersten Bahn, rechtweisend
  apt.runways = a.runways.map((r) => {
    const A = apt.toST(r.lex, -r.ley), B = apt.toST(r.hex, -r.hey);
    const rl = Math.hypot(B.s - A.s, B.t - A.t), course = wrap360(Math.atan2(r.hex - r.lex, r.hey - r.ley) / DEG);
    const rw = { ...r, len: rl, A, B, course };
    const mk = (id, P, Q, crs, disp, opp) => {
      const k = disp / rl, s = P.s + (Q.s - P.s) * k, t = P.t + (Q.t - P.t) * k, w = apt.toXZ(s, t);
      return { id, apt, rw, x: w.x, z: w.z, s, t, course: crs, elev: apt.padH(s), len: rl - disp, name: `${apt.name} ${id}`, ils: L.ils.includes(id), oppId: opp };
    };
    rw.ends = [mk(r.le, A, B, course, r.dle, r.he), mk(r.he, B, A, wrap360(course + 180), r.dhe, r.le)];
    apt.ends.push(...rw.ends);
    return rw;
  });
  let rad = 0; for (const pd of L.pads) for (const s of [pd[0], pd[1]]) for (const t of [pd[2], pd[3]]) { const w = apt.toXZ(s, t); rad = Math.max(rad, Math.hypot(w.x - apt.x, w.z - apt.z)); }
  apt.radius = rad + 200;
  return apt;
});
export const airportById = Object.fromEntries(airports.map((a) => [a.id, a]));
export const navaids = WORLD.navaids.map((n) => ({ ...n, x: n.e, z: -n.n }));
export function runwayEnd(aptId, endId) { return airportById[aptId].ends.find((e) => e.id === endId); }
export function nearestAirport(x, z) { let best = null, bd = 1e12; for (const a of airports) { const d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; best = a; } } return { apt: best, dist: bd }; }

const BLEND = 150;
function padWeight(apt, s, t) {
  let w = 0;
  for (const p of apt.layout.pads) {
    const ds = Math.max(p[0] - s, s - p[1], 0), dt = Math.max(p[2] - t, t - p[3], 0);
    const d = Math.hypot(ds, dt);
    if (d < BLEND) w = Math.max(w, 1 - smoothstep(0, BLEND, d));
  }
  return w;
}

let lastApt = null;
export function groundAt(x, z) {
  let h = demAt(x, z);
  let apt = lastApt;
  if (!apt || Math.abs(x - apt.x) > apt.radius || Math.abs(z - apt.z) > apt.radius) {
    apt = null;
    for (const a of airports) if (Math.abs(x - a.x) < a.radius && Math.abs(z - a.z) < a.radius) { apt = a; break; }
    if (apt) lastApt = apt;
  }
  if (apt) {
    const s = (x - apt.ox) * apt.ux + (z - apt.oz) * apt.uz, t = (x - apt.ox) * apt.vx + (z - apt.oz) * apt.vz;
    let w = padWeight(apt, s, t);
    if (w > 0) {
      if (w < 1) w *= smoothstep(-3, 0.8, h);        // ausserhalb der Platzflaeche bleibt Meer Meer
      h += (apt.padH(s) - h) * w;
    }
  }
  return h;
}
// Liegt der Punkt auf einer befestigten Flaeche? Liefert 'runway', 'taxi', 'apron' oder null
export function surfaceAt(x, z) {
  const { apt, dist } = nearestAirport(x, z);
  if (!apt || dist > apt.radius) return null;
  const { s, t } = apt.toST(x, z);
  for (const r of apt.runways) {
    const dx = r.B.s - r.A.s, dy = r.B.t - r.A.t, k = ((s - r.A.s) * dx + (t - r.A.t) * dy) / (r.len * r.len);
    const d = Math.abs((s - r.A.s) * dy - (t - r.A.t) * dx) / r.len;
    if (k >= 0 && k <= 1 && d < r.width / 2) return { kind: 'runway', apt, rw: r };
  }
  for (const a of apt.layout.aprons) if (s >= a[0] && s <= a[1] && t >= a[2] && t <= a[3]) return { kind: 'apron', apt };
  for (const q of apt.layout.taxi) {
    const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx * dx + dy * dy, k = clamp(((s - q[0]) * dx + (t - q[1]) * dy) / l2, 0, 1);
    if (Math.hypot(s - (q[0] + dx * k), t - (q[1] + dy * k)) < q[4] / 2) return { kind: 'taxi', apt };
  }
  return null;
}
