// Flugplaetze in 3D: Bahnen mit Markierungen, Rollwege, Vorfelder, Gebaeude, Befeuerung, Gleitwinkelanzeige (PAPI), Windsack.
import * as THREE from '../vendor/three.module.min.js';
import { REPLACED } from './data/replaced.js';
import { airports } from './terrainData.js';
import { DEG, clamp, toMag } from './geo.js';

// Flaechen liegen genau auf dem Gelaende. Damit sie nicht flimmern, werden sie im Bild ein kleines
// Stueck zur Kamera gezogen (pull < 1), bleiben dabei aber an derselben Stelle auf dem Bildschirm.
function decal(mat, pull) {
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n mvPosition.xyz *= ${pull.toFixed(5)}; gl_Position = projectionMatrix * mvPosition;`); };
  mat.customProgramCacheKey = () => 'decal' + pull;
  return mat;
}
function noiseCanvas(S, base, amp, seed = 7) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
  let s = seed; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < S * S; i++) { const n = (rnd() - 0.5) * amp; im.data[i * 4] = base[0] + n; im.data[i * 4 + 1] = base[1] + n; im.data[i * 4 + 2] = base[2] + n; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return { c, g };
}
function tex(canvas, aniso, repeat) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Markierungen fuer ein Bahnende: unten im Bild liegt die Schwelle
function endCanvas(width, lenM, id, disp, big) {
  const W = 256, H = 2048, { c, g } = noiseCanvas(256, [58, 59, 62], 14, 3);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = x.createPattern(c, 'repeat'); x.fillRect(0, 0, W, H);
  const px = W / width, py = H / lenM, Y = (m) => H - m * py;
  x.fillStyle = '#e9e9e4';
  const rect = (cx, m0, wM, lM) => x.fillRect((width / 2 + cx - wM / 2) * px, Y(m0 + lM), wM * px, lM * py);
  rect(-width / 2 + 0.9, 0, 0.9, lenM); rect(width / 2 - 0.9, 0, 0.9, lenM);
  let m = disp;
  if (disp > 0) { x.strokeStyle = '#e9e9e4'; x.lineWidth = 0.9 * px; for (let a = 20; a < disp - 20; a += 60) { x.beginPath(); x.moveTo(W / 2, Y(a)); x.lineTo(W / 2, Y(a + 30)); x.moveTo(W / 2 - 5 * px, Y(a + 18)); x.lineTo(W / 2, Y(a + 30)); x.lineTo(W / 2 + 5 * px, Y(a + 18)); x.stroke(); } rect(0, disp - 2, width - 3, 1.8); }
  const n = width >= 44 ? 12 : width >= 29 ? 8 : 6, gap = (width - 6) / n, sl = big ? 30 : 18;
  for (let i = 0; i < n; i++) { const cx = -width / 2 + 3 + gap * (i + 0.5) + (i < n / 2 ? -0.6 : 0.6); rect(cx, m + 6, gap * 0.55, sl); }
  m += 6 + sl + 10;
  const num = id.replace(/[LRC]/, ''), let_ = id.replace(/[0-9]/g, ''), fh = big ? 12 : 8;
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const text = (str, m0) => { x.save(); x.translate(W / 2, Y(m0)); x.scale(1, (fh * py) / (fh * px * 1.0)); x.font = `bold ${fh * px * 1.25}px Arial, Helvetica, sans-serif`; x.fillText(str, 0, 0); x.restore(); };
  if (let_) { text(let_, m); m += fh + 6; }
  text(num, m); m += fh + 12;
  for (let a = m; a < lenM - 30; a += 50) rect(0, a, 0.9, 30);
  if (big) {
    const aim = lenM > 420 ? 400 : 300;
    for (const sgn of [-1, 1]) { rect(sgn * width * 0.2, disp + aim, width * 0.13, 50); for (const tz of [150, 300, 450]) if (Math.abs(tz - aim) > 60 && disp + tz + 25 < lenM) { rect(sgn * width * 0.17, disp + tz, 1.8, 22.5); rect(sgn * width * 0.22, disp + tz, 1.8, 22.5); } }
    // Gummiabrieb in der Aufsetzzone
    const gr = x.createLinearGradient(0, Y(disp + aim + 250), 0, Y(disp + 120)); gr.addColorStop(0, 'rgba(20,20,22,0)'); gr.addColorStop(0.5, 'rgba(20,20,22,0.42)'); gr.addColorStop(1, 'rgba(20,20,22,0)');
    x.fillStyle = gr; x.fillRect(W * 0.2, Y(disp + aim + 250), W * 0.6, (aim + 130) * py);
  }
  return cv;
}
function midCanvas(width) {
  const W = 256, H = 256, { c } = noiseCanvas(256, [58, 59, 62], 14, 5), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = x.createPattern(c, 'repeat'); x.fillRect(0, 0, W, H);
  const px = W / width; x.fillStyle = '#e9e9e4';
  x.fillRect(0.45 * px, 0, 0.9 * px, H); x.fillRect(W - 1.35 * px, 0, 0.9 * px, H); x.fillRect(W / 2 - 0.45 * px, 0, 0.9 * px, H * 0.6);
  return cv;
}
function facade(w, h, base, glass, rows) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  if (rows) { g.fillStyle = glass; const rh = 128 / (rows * 2 + 1); for (let r = 0; r < rows; r++) g.fillRect(0, rh * (1 + r * 2), 256, rh * 0.9); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 256; i += 16) g.fillRect(i, 0, 1.5, 128); }
  else { g.fillStyle = 'rgba(0,0,0,0.10)'; for (let i = 0; i < 256; i += 8) g.fillRect(i, 0, 2, 128); g.fillStyle = glass; g.fillRect(40, 44, 176, 84); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const LIGHT_V = `#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec3 color; attribute float size; uniform float uNight; uniform float uPx; varying vec3 vCol; varying float vA;
void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; float d = length(mvPosition.xyz);
  float s = abs(size); float always = size < 0.0 ? 1.0 : 0.0;
  gl_PointSize = clamp(s * uPx / d, 1.6 + always * 1.2, 26.0);
  float dayVis = 1.0 - smoothstep(1500.0, mix(5000.0, 14000.0, always), d);
  vA = mix(dayVis * mix(0.75, 1.0, always), 1.0, uNight) * (1.0 - smoothstep(30000.0, 60000.0, d)); vCol = color;
  #include <logdepthbuf_vertex>\n}`;
const LIGHT_F = `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vCol; varying float vA;
void main() {\n#include <logdepthbuf_fragment>\n vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; float a = smoothstep(1.0, 0.25, r); gl_FragColor = vec4(vCol * (0.6 + 0.9 * smoothstep(0.5, 0.0, r)), a * vA); }`;

export class AirportScene {
  constructor(scene, renderer, env) {
    this.scene = scene; this.env = env; this.group = new THREE.Group(); scene.add(this.group);
    const an = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    this.an = an;
    const asph = noiseCanvas(128, [72, 73, 76], 16, 11).c, conc = noiseCanvas(512, [146, 143, 135], 13, 13);
    { const g = conc.g; let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);      // vier mal vier Betonplatten, jede etwas anders, mit Oel und Reifenspuren
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,250,235,${r() * 0.10})` : `rgba(30,30,34,${r() * 0.11})`; g.fillRect(i * 128, j * 128, 128, 128); }
      for (let i = 0; i < 26; i++) { const x = 40 + r() * 430, y = 40 + r() * 430, q = 6 + r() * 34, a = g.createRadialGradient(x, y, 0, x, y, q); a.addColorStop(0, `rgba(28,26,24,${0.05 + r() * 0.16})`); a.addColorStop(1, 'rgba(28,26,24,0)'); g.fillStyle = a; g.fillRect(x - q, y - q, q * 2, q * 2); }
      g.strokeStyle = 'rgba(52,50,48,0.55)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 128 + 0.5, 0); g.lineTo(i * 128 + 0.5, 512); g.moveTo(0, i * 128 + 0.5); g.lineTo(512, i * 128 + 0.5); g.stroke(); } }
    this.mTaxi = decal(new THREE.MeshLambertMaterial({ map: tex(asph, an, true) }), 0.9994);
    this.mApron = decal(new THREE.MeshLambertMaterial({ map: tex(conc.c, an, true) }), 0.9995);
    this.mLine = decal(new THREE.MeshLambertMaterial({ color: 0xd9b400 }), 0.9990);
    this.mShoulder = decal(new THREE.MeshLambertMaterial({ map: tex(noiseCanvas(128, [84, 84, 86], 14, 17).c, an, true) }), 0.9996);
    this.lightMat = new THREE.ShaderMaterial({ uniforms: { uNight: { value: 0 }, uPx: { value: 800 } }, vertexShader: LIGHT_V, fragmentShader: LIGHT_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.papis = []; this.socks = [];
    this.bMat = {
      terminal: new THREE.MeshLambertMaterial({ map: facade(1, 1, '#d8d6cf', '#2c4a5e', 2) }), hangar: new THREE.MeshLambertMaterial({ map: facade(1, 1, '#c9ccd0', '#5b6470', 0) }),
      club: new THREE.MeshLambertMaterial({ map: facade(1, 1, '#e6dcc6', '#35505f', 1) }), tower: new THREE.MeshLambertMaterial({ color: 0xd9d7d0 }), glass: new THREE.MeshLambertMaterial({ color: 0x1f3a4a }), roof: new THREE.MeshLambertMaterial({ color: 0x8c8f93 }),
    };
    for (const a of airports) this.build(a);
  }

  quad(geo, a, s0, t0, s1, t1, half, dy, uv) {
    // Streifen von (s0,t0) nach (s1,t1) mit halber Breite half; uv: [u0, v0, u1, v1] oder null fuer weltfeste Koordinaten
    const dx = s1 - s0, dz = t1 - t0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * half, nz = dx / l * half;
    const P = [[s0 - nx, t0 - nz], [s0 + nx, t0 + nz], [s1 - nx, t1 - nz], [s1 + nx, t1 + nz]], base = geo.pos.length / 3;
    const U = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[0], uv[3]], [uv[2], uv[3]]] : P.map((p) => [p[0] / 32, p[1] / 32]);
    for (let i = 0; i < 4; i++) { geo.pos.push(P[i][0], a.padH(P[i][0]) + dy, P[i][1]); geo.uv.push(U[i][0], U[i][1]); geo.nrm.push(0, 1, 0); }
    geo.idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  mesh(geo, mat, order) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(geo.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(geo.uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(geo.nrm, 3)); g.setIndex(geo.idx);
    const m = new THREE.Mesh(g, mat); m.renderOrder = order; return m;
  }
  newGeo() { return { pos: [], uv: [], nrm: [], idx: [] }; }

  build(a) {
    const L = a.layout, grp = new THREE.Group(); grp.position.set(a.ox, 0, a.oz); grp.rotation.y = Math.atan2(-a.uz, a.ux); this.group.add(grp); a.group = grp;
    const gAp = this.newGeo(), gTx = this.newGeo(), gLn = this.newGeo(), gSh = this.newGeo();
    for (const p of L.aprons) this.quad(gAp, a, p[0], (p[2] + p[3]) / 2, p[1], (p[2] + p[3]) / 2, (p[3] - p[2]) / 2, 0.02, null);
    for (const q of L.taxi) { const ext = q[4] / 2; const dx = q[2] - q[0], dz = q[3] - q[1], l = Math.hypot(dx, dz); this.quad(gTx, a, q[0] - dx / l * ext, q[1] - dz / l * ext, q[2] + dx / l * ext, q[3] + dz / l * ext, q[4] / 2, 0.03, null); this.quad(gLn, a, q[0], q[1], q[2], q[3], 0.15, 0.05, [0, 0, 1, 1]); }
    grp.add(this.mesh(gAp, this.mApron, 1), this.mesh(gTx, this.mTaxi, 2), this.mesh(gLn, this.mLine, 4));
    const lp = [], lc = [], ls = [];
    const light = (s, t, h, col, size) => { lp.push(s, a.padH(s) + h, t); lc.push(col[0], col[1], col[2]); ls.push(size); };
    const WHITE = [1, 0.95, 0.8], RED = [1, 0.1, 0.05], GREEN = [0.1, 1, 0.3], BLUE = [0.15, 0.3, 1], YEL = [1, 0.75, 0.1];
    for (const q of L.taxi) { const dx = q[2] - q[0], dz = q[3] - q[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; for (let d = 0; d <= l; d += 40) for (const sg of [-1, 1]) light(q[0] + dx / l * d + nx * sg * (q[4] / 2 + 1), q[1] + dz / l * d + nz * sg * (q[4] / 2 + 1), 0.4, BLUE, 5); }

    for (const r of a.runways) {
      const big = r.len > 1400, w = r.width, A = r.A, B = r.B, dx = (B.s - A.s) / r.len, dz = (B.t - A.t) / r.len, nx = -dz, nz = dx;
      const endLen = Math.min(480, r.len / 2 - 5);
      const P = (d, off) => [A.s + dx * d + nx * off, A.t + dz * d + nz * off];
      // Schultern
      this.quad(gSh, a, ...P(-60, 0), ...P(r.len + 60, 0), w / 2 + (big ? 7.5 : 2), 0.035, null);
      const ends = [[r.le, r.dle, 0, endLen, false], [r.he, r.dhe, r.len, r.len - endLen, true]];
      for (const [id, disp, d0, d1, flip] of ends) {
        const g = this.newGeo(); this.quad(g, a, ...P(d0, 0), ...P(d1, 0), w / 2, 0.05, flip ? [1, 0, 0, 1] : [0, 0, 1, 1]);
        const t = tex(endCanvas(w, endLen, id, disp, big), this.an);
        grp.add(this.mesh(g, decal(new THREE.MeshLambertMaterial({ map: t }), 0.9988), 3));
      }
      const g = this.newGeo(), midL = r.len - 2 * endLen;
      if (midL > 1) { this.quad(g, a, ...P(endLen, 0), ...P(r.len - endLen, 0), w / 2, 0.05, [0, 0, 1, midL / 50]); grp.add(this.mesh(g, decal(new THREE.MeshLambertMaterial({ map: tex(midCanvas(w), this.an, true) }), 0.9988), 3)); }
      // Befeuerung
      if (r.lighted || true) {
        for (let d = 0; d <= r.len; d += 60) for (const sg of [-1, 1]) { const p = P(d, sg * (w / 2 + 1.5)); light(p[0], p[1], 0.5, d > r.len - 600 || d < 600 ? (d > r.len - 600 ? YEL : WHITE) : WHITE, 9); }
        for (const [e, d0, sgn] of [[r.ends[0], r.dle, 1], [r.ends[1], r.len - r.dhe, -1]]) {
          for (let k = -5; k <= 5; k++) light(...P(d0 - sgn * 1, k * (w / 11)), 0.4, GREEN, 9);
          if (e.ils || big) { for (let m = 30; m <= (e.ils ? 420 : 210); m += 30) light(...P(d0 - sgn * m, 0), 0.8, WHITE, 11); if (e.ils) for (let k = -4; k <= 4; k++) light(...P(d0 - sgn * 300, k * 4.5), 0.8, WHITE, 10); }
          if (e.ils) for (let d = 30; d < r.len; d += 30) light(...P(d, 0), 0.1, WHITE, 5);
          // PAPI links der Bahn, vom Anflug aus gesehen
          const aim = Math.min(300, r.len * 0.22), side = -sgn, pos = [];
          for (let i = 0; i < 4; i++) { const p = P(d0 + sgn * aim, side * (w / 2 + 15 + (3 - i) * 9)); const wx = a.toXZ(p[0], p[1]); pos.push(wx.x, a.padH(p[0]) + 0.8, wx.z); }
          this.addPapi(pos, e);
        }
      }
      for (const e of r.ends) this.addSock(a, e, r);
    }
    grp.add(this.mesh(gSh, this.mShoulder, 0));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3)); lg.setAttribute('size', new THREE.Float32BufferAttribute(ls, 1));
    const pts = new THREE.Points(lg, this.lightMat); pts.renderOrder = 60; grp.add(pts);

    for (const [bi, b] of L.buildings.entries()) {
      if ((REPLACED[a.id] || []).includes(bi)) continue;
      const [kind, s, t, len, dep, h] = b, y = a.padH(s);
      if (kind === 'tower') {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(len * 0.32, len * 0.4, h - 5, 10), this.bMat.tower); shaft.position.set(s, y + (h - 5) / 2, t);
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(len * 0.62, len * 0.5, 4, 10), this.bMat.glass); cab.position.set(s, y + h - 3, t);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(len * 0.66, len * 0.66, 0.7, 10), this.bMat.roof); roof.position.set(s, y + h - 0.6, t);
        grp.add(shaft, cab, roof);
      } else {
        const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, dep), [this.bMat[kind], this.bMat[kind], this.bMat.roof, this.bMat.roof, this.bMat[kind], this.bMat[kind]]); m.position.set(s, y + h / 2 - 0.3, t); grp.add(m);
        if (kind === 'hangar') { const rf = new THREE.Mesh(new THREE.CylinderGeometry(dep / 2, dep / 2, len, 14, 1, false, 0, Math.PI), this.bMat.roof); rf.rotation.set(0, 0, Math.PI / 2); rf.scale.set(0.3, 1, 1); rf.position.set(s, y + h - 0.35, t); grp.add(rf); }
      }
    }
  }

  addPapi(pos, end) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('size', new THREE.Float32BufferAttribute([-16, -16, -16, -16], 1));
    const p = new THREE.Points(g, this.lightMat); p.renderOrder = 61; p.frustumCulled = false; this.scene.add(p);
    this.papis.push({ p, pos, end, cx: (pos[0] + pos[9]) / 2, cy: pos[1], cz: (pos[2] + pos[11]) / 2 });
  }
  addSock(a, e, r) {
    const side = e === r.ends[0] ? -1 : 1, d = e === r.ends[0] ? 120 : r.len - 120;
    const dx = (r.B.s - r.A.s) / r.len, dz = (r.B.t - r.A.t) / r.len, s = r.A.s + dx * d - dz * side * (r.width / 2 + 35), t = r.A.t + dz * d + dx * side * (r.width / 2 + 35), w = a.toXZ(s, t);
    const g = new THREE.Group(); g.position.set(w.x, a.padH(s), w.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 6), new THREE.MeshLambertMaterial({ color: 0xdddddd })); pole.position.y = 3; g.add(pole);
    const c = document.createElement('canvas'); c.width = 64; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#f4f4f0' : '#f26a1b'; x.fillRect(i * 12.8, 0, 12.8, 8); }
    const ct = new THREE.CanvasTexture(c); ct.colorSpace = THREE.SRGBColorSpace;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, 3.4, 10, 1, true), new THREE.MeshLambertMaterial({ map: ct, side: THREE.DoubleSide }));
    cone.geometry.rotateZ(Math.PI / 2); cone.geometry.translate(1.7, 0, 0);
    const piv = new THREE.Group(); piv.position.y = 6; piv.add(cone); g.add(piv); this.scene.add(g); this.socks.push({ piv });
  }

  update(dt, camPos, viewH, fov) {
    const night = this.env.night;
    this.lightMat.uniforms.uNight.value = night; this.lightMat.uniforms.uPx.value = viewH / (2 * Math.tan(fov * DEG / 2)) * 0.12;
    for (const P of this.papis) {
      const dx = camPos.x - P.cx, dz = camPos.z - P.cz, d = Math.hypot(dx, dz);
      if (d > 25000) { P.p.visible = false; continue; }
      const cr = P.end.course * DEG, along = dx * Math.sin(cr) + dz * -Math.cos(cr);
      P.p.visible = along < 50; if (!P.p.visible) continue;
      const ang = Math.atan2(camPos.y - P.cy, d) / DEG, col = P.p.geometry.attributes.color.array;
      const th = [2.5, 2.83, 3.17, 3.5];
      for (let i = 0; i < 4; i++) { const white = ang > th[i]; col[i * 3] = 1; col[i * 3 + 1] = white ? 1 : 0.06; col[i * 3 + 2] = white ? 0.95 : 0.03; }
      P.p.geometry.attributes.color.needsUpdate = true;
    }
    const w = this.env, kt = w.windKt, yaw = Math.atan2(-w.wind.z, w.wind.x);
    for (const s of this.socks) { s.piv.rotation.y = yaw + Math.sin(w.time * 2.1 + s.piv.id) * 0.08 * clamp(kt / 10, 0.2, 1); s.piv.rotation.z = -clamp(1.15 - kt / 14, 0, 1.15) + Math.sin(w.time * 3.3 + s.piv.id) * 0.04; }
  }
}
