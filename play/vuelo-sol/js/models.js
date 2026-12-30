// Aussenmodelle der drei Flugzeuge, aus einfachen Formen zusammengesetzt. Eigene Entwuerfe, eigene Lackierung.
// Achsen: +x rechts, +y oben, Nase nach -z, Ursprung im Schwerpunkt.
import * as THREE from '../vendor/three.module.min.js';
import { clamp } from './geo.js';
import { planeReady, assemblePlane, animatePlane } from './planes.js';

const WHITE = 0xf4f3ee, SUN = 0xf2b705, TEAL = 0x0e5a6b, DARK = 0x23272b, GREY = 0x9aa0a6;
const paint = (c, sh = 40) => new THREE.MeshPhongMaterial({ color: c, shininess: sh, specular: 0x333333 });

// Rumpfartige Koerper: Querschnitte (z, Breite, Hoehe, Hoehenlage) entlang der Laengsachse
export function tube(st, M = 18, uvScale = 1) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i < st.length; i++) {
    const [z, w, h, y = 0] = st[i];
    for (let k = 0; k <= M; k++) { const a = (k / M) * Math.PI * 2; pos.push(Math.sin(a) * w / 2, y + Math.cos(a) * h / 2, z); uv.push(k / M, i / (st.length - 1) * uvScale); }
  }
  for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Tragflaeche fuer eine Seite (side = 1 rechts, -1 links). root/tip: [x, y, zVorderkante, Tiefe, Dicke]
export function wing(root, tip, side = 1) {
  const sec = (p) => { const [x, y, z, c, t] = p; return [[x, y, z], [x, y + t * 0.55, z + c * 0.22], [x, y + t * 0.42, z + c * 0.62], [x, y, z + c], [x, y - t * 0.3, z + c * 0.62], [x, y - t * 0.45, z + c * 0.22]]; };
  const A = sec(root), B = sec(tip), pos = [], idx = [];
  const push = (p) => pos.push(p[0] * side, p[1], p[2]);
  for (let k = 0; k < 6; k++) { const a = A[k], b = A[(k + 1) % 6], c = B[k], d = B[(k + 1) % 6], n = pos.length / 3; push(a); push(b); push(c); push(d); if (side > 0) idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); else idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
  const n = pos.length / 3; for (const p of B) push(p); for (let k = 1; k < 5; k++) side > 0 ? idx.push(n, n + k + 1, n + k) : idx.push(n, n + k, n + k + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function hullTexture(windows, stripe) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = '#c9ccd0'; g.fillRect(200, 0, 112, 1024);                 // Bauch (u = 0.5 ist unten)
  for (const [u0, u1] of [[0.13, 0.17], [0.83, 0.87]]) {
    g.fillStyle = '#0e5a6b'; g.fillRect(u0 * 512, stripe[0] * 1024, (u1 - u0) * 512, (stripe[1] - stripe[0]) * 1024);
    g.fillStyle = '#f2b705'; g.fillRect((u0 + (u0 < 0.5 ? 0.045 : -0.02)) * 512, stripe[0] * 1024, 0.015 * 512, (stripe[1] - stripe[0]) * 1024);
  }
  g.fillStyle = '#1b2a33';
  for (const w of windows) for (const u of [w[0], 1 - w[0] - w[2]]) { g.beginPath(); g.roundRect(u * 512, w[1] * 1024, w[2] * 512, w[3] * 1024, 3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
let GLOW = null;
function lamp(color, size) { GLOW = GLOW || glowTexture(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.scale.setScalar(size); s.userData.size = size; return s; }
function wheel(r, w) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14), paint(0x1a1a1c, 8)); m.rotation.z = Math.PI / 2; return m; }
function strut(len, r = 0.05) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), paint(GREY, 60)); m.position.y = len / 2; return m; }
function propeller(radius, blades, chord) {
  const g = new THREE.Group(), hub = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.14, radius * 0.38, 12), paint(SUN)); hub.rotation.x = -Math.PI / 2; hub.position.z = -radius * 0.12; g.add(hub);
  const bl = new THREE.Group();
  for (let i = 0; i < blades; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(chord, radius, 0.03), paint(DARK, 20)); b.geometry.translate(0, radius / 2, 0); b.rotation.z = (i / blades) * Math.PI * 2; b.rotation.order = 'ZYX'; b.rotation.y = 0.35; bl.add(b); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  g.add(bl, disc); g.userData = { bl, disc, ang: 0 }; return g;
}
function surface(w, c, t, color) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, c), paint(color)); m.geometry.translate(0, 0, c / 2); const p = new THREE.Group(); p.add(m); return p; }

