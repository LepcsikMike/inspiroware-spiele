// Himmelsfarbe nach Luftstreuung (Rayleigh, Mie, Ozon), einmal je Tageszeit und Wetter in eine kleine Tabelle gerechnet.
// Tabelle: waagerecht der Winkel zur Sonne (0 bis 180 Grad), senkrecht die Hoehe ueber dem Horizont (Wurzel, damit der Horizont fein ist).
import * as THREE from '../vendor/three.module.min.js';
import { smoothstep } from './geo.js';

const RE = 6371e3, RA = 6451e3, W = 48, H = 48;
const BR = [5.8e-6, 13.5e-6, 33.1e-6], BO = [0.65e-6, 1.88e-6, 0.085e-6];

export const SKY_GLSL = /* glsl */`
uniform sampler2D tSky; uniform vec3 uSunDir;
vec3 skyLut(vec3 d) {
  vec2 a = normalize(d.xz + 1e-5), s = normalize(uSunDir.xz + 1e-5); float az = acos(clamp(dot(a, s), -1.0, 1.0)) / 3.14159265;
  float v = sqrt(clamp(asin(clamp(d.y, 0.0, 1.0)) / 1.5707963, 0.0, 1.0));
  return texture2D(tSky, vec2(az * ${((W - 1) / W).toFixed(5)} + ${(0.5 / W).toFixed(5)}, v * ${((H - 1) / H).toFixed(5)} + ${(0.5 / H).toFixed(5)})).rgb;
}`;

const hitTop = (r, mu) => -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + RA * RA));
function depthTo(r, mu, bm, out) {            // optische Dicke bis zum Rand der Lufthuelle
  const L = hitTop(r, mu), n = 10, dt = L / n; let dr = 0, dm = 0, dz = 0;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) * dt, h = Math.sqrt(r * r + t * t + 2 * r * mu * t) - RE; dr += Math.exp(-h / 8000) * dt; dm += Math.exp(-h / 1200) * dt; dz += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * dt; }
  const horizon = mu < 0 && r * Math.sqrt(1 - mu * mu) < RE ? 1 : 0;
  for (let c = 0; c < 3; c++) out[c] = horizon ? 0 : Math.exp(-(BR[c] * dr + bm * 1.1 * dm + BO[c] * dz));
}

export function makeSky() {
  const data = new Float32Array(W * H * 4), tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  const half = new Uint16Array(W * H * 4), th = new THREE.DataTexture(half, W, H, THREE.RGBAFormat, THREE.HalfFloatType); th.magFilter = th.minFilter = THREE.LinearFilter; tex.dispose();
  const T = [0, 0, 0];
  return {
    tex: th, horizon: new THREE.Color(),
    // haze 0 (klar) bis 1 (Calima)
    compute(elev, haze) {
      const e = Math.max(elev, -9) * Math.PI / 180, sy = Math.sin(e), sx = Math.cos(e), bm = 3.2e-6 * (1 + haze * 16), g = 0.78 - haze * 0.12, r0 = RE + 400;
      const day = smoothstep(-8, 4, elev);
      let sum = 0;
      for (let j = 0; j < H; j++) {
        const v = j / (H - 1), el = v * v * Math.PI / 2 + 0.0035, dy = Math.sin(el), dh = Math.cos(el), L = hitTop(r0, dy), N = 22;
        for (let i = 0; i < W; i++) {
          const az = i / (W - 1) * Math.PI, dx = dh * Math.cos(az), cs = dx * sx + dy * sy;
          const pr = 0.0597 * (1 + cs * cs), pm = 0.1194 * (1 - g * g) * (1 + cs * cs) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * cs, 1.5));
          let R = 0, G = 0, B = 0, t = 0; const od = [0, 0, 0];
          for (let k = 0; k < N; k++) {
            const a = k / N, b = (k + 1) / N, t0 = L * a * a, t1 = L * b * b, dt = t1 - t0; t = (t0 + t1) / 2;
            const px = dx * t, pz = dh * Math.sin(az) * t, py = r0 + dy * t, r = Math.sqrt(px * px + py * py + pz * pz), h = r - RE, er = Math.exp(-h / 8000), em = Math.exp(-h / 1200) * bm, oz = Math.max(0, 1 - Math.abs(h - 25000) / 15000);
            depthTo(r, (px * sx + py * sy) / r, bm, T);
            const ms = 0.028 * (0.35 + 0.65 * smoothstep(-6, 12, elev));
            for (let c = 0; c < 3; c++) {
              const ext = BR[c] * er + em * 1.1 + BO[c] * oz; od[c] += ext * dt * 0.5; const tr = Math.exp(-od[c]); od[c] += ext * dt * 0.5;
              const s = (T[c] * (BR[c] * er * pr + em * pm) + ms * (BR[c] * er + em) * day * (0.35 + 0.65 * Math.max(T[c], 0.25))) * tr * dt * 20;
              if (c === 0) R += s; else if (c === 1) G += s; else B += s;
            }
          }
          const o = (j * W + i) * 4; data[o] = R; data[o + 1] = G; data[o + 2] = B; data[o + 3] = 1; sum += (0.3 * R + 0.59 * G + 0.11 * B) * dh;
        }
      }
      // Belichtung: das Auge gewoehnt sich, aber nicht ganz
      const avg = sum / (W * H), k = 0.30 / Math.pow(Math.max(avg, 1e-4), 0.62) * Math.pow(0.42, -0.38) * 0.8 * smoothstep(-9, 0, elev), night = 1 - day; this.k = k;
      let hr = 0, hg = 0, hb = 0;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const o = (j * W + i) * 4, q = 1 - j / (H - 1), f = [0.0040 + 0.0150 * q ** 4, 0.0070 + 0.0165 * q ** 4, 0.0200 + 0.0230 * q ** 4];
        { // am Horizont mischt sich das Licht vieler Streuungen: tagsueber weisslich blau, bei tiefer Sonne rosa
          const az = i / (W - 1), l = 0.3 * data[o] + 0.59 * data[o + 1] + 0.11 * data[o + 2], hi = smoothstep(4, 26, elev), w = q ** 3 * (0.60 - 0.36 * (1 - hi) * (1 - az)) + 0.03, tr = (a, b) => a + (b - a) * hi, tg = [tr(1.12, 0.86), tr(0.93, 1.01), tr(0.98, 1.24)]; for (let c = 0; c < 3; c++) data[o + c] += (l * tg[c] - data[o + c]) * w; }
        for (let c = 0; c < 3; c++) { data[o + c] = Math.min(20, data[o + c] * k) + f[c] * night; half[o + c] = THREE.DataUtils.toHalfFloat(data[o + c]); } half[o + 3] = 15360;
        if (j < 3) { hr += data[o]; hg += data[o + 1]; hb += data[o + 2]; }
      }
      this.horizon.setRGB(hr / W / 3, hg / W / 3, hb / W / 3); th.needsUpdate = true;
    },
  };
}
