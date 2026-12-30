// Baut das Cockpit: Innenraum, Tafeln, Instrumente, Schalter. Die drei Aufbauten stehen in js/cabin/*.js.
// Alles liegt im Koordinatensystem des Flugzeugs und wird in einer eigenen Szene mit Sonnenschatten gezeichnet.
import * as THREE from '../vendor/three.module.min.js';
import { CONTROLS } from './aircraft/controls.js';
import { DRAW } from './instruments.js';
import { DRAW2 } from './cabin/displays.js';
import { Kit, G3 } from './cabin/kit.js';
import { clamp } from './geo.js';
import { pardela } from './cabin/pardela.js';
import { guincho } from './cabin/guincho.js';
import { vencejo } from './cabin/vencejo.js';

const SLOW = new Set(['clockg', 'clockj', 'hobbs', 'mcdu', 'rmp', 'radio1', 'radio2', 'xpdr', 'fuelq', 'oilg', 'egt', 'ampg', 'brakep', 'bvolt', 'sd', 'apdisp']);
const LAYOUT = { pardela, guincho, vencejo }, PLAIN = 'Lässt sich bedienen, hat im Spiel aber keine Wirkung auf den Flug.';
const gear = (r, n, d, amp = 0.05) => { const p = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = r * (1 + amp * (i % 4 < 2 ? 1 : -0.6)); p.push([Math.cos(a) * q, Math.sin(a) * q]); } return G3.poly(p, d, r * 0.06, 1); };