function gearLeg(x, y, z, len, r, w, twin) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const s = strut(len, r * 0.22); s.position.y = -len; g.add(s);
  if (twin) { for (const o of [-w * 0.7, w * 0.7]) { const wh = wheel(r, w); wh.position.set(o, -len + r * 0.1, 0); g.add(wh); } } else { const wh = wheel(r, w); wh.position.set(0, -len + r * 0.1, 0); g.add(wh); }
  return g;
}

export function buildModel(def) {
  const root = new THREE.Group(), hull = new THREE.Group(), rest = new THREE.Group(); root.add(hull, rest);
  const P = { props: [], gear: [], lamps: {}, flaps: [], ail: [], elev: [], rud: [], spoil: [] };
  const id = def.id, white = paint(WHITE), teal = paint(TEAL), sun = paint(SUN);
  const add = (grp, geo, mat, pos) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); grp.add(m); return m; };

  const glb = !!planeReady(id); if (glb) assemblePlane(id, P, hull, rest);
  if (!glb && id === 'pardela') {
    const fus = tube([[-2.25, 0.25, 0.3, -0.05], [-2.1, 0.9, 0.85, -0.05], [-1.3, 1.08, 1.0, -0.02], [-0.9, 1.12, 1.25, 0.1], [0.3, 1.1, 1.42, 0.22], [1.2, 0.95, 1.2, 0.22], [2.6, 0.5, 0.7, 0.28], [4.6, 0.16, 0.36, 0.42], [5.1, 0.05, 0.12, 0.46]], 16);
    add(hull, fus, new THREE.MeshPhongMaterial({ map: hullTexture([[0.19, 0.2, 0.1, 0.13], [0.19, 0.36, 0.09, 0.1]], [0.05, 0.86]), shininess: 40 }));
    for (const s of [1, -1]) {
      add(rest, wing([0.0, 0.98, -0.55, 1.62, 0.2], [5.4, 1.08, -0.45, 1.15, 0.13], s), white);
      add(rest, wing([5.4, 1.08, -0.45, 1.15, 0.13], [5.52, 1.1, -0.3, 0.8, 0.08], s), sun);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.25, 6), paint(WHITE)); st.position.set(s * 1.55, 0.25, 0.1); st.rotation.z = s * 1.0; rest.add(st);
      add(rest, wing([0, 0.38, 3.95, 0.95, 0.07], [1.7, 0.38, 4.15, 0.6, 0.05], s), white);
      const fl = surface(2.2, 0.38, 0.04, WHITE); fl.position.set(s * 1.75, 0.96, 0.72); rest.add(fl); P.flaps.push(fl);
      const al = surface(1.9, 0.3, 0.035, WHITE); al.position.set(s * 4.0, 1.04, 0.62); rest.add(al); P.ail.push({ g: al, s });
      const el = surface(1.6, 0.32, 0.03, WHITE); el.position.set(s * 0.85, 0.38, 4.72); rest.add(el); P.elev.push(el);
    }
    const fin = new THREE.Mesh(wing([0, 0, 3.6, 1.35, 0.08], [1.55, 0, 4.45, 0.62, 0.05], 1), sun); fin.rotation.z = Math.PI / 2; fin.position.set(0, 0.45, 0); rest.add(fin);
    const rd = surface(0.05, 0.36, 1.35, SUN); rd.position.set(0, 1.25, 4.95); rest.add(rd); P.rud.push(rd);
    const pr = propeller(0.95, 2, 0.13); pr.position.set(0, -0.05, -2.3); rest.add(pr); P.props.push(pr);
    for (const [x, z, len] of [[0, -1.35, 0.72], [-1.25, 0.45, 0.72], [1.25, 0.45, 0.72]]) { const g = gearLeg(x, -0.25, z, len, 0.2, 0.13); rest.add(g); P.gear.push({ g, fixed: true }); if (x) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.16), white); leg.position.set(x * 0.72, -0.5, z); leg.rotation.z = Math.sign(x) * -0.55; rest.add(leg); } }
    P.lampPos = { navL: [-5.5, 1.08, -0.1], navR: [5.5, 1.08, -0.1], tail: [0, 0.6, 5.15], beacon: [0, 2.05, 4.3], strobeL: [-5.5, 1.1, 0.1], strobeR: [5.5, 1.1, 0.1], landing: [-2.9, 1.0, -0.5] };
    P.shadow = [11, 8];
  }

  if (!glb && id === 'guincho') {
    const fus = tube([[-6.2, 0.1, 0.12, -0.25], [-5.6, 0.7, 0.7, -0.15], [-4.6, 1.3, 1.3, 0.05], [-3.4, 1.55, 1.72, 0.18], [1.5, 1.55, 1.72, 0.18], [4.2, 1.0, 1.25, 0.35], [6.6, 0.35, 0.6, 0.6], [7.2, 0.1, 0.2, 0.7]], 18);
    add(hull, fus, new THREE.MeshPhongMaterial({ map: hullTexture([[0.17, 0.14, 0.09, 0.08], [0.2, 0.29, 0.045, 0.045], [0.2, 0.37, 0.045, 0.045], [0.2, 0.45, 0.045, 0.045], [0.2, 0.53, 0.045, 0.045]], [0.04, 0.9]), shininess: 50 }));
    for (const s of [1, -1]) {
      add(rest, wing([0.6, -0.5, -1.25, 2.35, 0.34], [8.2, 0.05, -0.55, 1.05, 0.14], s), white);
      add(rest, wing([8.2, 0.05, -0.55, 1.05, 0.14], [8.3, 0.5, -0.1, 0.5, 0.05], s), sun);
      const nac = tube([[-3.05, 0.2, 0.2, 0.05], [-2.8, 0.62, 0.66, 0.02], [-1.2, 0.72, 0.8, 0], [0.6, 0.6, 0.62, -0.02], [1.6, 0.15, 0.2, 0]], 12); add(rest, nac, teal, [s * 2.6, -0.28, 0]);
      const pr = propeller(1.18, 4, 0.16); pr.position.set(s * 2.6, -0.25, -3.1); rest.add(pr); P.props.push(pr);
      add(rest, wing([0, 3.0, 6.05, 1.15, 0.09], [2.7, 3.0, 6.35, 0.65, 0.06], s), white);
      const fl = surface(3.0, 0.5, 0.05, WHITE); fl.position.set(s * 4.3, -0.33, 0.62); rest.add(fl); P.flaps.push(fl);
      const al = surface(2.3, 0.36, 0.04, WHITE); al.position.set(s * 6.9, -0.03, 0.42); rest.add(al); P.ail.push({ g: al, s });
      const el = surface(2.5, 0.38, 0.035, WHITE); el.position.set(s * 1.4, 3.0, 7.05); rest.add(el); P.elev.push(el);
    }
    const fin = new THREE.Mesh(wing([0, 0, 4.7, 2.3, 0.14], [2.45, 0, 6.0, 1.25, 0.09], 1), sun); fin.rotation.z = Math.PI / 2; fin.position.set(0, 0.6, 0); rest.add(fin);
    const rd = surface(0.07, 0.5, 2.1, SUN); rd.position.set(0, 1.8, 7.0); rest.add(rd); P.rud.push(rd);
    for (const [x, z, twin] of [[0, -4.2, false], [-2.6, 0.6, true], [2.6, 0.6, true]]) { const g = gearLeg(x, x ? -0.55 : -0.5, z, x ? 1.12 : 1.15, 0.27, 0.16, twin); rest.add(g); P.gear.push({ g, axis: x ? 'x' : 'x', dir: x ? -1 : 1 }); }
    P.lampPos = { navL: [-8.3, 0.25, -0.1], navR: [8.3, 0.25, -0.1], tail: [0, 3.1, 7.3], beacon: [0, 3.2, 6.2], strobeL: [-8.3, 0.3, 0.1], strobeR: [8.3, 0.3, 0.1], landing: [0, -0.9, -4.3] };
    P.shadow = [17, 13.5];
  }

  if (!glb && id === 'vencejo') {
    const R = 3.95, cy = 0.42;
    const fus = tube([[-16.5, 0.2, 0.2, cy - 0.7], [-16.0, 1.3, 1.3, cy - 0.5], [-14.8, 2.9, 2.8, cy - 0.2], [-13.0, 3.7, 3.7, cy - 0.05], [-11.0, R, R, cy], [9.0, R, R, cy], [14.0, 3.1, 3.3, cy + 0.35], [18.5, 1.5, 1.9, cy + 0.9], [21.0, 0.3, 0.5, cy + 1.25]], 24);
    const wins = [[0.19, 0.035, 0.07, 0.028]]; for (let i = 0; i < 26; i++) wins.push([0.205, 0.13 + i * 0.026, 0.02, 0.011]);
    add(hull, fus, new THREE.MeshPhongMaterial({ map: hullTexture(wins, [0.02, 0.84]), shininess: 60 }));
    for (const s of [1, -1]) {
      add(rest, wing([1.6, -0.75, -4.6, 7.0, 0.85], [6.4, -0.35, -1.3, 3.8, 0.45], s), white);
      add(rest, wing([6.4, -0.35, -1.3, 3.8, 0.45], [16.8, 0.75, 3.6, 1.5, 0.16], s), white);
      add(rest, wing([16.8, 0.75, 3.6, 1.5, 0.16], [17.0, 2.6, 4.9, 0.7, 0.06], s), sun);
      const nac = tube([[-6.0, 1.9, 1.9, 0], [-5.7, 2.15, 2.15, 0], [-3.4, 2.2, 2.2, 0], [-1.9, 1.5, 1.5, 0.05], [-1.2, 0.5, 0.5, 0.1]], 18); add(rest, nac, teal, [s * 5.75, -1.75, 0]);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(0.95, 20), new THREE.MeshBasicMaterial({ color: 0x15181b })); fan.position.set(s * 5.75, -1.75, -5.72); fan.rotation.y = Math.PI; rest.add(fan);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 10), paint(GREY)); sp.rotation.x = -Math.PI / 2; sp.position.set(s * 5.75, -1.75, -5.9); rest.add(sp); P.props.push({ userData: { spinner: sp, ang: 0 } });
      const py = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 3.2), white); py.position.set(s * 5.75, -0.75, -2.9); rest.add(py);
      add(rest, wing([0.6, cy + 0.75, 16.2, 3.6, 0.3], [6.2, cy + 1.25, 19.4, 1.3, 0.12], s), white);
      const f1 = surface(4.2, 1.1, 0.1, WHITE); f1.position.set(s * 4.0, -0.58, 1.9); f1.rotation.y = s * -0.12; rest.add(f1); P.flaps.push(f1);
      const f2 = surface(6.5, 0.8, 0.08, WHITE); f2.position.set(s * 10.0, 0.0, 2.95); f2.rotation.y = s * -0.43; rest.add(f2); P.flaps.push(f2);
      const al = surface(3.0, 0.55, 0.06, WHITE); al.position.set(s * 15.0, 0.52, 4.25); al.rotation.y = s * -0.43; rest.add(al); P.ail.push({ g: al, s });
      const spz = surface(5.5, 0.7, 0.05, GREY); spz.position.set(s * 9.5, 0.2, 1.6); spz.rotation.y = s * -0.43; rest.add(spz); P.spoil.push(spz);
      const el = surface(5.2, 0.85, 0.07, WHITE); el.position.set(s * 3.4, cy + 1.0, 19.6); el.rotation.y = s * -0.5; rest.add(el); P.elev.push(el);
    }
    const fin = new THREE.Mesh(wing([0, 0, 13.5, 5.6, 0.4], [5.9, 0, 18.6, 2.0, 0.16], 1), sun); fin.rotation.z = Math.PI / 2; fin.position.set(0, cy + 1.7, 0); rest.add(fin);
    const rd = surface(0.14, 1.3, 5.2, SUN); rd.position.set(0, cy + 4.5, 19.3); rd.rotation.x = 0.0; rest.add(rd); P.rud.push(rd);
    for (const [x, z, len, r] of [[0, -11.4, 1.75, 0.38], [-3.8, 1.25, 2.4, 0.58], [3.8, 1.25, 2.4, 0.58]]) { const g = gearLeg(x, x ? -1.0 : -1.6, z, len - (x ? 0.1 : 0.05), r, r * 0.55, true); rest.add(g); P.gear.push({ g, axis: x ? 'z' : 'x', dir: x ? Math.sign(x) : 1 }); }
    P.lampPos = { navL: [-17.0, 2.3, 5.0], navR: [17.0, 2.3, 5.0], tail: [0, cy + 1.3, 21.1], beacon: [0, cy + 2.05, -2], strobeL: [-16.9, 1.2, 4.0], strobeR: [16.9, 1.2, 4.0], landing: [0, -1.4, -10.5] };
    P.shadow = [36, 38];
  }

  const L = P.lampPos;
  P.lamps = { navL: lamp(0xff2020, 0.9), navR: lamp(0x20ff40, 0.9), tail: lamp(0xffffff, 0.7), beacon: lamp(0xff2a1a, 1.6), strobeL: lamp(0xffffff, 2.4), strobeR: lamp(0xffffff, 2.4), landing: lamp(0xfff2d0, 3.2) };
  for (const k in P.lamps) { P.lamps[k].position.set(...L[k]); P.lamps[k].visible = false; rest.add(P.lamps[k]); }
  const spot = new THREE.SpotLight(0xfff0d0, 0, 900, 0.32, 0.6, 1.2); spot.position.set(...L.landing); spot.target.position.set(L.landing[0], L.landing[1] - 14, L.landing[2] - 120); rest.add(spot, spot.target); P.spot = spot;

  // Schatten am Boden
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d');
  sg.fillStyle = 'rgba(0,0,0,0.55)'; sg.filter = 'blur(6px)'; sg.fillRect(58, 14, 12, 100); sg.fillRect(10, 44, 108, 16); sg.fillRect(44, 100, 40, 8);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, fog: false }));
  shadow.geometry.rotateX(-Math.PI / 2); shadow.scale.set(P.shadow[0], 1, P.shadow[1]); shadow.renderOrder = 20;
  shadow.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 0.9984; gl_Position = projectionMatrix * mvPosition;'); };

  const update = (ac, dt, night) => {
    const c = ac.ctl, s = ac.surf, sw = ac.sw, t = ac.time, pw = ac.powered; if (glb) animatePlane(P, ac, dt, def);
    for (let i = 0; i < P.props.length; i++) {
      const u = P.props[i].userData, e = ac.eng[i];
      if (u.spinner) { u.ang += e.n1 * 0.9 * dt; u.spinner.rotation.z = u.ang; continue; }
      const rpm = def.type === 'piston' ? e.n : e.n1; u.ang += rpm / 60 * Math.PI * 2 * dt; u.bl.rotation.z = u.ang % (Math.PI * 2);
      u.bl.visible = rpm < 320; u.disc.visible = rpm > 120; u.disc.material.opacity = clamp(rpm / 9000, 0.04, 0.16);
    }
    const fdeg = def.phys.flaps[Math.floor(c.flapPos)].deg + (def.phys.flaps[Math.ceil(c.flapPos)].deg - def.phys.flaps[Math.floor(c.flapPos)].deg) * (c.flapPos % 1);
    for (const f of P.flaps) f.rotation.x = fdeg * Math.PI / 180;
    for (const a of P.ail) a.g.rotation.x = -s.aileron * 0.32 * a.s * -1;
    for (const e of P.elev) e.rotation.x = s.elevator * 0.4;
    for (const r of P.rud) r.rotation.y = -s.rudder * 0.4;
    for (const sp of P.spoil) sp.rotation.x = c.spoilerPos * 0.7;
    for (let i = 0; i < P.gear.length; i++) {
      const g = P.gear[i]; if (g.fixed) continue;
      const k = 1 - c.gearPos; g.g.visible = c.gearPos > 0.02;
      if (g.axis === 'x') g.g.rotation.x = k * 1.6 * g.dir; else g.g.rotation.z = k * 1.5 * g.dir;
    }
    const L2 = P.lamps, blink = (per, on, off = 0) => ((t + off) % per) < on;
    L2.navL.visible = L2.navR.visible = L2.tail.visible = pw && sw.nav;
    L2.beacon.visible = pw && sw.beacon && blink(1.2, 0.12);
    L2.strobeL.visible = L2.strobeR.visible = pw && sw.strobe && (blink(1.4, 0.05) || blink(1.4, 0.05, -0.15));
    const land = pw && (sw.landing || sw.taxi) && (!def.retract || c.gearPos > 0.9 || def.type === 'jet');
    L2.landing.visible = land && !P.inside; if (P.inside) L2.beacon.visible = L2.tail.visible = false; P.spot.intensity = land ? (sw.landing ? 9000 : 3000) * night : 0;
    const dayScale = 0.45 + 0.55 * night; for (const k in L2) L2[k].scale.setScalar(L2[k].userData.size * dayScale);
    P.landingOn = land && sw.landing;
  };
  return { root, hull, rest, parts: P, shadow, update, glb };
}
