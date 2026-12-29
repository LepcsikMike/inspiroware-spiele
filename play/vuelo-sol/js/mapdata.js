// Kleine Kartenbilder der Inseln fuer Navigationsanzeige und Uebersichtskarte, aus den Hoehendaten berechnet.
import { islands } from './terrainData.js';
import { clamp } from './geo.js';

export function buildMapTiles() {
  const tiles = [];
  for (const isl of islands) {
    if (!isl.H) continue;
    const k = 3, w = Math.floor(isl.hw / k), h = Math.floor(isl.hh / k), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), H = isl.H;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * k + 1) * isl.hw + x * k + 1, e = H[i], o = (y * w + x) * 4;
      if (e <= 0) { im.data[o + 3] = 0; continue; }
      const sh = clamp(0.85 + (H[i] - H[Math.min(H.length - 1, i + isl.hw + 1)]) / 90, 0.45, 1.25), t = clamp(e / 2400, 0, 1);
      const r = (96 + 80 * t) * sh, gg = (118 + 20 * t) * sh, b = (70 + 30 * t) * sh;
      im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = b; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    tiles.push({ canvas: c, x0: isl.x0, x1: isl.x0 + w * k * isl.hres, z0: isl.z0, z1: isl.z0 + h * k * isl.hres, isl });
  }
  return tiles;
}
