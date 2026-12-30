// Fertige Flugzeugmodelle laden (GLB, aufbereitet aus freien Modellen mit Lizenz CC BY 4.0, Quellen siehe quellen.html).
// Bewegliche Teile sind im Modell getrennt; hier bekommen sie ihre Drehachsen.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';
import { HINGES } from './data/hinges.js';

const cache = {};
export async function loadPlane(id) {
  if (cache[id]) return cache[id];
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(`../models/${id}.glb`, import.meta.url).href);
  g.scene.traverse((o) => {
    if (!o.isMesh) return; const m = o.material; m.envMapIntensity = 0.55; if (!m.transparent && !m.userData.dim) { m.userData.dim = 1; m.color.multiplyScalar(0.84); }
    if (!m.userData.cap) { m.userData.cap = 1; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.5));'); }; }
    if (m.map) m.map.anisotropy = 8;
    if (m.transparent) { m.color.set(0x2a3a44); m.opacity = 0.42; m.roughness = 0.06; m.depthWrite = false; m.side = THREE.FrontSide; o.renderOrder = 5; }
    else if (m.name === 'DefaultWhite') { m.roughness = 0.34; }
  });
  return cache[id] = g.scene;
}
export const planeReady = (id) => cache[id];

// Drehgelenk: rot dreht sich um seine x-Achse (bzw. y beim Seitenruder), die durch a und b laeuft
function pivot(parent, obj, a, b, axis) {
  const p = new THREE.Group(), rot = new THREE.Group(), inner = new THREE.Group(); p.position.set(...a);
  if (b) p.quaternion.setFromUnitVectors(axis, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
  p.updateMatrix(); inner.matrixAutoUpdate = false; inner.matrix.copy(p.matrix).invert(); inner.add(obj); rot.add(inner); p.add(rot); parent.add(p); return rot;
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
let DISC = null;
function discTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 10, 128, 128, 127); r.addColorStop(0, 'rgba(30,32,36,0.55)'); r.addColorStop(0.5, 'rgba(40,42,46,0.28)'); r.addColorStop(0.93, 'rgba(50,52,56,0.16)'); r.addColorStop(0.94, 'rgba(235,225,190,0.35)'); r.addColorStop(0.985, 'rgba(235,225,190,0.3)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2 + 0.4); const w = g.createLinearGradient(0, -40, 0, 40); w.addColorStop(0, 'rgba(0,0,0,0)'); w.addColorStop(0.5, 'rgba(0,0,0,0.35)'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = w; g.fillRect(0, -40, 128, 80); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const CFG = {
  pardela: { dy: 0.08, cockpitLift: 0.42, shadow: [11, 8.6], lamps: { navL: [-5.24, 0.75, 0.2], navR: [5.24, 0.75, 0.2], tail: [0, 0.35, 4.98], beacon: [0, 1.46, 4.75], strobeL: [-5.24, 0.77, 0.35], strobeR: [5.24, 0.77, 0.35], landing: [0, -0.25, -2.0] } },
  guincho: { dy: 0.1, cockpitLift: 0, shadow: [18, 17.5], gear: [[[0, -0.95, -5.6], 'x', 1.62], [[-1.2, -1.0, 0.61], 'z', 1.5], [[1.2, -1.0, 0.61], 'z', -1.5]],
    lamps: { navL: [-8.45, 0.8, 0.3], navR: [8.45, 0.8, 0.3], tail: [0, 0.4, 9.2], beacon: [0, 2.95, 8.6], strobeL: [-8.45, 0.82, 0.6], strobeR: [8.45, 0.82, 0.6], landing: [0, -1.1, -0.4] } },
  vencejo: { dy: 0.245, cockpitLift: 0, shadow: [36, 38], gear: [[[0, -0.85, -11.55], 'x', 1.6], [[-3.4, -0.75, 1.5], 'z', 1.5], [[3.4, -0.75, 1.5], 'z', -1.5]],
    lamps: { navL: [-17.15, 0.75, 5.0], navR: [17.15, 0.75, 5.0], tail: [0, 1.0, 21.4], beacon: [0, 2.4, 0], strobeL: [-17.15, 0.78, 5.5], strobeR: [17.15, 0.78, 5.5], landing: [0, -1.2, -4] } },
};

export function assemblePlane(id, P, hull, rest) {
  const src = planeReady(id).clone(true), H = HINGES[id], C = CFG[id], N = {}; for (const o of [...src.children]) N[o.name] = o;
  const fix = new THREE.Group(); rest.parent.add(fix); hull.position.y = rest.position.y = fix.position.y = C.dy;
  P.moving = [];
  for (const k in N) {
    const o = N[k], h = H[k];
    if (/^(flap|ail|elev)/.test(k)) { const s = h.h0[0] + h.h1[0] > 0.01 ? 1 : -1; P.moving.push({ kind: k.slice(0, 4), rot: pivot(rest, o, h.h0, h.h1, X), s }); }
    else if (k === 'rud') P.moving.push({ kind: 'rud', rot: pivot(rest, o, h.h0, h.h1, Y) });
    else if (/^gear\d/.test(k)) { const [p, ax, ang] = C.gear[+k[4]]; P.moving.push({ kind: 'gear', rot: pivot(fix, o, p), ax, ang }); }
    else if (/^(prop|fan)\d/.test(k)) {
      const i = +k.slice(-1), c = [0, 1, 2].map((a) => (h.min[a] + h.max[a]) / 2), rot = pivot(fix, o, c), u = { ang: 0, rot };
      const b = N['blades' + i];
      if (b) {
        const hb = H['blades' + i], z = (hb.min[2] + hb.max[2]) / 2, R = Math.max(hb.max[0] - hb.min[0], hb.max[1] - hb.min[1]) / 2, inner = new THREE.Group(); inner.position.set(-c[0], -c[1], -c[2]); inner.add(b); rot.add(inner);
        DISC = DISC || discTexture();
        const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ map: DISC, transparent: true, side: THREE.DoubleSide, depthWrite: false })); disc.position.set(0, 0, z - c[2]); disc.renderOrder = 6; rot.add(disc); u.blades = b; u.disc = disc;
      }
      P.spin = P.spin || []; P.spin[i] = u;
    } else if (/^blades/.test(k)) continue;
    else (k === 'hull' ? hull : k === 'nose' || k === 'gear' ? fix : rest).add(o);
  }
  if (id === 'vencejo') for (const s of [-1, 1]) {      // Stoerklappen auf der Flaeche, liegen angelegt unsichtbar an
    const h = H[s > 0 ? 'flap2R' : 'flap2L'], a = [...h.h0], b = [...h.h1]; for (const q of [a, b]) { q[2] -= 0.95; q[1] += 0.2; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.BoxGeometry(L * 0.92, 0.04, 0.75); g.translate(L / 2, 0, 0.37);
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc4c9ce, roughness: 0.4 })), p = new THREE.Group(), rot = new THREE.Group(); p.position.set(...a); p.quaternion.setFromUnitVectors(X, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); rot.add(o); p.add(rot); rest.add(p); P.moving.push({ kind: 'spoi', rot });
  }
  P.lampPos = C.lamps; P.shadow = C.shadow; P.cockpitLift = C.cockpitLift; P.dy = C.dy;
}