export function buildCockpit(def, ac, mapCtx) {
  const K = new Kit(), insts = new Map(), byId = {}, local = {}, anim = [], movers = {}; ac.aux = ac.aux || {}; const aux = ac.aux;
  const ctlOf = (id) => local[id] || CONTROLS[id];
  const sm = (get, apply, k = 0.35) => { let cur; anim.push(() => { const t = +get(); if (cur === undefined) { cur = t; apply(cur); return; } if (cur === t) return; cur += (t - cur) * k; if (Math.abs(t - cur) < 2e-3) cur = t; apply(cur); }); };
  const mark = (id, size) => { if (!byId[id]) byId[id] = { m: K.top.clone(), size }; };
  const at = (u, v, fn, r = 0) => { K.push({ p: [u, v, 0], r: [0, 0, r] }); const q = fn(); K.pop(); return q; };
  const LBL = '#e6e6df', SUB = '#9fc6dd';

  const X = {
    K, G3, ac, aux, def, mapCtx, sm, anim, movers, LBL, SUB,
    // Tafel im Raum: c = Mitte, tilt = Neigung um die Querachse, ry = Drehung um die Hochachse
    panel(c, tilt, fn, ry = 0) { K.push({ p: c, r: [tilt, ry, 0] }); fn(); K.pop(); },
    plate(u, v, w, h, { d = 0.004, c = '#33363b', r = 0.005, m = 'panel', holes, screws = true, title, tc } = {}) {
      at(u, v, () => { K.add(m, G3.plate(w, h, d, r, holes || []), { c }); if (screws) for (const a of [-1, 1]) for (const b of [-1, 1]) at(a * (w / 2 - 0.0065), b * (h / 2 - 0.0065), () => X.screw(d)); });
      if (title) { K.push({ p: [0, 0, d] }); K.text(title, u, v + h / 2 - 0.008, 0.0052, { c: tc || LBL }); K.pop(); }
    },
    screw(z = 0, r = 0.0026) { K.add('metal', G3.cyl(r, r * 0.8, 0.001, 10), { p: [0, 0, z], c: '#8d9094' }); K.add('plastic', G3.box(r * 1.5, 0.0005, 0.0003), { p: [0, 0, z + 0.001], r: [0, 0, 0.7], c: '#1a1a1a' }); K.add('plastic', G3.box(0.0005, r * 1.5, 0.0003), { p: [0, 0, z + 0.001], r: [0, 0, 0.7], c: '#1a1a1a' }); },
    lift(z, fn) { K.push({ p: [0, 0, z] }); fn(); K.pop(); },
    canvas(id, w, h) { let I = insts.get(id); if (!I) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; I = { id, cv, g: cv.getContext('2d'), tex, w, h, draw: DRAW2[id] || DRAW[id] }; insts.set(id, I); K.own.push(tex); } return I; },
    gauge(id, u, v, d, { square = false, col = '#1b1c1f', knob = false } = {}) {
      const I = X.canvas(id, 320, 320); I.round = true; I.mat = I.mat || new THREE.MeshStandardMaterial({ map: I.tex, roughness: 0.8, envMapIntensity: 0.15, emissive: 0xffffff, emissiveMap: I.tex, emissiveIntensity: 0.1 });
      at(u, v, () => {
        const q = d * 1.09; if (square) K.add('satin', G3.plate(q, q, 0.004, q * 0.2, [[0, 0, d * 0.99]]), { c: col }); K.add('satin', G3.ring(d * 0.475, d * 0.54, square ? 0.0075 : 0.006, 44), { c: col });
        if (square) for (const a of [-1, 1]) for (const b of [-1, 1]) at(a * q * 0.415, b * q * 0.415, () => X.screw(0.004, 0.0028));
        const m = new THREE.Mesh(new THREE.CircleGeometry(d * 0.48, 48), I.mat); m.applyMatrix4(K.top.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.0012))); m.receiveShadow = true; K.group.add(m); K.own.push(m.geometry);
        K.add('glass', new THREE.CircleGeometry(d * 0.476, 32), { p: [0, 0, 0.0045] }); if (knob) at(-d * 0.42, -d * 0.42, () => K.add('satin', gear(0.0055, 10, 0.011), { c: '#17181a', p: [0, 0, 0.004] }));
        mark(id, d);
      });
    },
    screen(id, u, v, w, h, res, { frame = 0.012, c = '#202226', style = '', d = 0.011, low = 0 } = {}) {
      const I = X.canvas(id, res[0], res[1]); I.mat = I.mat || new THREE.MeshBasicMaterial({ map: I.tex });
      at(u, v, () => {
        const W = w + frame * 2, H = h + frame * 2 + low; K.add('satin', G3.plate(W, H, d, 0.007, [[0, low / 2, w, h, Math.min(0.003, frame * 0.5)]], Math.min(0.002, frame * 0.28)), { c, p: [0, -low / 2, 0] });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), I.mat); m.applyMatrix4(K.top.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.003))); K.group.add(m); K.own.push(m.geometry);
        K.add('glass', new THREE.PlaneGeometry(w, h), { p: [0, 0, 0.0045] });
        for (const a of [-1, 1]) for (const b of [-1, 1]) at(a * (W / 2 - 0.005), (b > 0 ? H / 2 - low / 2 : -H / 2 - low / 2) - b * 0.005, () => X.screw(d - 0.0006, 0.0022));
        if (style === 'soft') for (let i = 0; i < 8; i++) K.add('plastic', G3.rb(w / 8 * 0.62, 0.0065, 0.004, 0.0015), { p: [-w / 2 + w / 8 * (i + 0.5), -h / 2 - frame - low / 2 + 0.003, d], c: '#3a3d42' });
        mark(id, Math.max(w, h));
      });
    },
    reg(id, C) { local[id] = { tip: PLAIN, ...C }; },
    // Zusatzschalter ohne eigene Regel in controls.js; Zustand in ac.aux
    aux(id, u, v, o) {
      const k = o.k || 'bat'; if (aux[id] === undefined) aux[id] = o.v !== undefined ? o.v : k === 'knob' ? 0.5 : 0; const tip = o.tip || PLAIN, label = o.name || o.label || id;
      if (!local[id]) local[id] = k === 'knob' || o.dim ? { kind: 'knob', label, tip, turn: (_a, d) => { aux[id] = clamp(aux[id] + d * 0.1, 0, 1); }, show: () => Math.round(aux[id] * 100) + ' %' }
        : k === 'sel' ? { kind: 'rotary', label, tip, pos: o.pos, get: () => aux[id], set: (_a, v2) => { aux[id] = v2; } }
          : k === 'btn' ? { kind: 'button', label, tip, lit: () => !!aux[id + '_t'] && ac.time - aux[id + '_t'] < 0.4, press: () => { aux[id + '_t'] = ac.time + 1e-6; if (o.press) o.press(ac); } }
            : { kind: 'toggle', label, tip, names: o.names, get: () => !!aux[id], set: (_a, b) => { aux[id] = b ? 1 : 0; } };
      X.ctl(id, u, v, { style: k, label: o.label, ...o });
    },
    ctl(id, u, v, o = {}) {
      const C = ctlOf(id), style = o.style || (C.kind === 'toggle' ? 'bat' : C.kind === 'button' ? 'btn' : C.kind === 'rotary' ? 'sel' : C.kind === 'knob' ? 'knob' : 'pull'), label = o.label !== undefined ? o.label : C.short || C.label;
      const f = STYLE[style]; at(u, v, () => { mark(id, o.size || 0.045); f(X, id, C, o, label); });
    },
    hit(id, w, h, extra = {}, d, z) { K.hit(0, 0, w, h, { id, ...extra }, d, z); },
    label: (t, u, v, h = 0.0058, o) => K.text(t, u, v, h, o),
  };

  const views = LAYOUT[def.id](X);
  K.finish(); const group = K.group; group.name = 'cockpit';

  // ---------- Licht im Cockpit ----------
  const L = views.light, sun = new THREE.DirectionalLight(0xffffff, 2.5), hemi = new THREE.HemisphereLight(0xffffff, 0x554d42, 1), flood = L.flood.map((p) => { const q = new THREE.PointLight(L.floodCol || 0xffd9a8, 0, 3, 1.6); q.position.set(...p); group.add(q); return q; });
  const S = 1.75; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 0.5, far: 8 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.004; sun.shadow.radius = 2.5; group.add(sun, sun.target, hemi); sun.target.position.set(...L.c);

  // ---------- Markierung fuer die Flugschule ----------
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.95, depthTest: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 8, 48), ringMat), holder = new THREE.Group(); ring.renderOrder = 999; ring.position.z = 0.02; holder.add(ring); holder.visible = false; group.add(holder); let ringId = null;
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), white = new THREE.Color(1, 1, 1);
  const isBack = (ev, C) => ev.button === 2 || (ev.shiftKey && C.kind !== 'knob');
  const cockpit = {
    group, hits: K.hits, insts, spec: views, kit: K,
    posOf(id) { const b = byId[id]; return b ? new THREE.Vector3(0, 0, 0.01).applyMatrix4(b.m) : null; },
    has: (id) => !!byId[id],
    // Von allen Schaltern unter der Maus gewinnt der, dessen Mitte dem Sehstrahl am naechsten liegt
    pick(rc) {
      let best = null, bs = 1e9; for (const h of rc.intersectObjects(K.hits.filter((m) => m.visible), false)) { if (h.distance > 3) continue; const o = h.object, q = o.geometry.parameters, s = Math.sqrt(rc.ray.distanceSqToPoint(o.getWorldPosition(_v))) / (0.5 * Math.max(q.width, q.height)) + (o.userData.ctl.id === 'yokes' ? 2 : 0); if (s < bs) { bs = s; best = o.userData.ctl; } }
      return best;
    },
    highlight(id) { if (id === ringId) return; ringId = id; const b = id && byId[id]; holder.visible = !!b; if (b) { b.m.decompose(holder.position, holder.quaternion, holder.scale); ring.scale.setScalar(b.size * 0.62); } },
    interact(ctl, type, ev) {
      const C = ctlOf(ctl.id); if (!C) return false; const back = isBack(ev, C), fast = ev.shiftKey; let done = true; const spin = (d) => { const b = byId[ctl.id]; if (b) b.a = (b.a || 0) - d * 0.4; };
      if (type === 'click') {
        if (C.kind === 'toggle') C.set(ac, !C.get(ac)); else if (C.kind === 'rotary') C.set(ac, C.pos.length === 2 ? 1 - C.get(ac) : clamp(C.get(ac) + (back ? -1 : 1), 0, C.pos.length - 1)); else if (C.kind === 'button') C.press(ac);
        else if (C.kind === 'knob') { const d = ev.button === 2 ? -1 : 1; C.turn(ac, d, fast); spin(d); } else if (C.kind === 'lever' && C.detents) C.set(ac, clamp(C.get(ac) + (back ? -1 : 1), 0, C.n(ac) - 1)); else done = false;
      } else if (type === 'wheel') {
        const d = ev.deltaY < 0 ? 1 : -1; if (C.kind === 'knob') { C.turn(ac, d, fast); spin(d); } else if (C.kind === 'lever' && !C.detents) C.set(ac, C.get(ac) + d * (ctl.wheelStep || 0.05)); else if (C.kind === 'lever' || C.kind === 'rotary') C.set(ac, clamp(C.get(ac) - d, 0, (C.pos ? C.pos.length : C.n(ac)) - 1)); else done = false;
      } else if (type === 'drag') { if (C.kind === 'lever' && !C.detents) C.set(ac, C.get(ac) + ev.dy * (ctl.drag || -0.004)); else done = false; }
      if (done && type !== 'drag') ac.events.push({ type: 'click' }); return done;
    },
    tip(ctl) { const C = ctlOf(ctl.id); return { title: C.label, text: C.tip, state: stateOf(C, ac) }; },
    spinOf: (id) => (byId[id] && byId[id].a) || 0,
    update(dt, frame, day, look) {
      for (const f of anim) f(dt, look); K.tick();
      if (holder.visible) { const k = 0.5 + 0.5 * Math.sin(frame * 0.12); ringMat.opacity = 0.55 + 0.45 * k; ring.scale.setScalar(byId[ringId].size * 0.62 * (1 + 0.1 * k)); }
      let i = 0; const night = 1 - day, pw = ac.powered ? 1 : 0, dim = aux.panelLt === undefined ? 0.7 : aux.panelLt;
      for (const I of insts.values()) { i++; const ev = SLOW.has(I.id) ? 14 : 3; if (!I.done || (frame + i) % ev === 0) { I.done = 1; I.draw(I.g, I.w, I.h, ac, mapCtx); I.tex.needsUpdate = true; } if (I.round) I.mat.emissiveIntensity = 0.06 + pw * night * dim * 0.9; else I.mat.color.setScalar(0.55 + 0.45 * Math.max(day, 0.35)); }
      K.glow.value = 0.1 * day + pw * night * dim * 0.95; const fl = aux.floodLt === undefined ? 0.35 : aux.floodLt; for (const q of flood) q.intensity = pw * fl * (0.12 + night) * L.power;
    },
    // Sonne und Himmelslicht in das Flugzeugsystem drehen
    light(env, q, frame = 0) {
      sun.shadow.autoUpdate = false; if (frame % 2 === 0 || !sun.shadow.map) sun.shadow.needsUpdate = true;
      _q.copy(q).invert(); _v.copy(env.shared.uSunDir.value).applyQuaternion(_q); sun.position.set(...L.c).addScaledVector(_v, 4); sun.color.copy(env.sun.color); sun.intensity = env.sun.intensity * 1.05; sun.visible = env.sunElev > -2;
      hemi.color.copy(env.hemi.color).lerp(white, 0.55 * env.day); hemi.groundColor.copy(env.hemi.groundColor).multiplyScalar(0.8); hemi.intensity = env.hemi.intensity * (L.sky || 0.95); hemi.position.set(0, 1, 0).applyQuaternion(_q);
    },
    dispose() { K.dispose(); sun.shadow.map && sun.shadow.map.dispose(); for (const I of insts.values()) I.mat && I.mat.dispose(); },
  };
  for (const C of Object.keys(byId)) byId[C].a = 0; X.spinOf = cockpit.spinOf; spinRef.f = cockpit.spinOf;
  return cockpit;
}
const spinRef = { f: () => 0 };
function stateOf(c, ac) { if (c.kind === 'toggle') return (c.names || ['AUS', 'EIN'])[c.get(ac) ? 1 : 0]; if (c.kind === 'rotary') return c.pos[c.get(ac)]; if (c.kind === 'button') return c.lit(ac) ? 'aktiv' : ''; if (c.kind === 'knob') return c.show(ac); return c.detents ? c.names(ac)[c.get(ac)] : Math.round(c.get(ac) * 100) + ' %'; }

