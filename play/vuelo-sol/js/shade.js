// Schatten: Berge werfen Schatten auf das Gelaende (einmal je Tageszeit aus dem Hoehenraster), Haeuser und Baeume in der Naehe ueber eine Schattenkarte.
import { clamp } from './geo.js';

// Rot und Gruen: Neigung, Blau: Bergschatten, Alpha: Land = Himmelslicht in Taelern (128 bis 255), Meer = Naehe zur Kueste (0 bis 127)
export function reliefData(isl) {      // legt nebenbei isl.shore an: weicher Abstand zur Kuestenlinie, 0,8 = Ufer
  const w = isl.hw, h = isl.hh, H = isl.H, d = new Uint8Array(w * h * 4), k = 1 / (2 * isl.hres);
  // grob gemittelte Hoehen fuer Taeler und Grate
  const blur = (src, R) => { const a = new Float32Array(w * h), o = new Float32Array(w * h); for (let r = 0; r < h; r++) { let s = 0; const b = r * w; for (let c = -R; c <= R; c++) s += src[b + clamp(c, 0, w - 1)]; for (let c = 0; c < w; c++) { a[b + c] = s / (2 * R + 1); s += src[b + Math.min(w - 1, c + R + 1)] - src[b + Math.max(0, c - R)]; } } for (let c = 0; c < w; c++) { let s = 0; for (let r = -R; r <= R; r++) s += a[clamp(r, 0, h - 1) * w + c]; for (let r = 0; r < h; r++) { o[r * w + c] = s / (2 * R + 1); s += a[Math.min(h - 1, r + R + 1) * w + c] - a[Math.max(0, r - R) * w + c]; } } return o; };
  const land = H.map((v) => Math.max(v, 0)), b1 = blur(blur(land, 2), 2), b2 = blur(blur(land, 7), 7);
  // Abstand zur Kueste in Rasterfeldern
  const D = new Float32Array(w * h); for (let i = 0; i < w * h; i++) D[i] = H[i] > 0.4 ? 0 : 1e6;
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const i = r * w + c; let v = D[i]; if (c) v = Math.min(v, D[i - 1] + 1); if (r) { v = Math.min(v, D[i - w] + 1); if (c) v = Math.min(v, D[i - w - 1] + 1.414); if (c < w - 1) v = Math.min(v, D[i - w + 1] + 1.414); } D[i] = v; }
  for (let r = h - 1; r >= 0; r--) for (let c = w - 1; c >= 0; c--) { const i = r * w + c; let v = D[i]; if (c < w - 1) v = Math.min(v, D[i + 1] + 1); if (r < h - 1) { v = Math.min(v, D[i + w] + 1); if (c < w - 1) v = Math.min(v, D[i + w + 1] + 1.414); if (c) v = Math.min(v, D[i + w - 1] + 1.414); } D[i] = v; }
  { const E = new Float32Array(w * h); for (let i = 0; i < w * h; i++) E[i] = H[i] > 0.4 ? 1e6 : 0;      // dasselbe von der Landseite, nur wenige Felder weit
    for (let k = 0; k < 2; k++) { for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const i = r * w + c; if (c) E[i] = Math.min(E[i], E[i - 1] + 1); if (r) E[i] = Math.min(E[i], E[i - w] + 1); } for (let r = h - 1; r >= 0; r--) for (let c = w - 1; c >= 0; c--) { const i = r * w + c; if (c < w - 1) E[i] = Math.min(E[i], E[i + 1] + 1); if (r < h - 1) E[i] = Math.min(E[i], E[i + w] + 1); } }
    const v = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const x = H[i] > 0.4 ? (E[i] - 0.5) * isl.hres : -(D[i] - 0.5) * isl.hres; v[i] = clamp(0.8 + (x < 0 ? x * 0.8 / 780 : x * 0.2 / 200), 0, 1); }
    const q = blur(blur(v, 1), 1); isl.shore = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) isl.shore[i] = q[i] * 255; }
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c, hx = (H[r * w + Math.min(w - 1, c + 1)] - H[r * w + Math.max(0, c - 1)]) * k, hz = (H[Math.min(h - 1, r + 1) * w + c] - H[Math.max(0, r - 1) * w + c]) * k, l = 1 / Math.hypot(hx, 1, hz);
    d[i * 4] = (-hx * l * 0.5 + 0.5) * 255; d[i * 4 + 1] = (-hz * l * 0.5 + 0.5) * 255; d[i * 4 + 2] = 255;
    if (H[i] > 0.4) { const ao = clamp(0.80 + (H[i] - b1[i]) * 0.0065 + (H[i] - b2[i]) * 0.0016, 0.30, 1); d[i * 4 + 3] = 128 + ao * 127; } else d[i * 4 + 3] = 127 * clamp(1 - (D[i] - 0.5) * isl.hres / 780, 0, 1);
  }
  return d;
}