export function animatePlane(P, ac, dt, def) {
  const c = ac.ctl, s = ac.surf, F = def.phys.flaps, i0 = Math.floor(c.flapPos), i1 = Math.ceil(c.flapPos), fl = (F[i0].deg + (F[i1].deg - F[i0].deg) * (c.flapPos % 1)) * Math.PI / 180;
  for (const m of P.moving) {
    const r = m.rot.rotation;
    if (m.kind === 'flap') r.x = fl; else if (m.kind === 'ailR' || m.kind === 'ailL') r.x = -s.aileron * 0.34 * m.s; else if (m.kind === 'elev') r.x = -s.elevator * 0.32; else if (m.kind === 'rud') r.y = s.rudder * 0.42;
    else if (m.kind === 'gear') { const k = 1 - c.gearPos; m.rot.visible = c.gearPos > 0.03; r[m.ax] = k * m.ang; } else if (m.kind === 'spoi') { m.rot.visible = c.spoilerPos > 0.02; r.x = -c.spoilerPos * 0.8; }
  }
  (P.spin || []).forEach((u, i) => {
    const e = ac.eng[i], rpm = def.type === 'piston' ? e.n : def.type === 'jet' ? e.n1 * 9 : e.n1;
    u.ang = (u.ang + rpm / 60 * Math.PI * 2 * dt) % (Math.PI * 2); const fast = rpm > 260; u.rot.rotation.z = fast && u.disc ? u.ang * 0.05 : u.ang;
    if (u.disc) { u.blades.visible = !fast; u.disc.visible = rpm > 150; u.disc.material.opacity = Math.min(1, rpm / 900) * (P.inside ? 0.4 : 1); }
  });
}

// Schattenriss von oben aus dem echten Modell zeichnen
export function planeShadow(renderer, root, size) {
  const rt = new THREE.WebGLRenderTarget(256, 256), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-size[0] / 2, size[0] / 2, size[1] / 2, -size[1] / 2, 0.1, 100);
  cam.position.y = 50; cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); const hid = []; root.traverse((o) => { if ((o.isSprite || (o.isMesh && o.material.transparent)) && o.visible) { o.visible = false; hid.push(o); } });
  const p = root.position.clone(), q = root.quaternion.clone(), par = root.parent; root.position.set(0, 0, 0); root.quaternion.identity(); sc.add(root); sc.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false });
  const old = renderer.getClearAlpha(), oc = renderer.getClearColor(new THREE.Color()); renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null); renderer.setClearColor(oc, old);
  sc.remove(root); if (par) par.add(root); root.position.copy(p); root.quaternion.copy(q); for (const o of hid) o.visible = true; return rt.texture;
}