// ---------- Bauformen der Bedienelemente ----------
const STYLE = {
  none(X, id, _C, o) { X.hit(id, o.size, o.size); },
  bat(X, id, C, o, label) {
    const { K, ac } = X; K.add('metal', G3.cyl(0.0072, 0.0068, 0.0022, 6), { c: '#a9acb0' }); K.add('metal', G3.cyl(0.0052, 0.0044, 0.006, 16), { c: '#c4c7ca' });
    const h = K.inst('bat', () => [['metal', G3.lathe([[0.0021, 0], [0.0021, 0.008], [0.0036, 0.02], [0.0036, 0.0232], [0.0022, 0.025], [0, 0.0252]], 16), { c: '#dfe1e3' }]]); X.sm(() => C.get(ac), (k) => h.set({ p: [0, 0, 0.003], r: [0.48 - k * 0.96, 0, 0] }));
    if (o.guard) { K.add('gloss', G3.plate(0.005, 0.036, 0.012, 0.002), { p: [-0.011, 0, 0], c: '#a3201a' }); K.add('gloss', G3.plate(0.005, 0.036, 0.012, 0.002), { p: [0.011, 0, 0], c: '#a3201a' }); }
    K.text(label, 0, 0.0245, o.ts || 0.0054); if (o.names !== 0) K.text((C.names || ['AUS', 'EIN'])[0], 0, -0.0225, 0.0042, { c: '#a9adab' }); X.hit(id, 0.032, 0.052);
  },
  rocker(X, id, C, o, label) {
    const { K, ac } = X, w = o.w || 0.021; K.add('satin', G3.plate(w + 0.005, 0.034, 0.003, 0.003), { c: '#141517' });
    const h = K.inst('rock' + w, () => [['satin', G3.rb(w, 0.029, 0.012, 0.0025), { c: '#ffffff' }], ['satin', G3.box(w * 0.55, 0.0012, 0.0004), { p: [0, 0.009, 0.006], c: '#8a8a8a' }]], o.col || '#e9e7e0'); X.sm(() => C.get(ac), (k) => h.set({ p: [0, 0, 0.0035], r: [0.17 - k * 0.34, 0, 0] }));
    K.text(label, 0, 0.0232, o.ts || 0.0052); X.hit(id, w + 0.008, 0.044);
  },
  korry(X, id, C, o) {       // Leuchttaster wie im Verkehrsjet: Beschriftung oben, Zustand leuchtet im Feld
    const { K, ac } = X, w = o.w || 0.0205, h = o.h || 0.0205; K.add('satin', G3.rb(w + 0.0035, h + 0.0035, 0.004, 0.0015), { p: [0, 0, 0.001], c: '#0f1113' }); K.add('gloss', G3.rb(w, h, 0.007, 0.0016), { p: [0, 0, 0.0025], c: o.face || '#23272c' }); K.line(-w * 0.42, 0, w * 0.42, 0, 0.0004, '#3a4047', 0.0063);
    const on = o.on === undefined ? 'EIN' : o.on, off = o.off === undefined ? 'AUS' : o.off, fs = 0.0044; const a = on ? K.lamp(on, 0, h * 0.24, fs, o.onCol || '#58c8ff', { z: 0.0064 }) : null, b = off ? K.lamp(off, 0, -h * 0.24, fs, o.offCol || '#f2f2ea', { z: 0.0064 }) : null, get = C.kind === 'button' ? () => C.lit(ac) : () => C.get(ac);
    X.anim.push(() => { const p = ac.powered || id === 'battery' ? 1 : 0, s = get(); if (a) a.set(s ? p : 0); if (b) b.set(s ? 0 : p * 0.8); });
    if (o.label !== '') K.text(o.label || C.short || C.label, 0, h / 2 + 0.0068, o.ts || 0.0046); X.hit(id, w + 0.006, h + 0.012);
  },
  btn(X, id, C, o, label) {   // kleiner Taster mit Lichtbalken
    const { K, ac } = X, w = o.w || 0.027, h = o.h || 0.0145; K.add('satin', G3.rb(w + 0.0028, h + 0.0028, 0.003, 0.0012), { c: '#0d0e10', p: [0, 0, 0.0008] }); const m = K.inst('btn' + w + h, () => [['satin', G3.rb(w, h, 0.007, 0.0018), { c: '#ffffff' }]], o.col || '#34383e'); let t = 0;
    const lit = o.bar === 0 ? null : K.lamp('', 0, -h * 0.31, h * 0.13, '#5dff7e', { w: w * 0.6, z: 0.0072 });
    X.anim.push(() => { const s = C.lit(ac); if (lit) lit.set(s && ac.powered ? 1 : 0); const k = s ? 0.0022 : 0.0034; if (k !== t) { t = k; m.set({ p: [0, 0, k] }); } }); K.text(label, 0, h * 0.08, o.ts || Math.min(0.0052, w * 0.86 / Math.max(2, String(label).length) * 1.55), { z: 0.0071, c: o.tc || '#f2f2ec' }); X.hit(id, w + 0.004, h + 0.006);
  },
  knob(X, id, C, o, label) {
    const { K, ac } = X, r = o.r || 0.0105, kind = 'knob' + r + (o.col || ''); K.add('satin', G3.cyl(r * 1.25, r * 1.2, 0.0016, 28), { c: '#101113' });
    const h = K.inst(kind, () => [['satin', gear(r, 14, r * 1.15, 0.045), { p: [0, 0, 0.0016], c: o.col || '#202226' }], ['satin', G3.cyl(r * 0.8, r * 0.72, 0.0014, 24), { p: [0, 0, 0.0016 + r * 1.2], c: o.cap || '#2c2f34' }], ['satin', G3.box(0.0013, r * 0.75, 0.0005), { p: [0, r * 0.42, 0.0034 + r * 1.2], c: '#f2f2ec' }]]);
    let last; X.anim.push(() => { const a = o.dim || C.turn === undefined ? 0 : spinRef.f(id); const q = X.aux[id] !== undefined && !o.free ? 2.4 - X.aux[id] * 4.8 : a; if (q !== last) { last = q; h.set({ r: [0, 0, q] }); } });
    if (label) K.text(label, 0, r * 1.25 + 0.0065, o.ts || 0.005); X.hit(id, r * 2 + 0.012, r * 2 + 0.014, { knob: true }, 0.04, 0.015);
  },
  sel(X, id, C, o, label) {   // Wahlschalter mit Rastungen
    const { K, ac } = X, r = o.r || 0.0125, n = C.pos.length, span = o.span || (n > 3 ? 2.5 : n > 2 ? 1.9 : 1.2), ang = (i) => span / 2 - span * i / (n - 1);
    K.add('satin', G3.cyl(r * 1.3, r * 1.22, 0.002, 28), { c: '#131416' }); const h = K.inst('sel' + r + (o.key ? 'k' : ''), () => o.key ? [['metal', G3.cyl(r * 1.02, r * 0.94, 0.007, 26), { c: '#b9bcc0' }], ['metal', G3.rb(0.0028, r * 2.3, 0.024, 0.001), { p: [0, 0, 0.017], c: '#d6c48a' }], ['metal', G3.ring(0.004, 0.0062, 0.002, 18), { p: [0.001, 0, 0.034], r: [0, Math.PI / 2, 0], c: '#c9ccd0' }]]
      : [['satin', G3.cyl(r, r * 0.92, 0.007, 26), { c: '#24272c' }], ['satin', G3.rb(r * 0.62, r * 2.25, 0.013, 0.002), { p: [0, 0, 0.0125], c: '#2b2f35' }], ['satin', G3.box(0.0015, r * 1.0, 0.0005), { p: [0, r * 0.55, 0.0192], c: '#f4f4ee' }]]);
    X.sm(() => C.get(ac), (k) => h.set({ p: [0, 0, 0.002], r: [0, 0, ang(k)] })); C.pos.forEach((p, i) => { const a = ang(i); K.line(-Math.sin(a) * r * 1.38, Math.cos(a) * r * 1.38, -Math.sin(a) * r * 1.62, Math.cos(a) * r * 1.62, 0.0007, '#dfe1dd'); K.text(p, -Math.sin(a) * (r * 1.8 + 0.0045 + 0.0016 * String(p).length * Math.abs(Math.sin(a))), Math.cos(a) * (r * 1.8 + 0.003), 0.0043, { c: X.SUB }); });
    if (label) K.text(label, 0, -r * 1.3 - 0.0135, o.ts || 0.005); X.hit(id, r * 3.4, r * 3.4, {}, 0.045, 0.018);
  },
  breaker(X, id, C, o, label) {
    const { K, ac } = X; K.add('metal', G3.cyl(0.0052, 0.0048, 0.0018, 12), { c: '#7d8084' }); const h = K.inst('brk', () => [['satin', G3.lathe([[0.0024, 0], [0.0024, 0.0035], [0.0041, 0.0042], [0.0041, 0.0072], [0.0034, 0.0078], [0, 0.0078]], 14), { c: '#1c1d1f' }], ['satin', G3.cyl(0.0025, 0.0025, 0.0003, 10), { p: [0, 0, 0.0078], c: '#e9e9e2' }]]); X.sm(() => C.get(ac), (k) => h.set({ p: [0, 0, 0.001 + k * 0.005] }));
    K.text(label, 0, 0.0088, 0.0034); X.hit(id, 0.014, 0.016);
  },
  pull(X, id, C, o, label) {  // Zugknopf (Gas, Gemisch, Heizung)
    const { K, ac } = X, r = o.r || 0.0165, col = o.col || (C.color ? '#' + C.color.toString(16).padStart(6, '0') : '#121315'), L = o.travel || 0.075; K.add('metal', G3.cyl(r * 0.85, r * 0.75, 0.006, 6), { c: '#9a9da1' }); K.add('metal', G3.cyl(r * 0.6, r * 0.55, 0.012, 20), { c: '#c6c9cc' });
    const m = K.mover([['metal', G3.cyl(0.0042, 0.0042, 0.1, 14), { p: [0, 0, -0.094], c: '#d5d8da' }], C.color ? ['gloss', gear(r, 9, 0.013, 0.09), { p: [0, 0, 0.004], c: col }] : ['gloss', G3.lathe([[0.006, 0], [r * 0.7, 0.002], [r, 0.007], [r, 0.014], [r * 0.86, 0.0185], [0, 0.0195]], 30), { c: col }], ['gloss', G3.cyl(r * 0.5, r * 0.5, 0.004, 20), { p: [0, 0, C.color ? 0.017 : 0.0178], c: C.color ? '#8d1712' : '#2a2c2f' }]]);
    const get = C.kind === 'lever' ? () => C.get(ac) : () => (C.get(ac) ? 0 : 1); X.sm(get, (k) => { m.position.z = 0.016 + (1 - k) * L; }, 0.5); if (label) K.text(label, 0, r + 0.014, o.ts || 0.0058); X.hit(id, r * 2 + 0.012, r * 2 + 0.014, { drag: 0.006, wheelStep: 0.05 }, 0.12, 0.05);
  },
  wheel(X, id, C, o, label) { // Trimmrad, halb in der Konsole versenkt
    const { K, ac } = X, R = o.r || 0.052, w = o.w || 0.016; K.add('plastic', G3.plate(w + 0.014, R * 1.95, 0.003, 0.005, [[0, 0, w + 0.004, R * 1.8, 0.003]]), { c: '#0f1012' });
    const parts = [['rubber', (() => { const g = gear(R, 26, w, 0.028); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g; })(), { c: '#1c1d20' }]]; for (let i = 0; i < 3; i++) parts.push(['satin', G3.box(w * 0.8, 0.002, 0.004), { p: [0, Math.cos(i * 2.09) * R * 1.0, Math.sin(i * 2.09) * R], r: [i * 2.09, 0, 0], c: '#efefe8' }]);
    const m = K.mover(parts); m.position.z = -R * 0.42; X.sm(() => ac.ctl.trim, (k) => { m.rotation.x = -k * 7; }, 0.5); if (label) K.text(label, 0, R * 1.08 + 0.004, 0.005); X.hit(id, w + 0.026, R * 1.9, { knob: true }, 0.07, 0.03);
  },
  // Hebel, der auf einem Bogen laeuft: o.make liefert die Teile (Ursprung im Drehpunkt), o.arc = halber Winkel
  arc(X, id, C, o, label) {
    const { K, ac } = X, R = o.R || 0.11, dep = o.dep || 0.055, A = o.arc || 0.62, len = Math.sin(A) * dep * 2 + 0.02, xs = o.xs || [0];
    for (const dx of xs) at2(K, dx, 0, () => K.add('plastic', G3.plate(0.014, len + 0.012, 0.002, 0.004, [[0, 0, 0.006, len, 0.003]]), { c: '#0b0c0d' })); K.add('rubber', G3.box(Math.abs(xs[xs.length - 1] - xs[0]) + 0.006, len, 0.001), { p: [(xs[0] + xs[xs.length - 1]) / 2, 0, 0.0003], c: '#050505' });
    const get = C.kind === 'toggle' ? () => (C.get(ac) ? 1 : 0) : C.detents ? () => 1 - (id === 'flaps' ? ac.ctl.flapIdx : C.get(ac)) / (C.n(ac) - 1) : () => C.get(ac);
    xs.forEach((dx, i) => { const m = at2(K, dx, 0, () => K.mover(o.make(i, R))); m.position.z = -dep; X.sm(get, (k) => { m.rotation.x = A - k * 2 * A; }, 0.4); });
    if (C.detents) { const nm = C.names(ac), n = C.n(ac), side = o.side || 1; for (let i = 0; i < n; i++) { const a = A - (1 - i / (n - 1)) * 2 * A, y = -Math.sin(a) * dep * 1.02; K.line(side * 0.0085, y, side * 0.013, y, 0.0008, '#e6e6df', 0.0022); K.text(nm[i], side * 0.0155, y, 0.005, { al: side > 0 ? 'left' : 'right', z: 0.0022 }); } }
    if (C.kind === 'toggle' && o.ends) { K.text(o.ends[1], 0, len / 2 + 0.0095, 0.0045, { c: X.SUB }); K.text(o.ends[0], 0, -len / 2 - 0.0095, 0.0045, { c: X.SUB }); } const mid = (xs[0] + xs[xs.length - 1]) / 2; if (label) K.text(label, mid, len / 2 + (o.ends ? 0.02 : 0.012), 0.0052);
    K.hit(mid, 0, xs[xs.length - 1] - xs[0] + 0.04, len + 0.075, { id, ...(C.kind === 'lever' && !C.detents ? { drag: -0.0035, wheelStep: 0.04 } : {}) }, R, R * 0.4);
  },
  gear(X, id, C, o, label) {   // Fahrwerkshebel mit Radgriff
    const { K, ac } = X, t = 0.056; X.plate(0, 0, 0.044, t + 0.062, { c: o.c || '#26292d', holes: [[0, 0, 0.008, t + 0.016, 0.003]], d: 0.005 }); const m = K.mover([['metal', G3.rb(0.006, 0.007, 0.045, 0.002), { p: [0, 0, 0.018], c: '#bfc3c6' }], ['rubber', (() => { const g = G3.lathe([[0.004, -0.009], [0.011, -0.0095], [0.0165, -0.007], [0.0175, 0], [0.0165, 0.007], [0.011, 0.0095], [0.004, 0.009]], 30); g.rotateY(Math.PI / 2); return g; })(), { p: [0, 0, 0.046], c: o.wheel || '#e8e6de' }], ['metal', (() => { const g = G3.cyl(0.006, 0.006, 0.021, 18); g.translate(0, 0, -0.0105); g.rotateY(Math.PI / 2); return g; })(), { p: [0, 0, 0.046], c: '#8d9094' }]]);
    X.sm(() => C.get(ac), (k) => { m.position.y = (k - 0.5) * t; }, 0.25); X.lift(0.005, () => { K.text(label, 0, t / 2 + 0.0235, 0.0054); K.text('EIN§fw', 0.0145, t / 2, 0.0046, { c: X.SUB }); K.text('AUS§fw', 0.0145, -t / 2, 0.0046, { c: X.SUB }); }); X.hit(id, 0.05, t + 0.06, {}, 0.09, 0.03);
  },
  tbar(X, id, C, o, label) {   // Parkbremse als Griff zum Drehen und Ziehen
    const { K, ac } = X; K.add('satin', G3.cyl(0.019, 0.018, 0.003, 28), { c: '#15171a' }); const m = K.mover([['metal', G3.cyl(0.005, 0.005, 0.03, 16), { p: [0, 0, -0.012], c: '#b9bcc0' }], ['gloss', G3.rb(0.05, 0.012, 0.012, 0.0045), { p: [0, 0, 0.022], c: o.col || '#c42a20' }], ['gloss', G3.rb(0.014, 0.0135, 0.0135, 0.004), { p: [0, 0, 0.022], c: '#ededE6' }]]); X.sm(() => C.get(ac), (k) => { m.rotation.z = k * Math.PI / 2; m.position.z = k * 0.012; }, 0.3);
    K.text(label, 0, 0.034, 0.0052); K.text('LOS', -0.033, 0, 0.0045, { c: X.SUB }); K.text('FEST', 0, -0.033, 0.0045, { c: X.SUB }); X.hit(id, 0.06, 0.06, {}, 0.05, 0.02);
  },
  guardLever(X, id, C, o, label) { // Triebwerkshauptschalter im Jet
    const { K, ac } = X, t = 0.02; X.plate(0, 0, 0.026, 0.056, { c: '#15171a', d: 0.003, screws: false, holes: [[0, 0, 0.007, t + 0.014, 0.003]] }); const m = K.mover([['metal', G3.cyl(0.0038, 0.0034, 0.02, 14), { c: '#c9ccd0' }], ['satin', G3.rb(0.017, 0.015, 0.014, 0.004), { p: [0, 0, 0.026], c: '#e9e7e0' }], ['satin', G3.box(0.018, 0.002, 0.0145), { p: [0, 0, 0.026], c: '#1c1d1f' }]]); X.sm(() => C.get(ac), (k) => { m.position.y = (k - 0.5) * t; m.rotation.x = 0.25 - k * 0.5; }); K.text(label, 0, 0.0365, 0.0052); K.text('EIN', 0.02, 0.014, 0.0045, { c: X.SUB }); K.text('AUS', 0.02, -0.014, 0.0045, { c: X.SUB }); X.hit(id, 0.04, 0.066, {}, 0.05, 0.02);
  },
  flapKnob(X, id, C, o, label) { // Klappenhebel des Schulflugzeugs: weisser Fluegelgriff im Schlitz
    const { K, ac } = X, len = o.len || 0.072, n = C.n(ac), nm = C.names(ac); K.add('plastic', G3.plate(0.012, len + 0.018, 0.0025, 0.003, [[0, 0, 0.0055, len + 0.008, 0.002]]), { c: '#0c0d0e' }); const m = K.mover([['metal', G3.box(0.003, 0.009, 0.034), { p: [0, 0, 0.014], c: '#c5c8cb' }], ['satin', G3.rb(0.031, 0.013, 0.011, 0.0045), { p: [0, 0, 0.034], c: '#efede6' }]]); X.sm(() => ac.ctl.flapIdx, (k) => { m.position.y = len / 2 - len * k / (n - 1); }, 0.25);
    const ind = K.mover([['satin', G3.poly([[0, 0], [0.006, 0.0028], [0.006, -0.0028]], 0.001, 0), { c: '#f2b705' }]]); X.sm(() => ac.ctl.flapPos, (k) => { ind.position.set(-0.015, len / 2 - len * k / (n - 1), 0.001); }, 1); for (let i = 0; i < n; i++) { const y = len / 2 - len * i / (n - 1); K.line(0.008, y, 0.0125, y, 0.0008); K.text(nm[i], 0.0215, y, 0.005, { al: 'left', c: LV }); } K.text(label, 0, len / 2 + 0.018, 0.0055); X.hit(id, 0.055, len + 0.035, {}, 0.06, 0.025);
  },
};
const LV = '#e6e6df', at2 = (K, u, v, fn) => { K.push({ p: [u, v, 0] }); const q = fn(); K.pop(); return q; };