// Schattenhoehe in Sonnenrichtung ueber das Raster schieben: jede Zelle braucht nur ihren Vorgaenger
export function sunShadows(isl, d, sun) {
  const w = isl.hw, h = isl.hh, H = isl.H, hl = Math.hypot(sun.x, sun.z) || 1e-4, tan = Math.max(sun.y, 0.002) / hl, ux = sun.x / hl, uz = sun.z / hl, S = new Float32Array(w * h).fill(-1e4);
  const alongX = Math.abs(ux) >= Math.abs(uz), slope = alongX ? uz / Math.abs(ux) : ux / Math.abs(uz), drop = isl.hres * Math.hypot(1, slope) * tan, A = alongX ? w : h, B = alongX ? h : w, dir = (alongX ? ux : uz) > 0 ? 1 : -1, soft = 7 + isl.hres * tan * 0.35;
  const at = (a, b) => (alongX ? b * w + a : a * w + b);
  for (let n = 0; n < A; n++) {
    const a = dir > 0 ? A - 1 - n : n, pa = a + dir; for (let b = 0; b < B; b++) {
      const i = at(a, b); if (n) { const q = b + slope, q0 = Math.floor(q), f = q - q0; if (q0 >= 0 && q0 + 1 < B) { const i0 = at(pa, q0), i1 = at(pa, q0 + 1), v0 = Math.max(S[i0], H[i0]), v1 = Math.max(S[i1], H[i1]); S[i] = v0 + (v1 - v0) * f - drop; } }
      d[i * 4 + 2] = 255 * clamp(0.5 + (H[i] - S[i]) / soft + 0.35, 0, 1);
    }
  }
}

// Schattenkarte der Sonne in eigenen Shadern lesen
export const SHMAP_GLSL = /* glsl */`
uniform sampler2D tShMap; uniform mat4 uShMat; uniform float uShOn;
float shU(vec4 v) { return dot(v, vec4(255.0 / 256.0 / (256.0 * 256.0 * 256.0), 255.0 / 256.0 / (256.0 * 256.0), 255.0 / 256.0 / 256.0, 255.0 / 256.0)); }
float shTap(vec2 uv, float z) { return step(z, shU(texture2D(tShMap, uv))); }
float sunMap(vec3 p) {
  if (uShOn < 0.5) return 1.0; vec4 c = uShMat * vec4(p, 1.0); c.xyz /= c.w; vec2 e = min(c.xy, 1.0 - c.xy); float m = min(e.x, e.y); if (m <= 0.0 || c.z > 1.0) return 1.0;
  float px = 1.0 / 2048.0, z = c.z - 0.0004, s = 0.0; vec2 f = fract(c.xy * 2048.0 - 0.5), b = (floor(c.xy * 2048.0 - 0.5) + 0.5) * px;
  float a00 = shTap(b, z), a10 = shTap(b + vec2(px, 0.0), z), a01 = shTap(b + vec2(0.0, px), z), a11 = shTap(b + vec2(px), z); s = mix(mix(a00, a10, f.x), mix(a01, a11, f.x), f.y);
  return mix(1.0, s, smoothstep(0.0, 0.06, m));
}`;
