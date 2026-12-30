// Einheiten, Winkelhilfen und die Kartenprojektion der Spielwelt.
// Weltkoordinaten: e = Ost, n = Nord (Meter). In der 3D-Szene gilt x = e, y = Hoehe, z = -n.
import { tr } from './i18n.js';
import { WORLD } from './data/world.js';

export const DEG = Math.PI / 180;
export const KT = 0.514444;      // Knoten in m/s
export const FT = 0.3048;        // Fuss in m
export const NM = 1852;          // Seemeile in m
export const MAGVAR = WORLD.magVar;   // Missweisung in Grad (Ost positiv); magnetisch = rechtweisend - MAGVAR

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap360 = (d) => ((d % 360) + 360) % 360;
export const wrap180 = (d) => { d = wrap360(d); return d > 180 ? d - 360 : d; };
export const toMag = (trueDeg) => wrap360(trueDeg - MAGVAR);
export const toTrue = (magDeg) => wrap360(magDeg + MAGVAR);
export const approach = (v, target, rate, dt) => (v < target ? Math.min(target, v + rate * dt) : Math.max(target, v - rate * dt));

const P = WORLD.proj;
const E = Math.sqrt(P.e2);
const psi = (latDeg) => {
  const p = latDeg * DEG, s = Math.sin(p);
  return Math.log(Math.tan(Math.PI / 4 + p / 2) * Math.pow((1 - E * s) / (1 + E * s), E / 2));
};
const PSI0 = psi(P.lat0);

export function llToWorld(lat, lon) {
  return { e: P.k0 * P.a * (lon - P.lon0) * DEG, n: P.k0 * P.a * (psi(lat) - PSI0) };
}
export function worldToLl(e, n) {
  const lon = P.lon0 + e / (P.k0 * P.a) / DEG;
  const ps = n / (P.k0 * P.a) + PSI0;
  let lat = (2 * Math.atan(Math.exp(ps)) - Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const s = Math.sin(lat);
    lat = 2 * Math.atan(Math.exp(ps) * Math.pow((1 + E * s) / (1 - E * s), E / 2)) - Math.PI / 2;
  }
  return { lat: lat / DEG, lon };
}
export function fmtLatLon(lat, lon) {
  const f = (v, pos, neg) => { const a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60; return `${d}°${m.toFixed(1).padStart(4, '0')}'${v >= 0 ? pos : neg}`; };
  return `${f(lat, 'N', 'S')} ${f(lon, tr('O§himmel'), tr('W§himmel'))}`;
}
// Kurs (rechtweisend, Grad) und Entfernung (m) von a nach b in Weltkoordinaten
export function bearingDist(ae, an, be, bn) {
  const de = be - ae, dn = bn - an;
  return { brg: wrap360(Math.atan2(de, dn) / DEG), dist: Math.hypot(de, dn) };
}
