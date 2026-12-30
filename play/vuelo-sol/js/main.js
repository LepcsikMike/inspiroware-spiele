// Vuelo Sol 3D: Spielablauf. Laedt die Welt, baut Menue und Anzeigen, startet Fluege und Lektionen.
import { LANG, LANGS, setLang, tr, t, fit, walk } from './i18n.js';
import * as THREE from '../vendor/three.module.min.js';
import { Environment, WEATHER, TIMES } from './env.js';
import { Post } from './post.js';
import { Terrain } from './terrain.js';
import { AirportScene } from './airportScene.js';
import { City } from './city.js';
import { islands, loadIslandHeights, groundAt, airports, airportById, nearestAirport, surfaceAt } from './terrainData.js';
import { Aircraft } from './sim.js';
import { AIRCRAFT, AIRCRAFT_ORDER } from './aircraft/defs.js';
import { buildModel } from './models.js';
import { loadPlane, planeShadow } from './planes.js';
import { buildCockpit } from './cockpit.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Music } from './music.js';
import { buildMapTiles } from './mapdata.js';
import { LESSONS, CHECKLISTS } from './lessons.js';
import { School } from './school.js';
import { DEG, KT, FT, NM, clamp, lerp, wrap180, wrap360, toMag, toTrue, approach } from './geo.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) { e.innerHTML = html; walk(e); } return e; };
const STORE = 'vuelosol3d';

const G = {
  mode: 'load', frame: 0, settings: { volume: 0.7, music: 0.5, musicOn: true, quality: 'mittel', autoRudder: true, autoTrim: true, invert: false, hud: true }, progress: {}, last: null,
  ac: null, model: null, cockpit: null, apt: null, end: null, cfg: null, view: 'cockpit', timeScale: 1, touchVs: 0,
  look: { yaw: 0, pitch: -6, fov: 72, ty: 0, tp: -6, tf: 72 }, ext: { yaw: 25, pitch: 12, dist: 30 },
  sound: new Sound(), msgs: [], hover: null, drag: null, resultShown: false, crashT: 0,
};
window.__G = G; window.__groundAt = groundAt;

// ---------- Speichern ----------
function load(data) {
  try { const s = data && data.settings ? data : JSON.parse(localStorage.getItem(STORE) || '{}'); Object.assign(G.settings, s.settings || {}); G.progress = s.progress || {}; G.last = s.last || null; } catch (e) { /* ohne Speicher geht es auch */ }
}
function save() { try { localStorage.setItem(STORE, JSON.stringify({ settings: G.settings, progress: G.progress, last: G.last })); } catch (e) { /* egal */ } }

// ---------- Grundgeruest ----------
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 700000);
const env = new Environment(scene), post = new Post(renderer, env); env.ground = groundAt; window.__env = env; window.__post = post;
let terrain, aps, city, mapCtx = { tiles: [], ndRange: 20 };
const input = new Input(canvas);
const school = new School(G);
const ray = new THREE.Raycaster();
// Innenraum: eigene Szene im Flugzeugsystem, wird nach der Welt gezeichnet
const cabin = new THREE.Scene(), cabCam = new THREE.PerspectiveCamera(72, 1, 0.02, 40); renderer.shadowMap.type = THREE.PCFSoftShadowMap; window.__cabCam = cabCam; window.__renderer = renderer;
window.__school = school; window.__camera = camera;
const marker = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.4, 40), new THREE.MeshBasicMaterial({ color: 0x45ff7a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, fog: false }));
marker.geometry.rotateX(-Math.PI / 2); marker.visible = false; marker.renderOrder = 30;
marker.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 0.998; gl_Position = projectionMatrix * mvPosition;'); };
scene.add(marker);

const LOOK = { niedrig: { samples: 0, cloudDiv: 4, steps: 44, bloom: 0, sharp: 0.2 }, mittel: { samples: 4, cloudDiv: 3, steps: 84, bloom: 1, sharp: 0.45 }, hoch: { samples: 4, cloudDiv: 2, steps: 130, bloom: 1, sharp: 0.5 } };
function setLook() { const q = LOOK[G.settings.quality] ? G.settings.quality : 'mittel'; const e = G.eco || 0, L = { ...LOOK[q] }; if (e > 0) { L.cloudDiv += 1; L.steps = Math.round(L.steps * 0.7); } if (e > 2) { L.samples = Math.min(L.samples, 2); L.steps = Math.round(L.steps * 0.75); } post.setup(L); env.shadowOn = q !== 'niedrig' && e < 4; }
function resize() {
  const q = G.settings.quality, pr = q === 'hoch' ? Math.min(devicePixelRatio || 1, 2) : q === 'niedrig' ? 0.7 : Math.min(devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(pr * [1, 1, 0.85, 0.72, 0.6][G.eco || 0]); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = cabCam.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); cabCam.updateProjectionMatrix();
}
addEventListener('resize', resize); env.onHour = (sd, e) => { if (terrain && terrain.sunKey !== env.hour) { terrain.sunKey = env.hour; terrain.setSun(sd); } };

// ---------- Meldungen ----------
G.toast = (text, cls = '', sec = 3.5) => { const d = el('div', cls, text); $('msg').appendChild(d); G.msgs.push({ d, t: sec }); while (G.msgs.length > 3) { G.msgs[0].d.remove(); G.msgs.shift(); } };
function tickMsgs(dt) { for (let i = G.msgs.length - 1; i >= 0; i--) { const m = G.msgs[i]; m.t -= dt; if (m.t <= 0) { m.d.remove(); G.msgs.splice(i, 1); } } }

// ---------- Flug starten ----------
function clearFlight() {
  if (G.model) { scene.remove(G.model.root); scene.remove(G.model.shadow); G.model.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  if (G.cockpit) { cabin.remove(G.cockpit.group); G.cockpit.dispose(); }
  G.model = null; G.cockpit = null; G.ac = null; marker.visible = false; school.l = null;
}
function startFlight(cfg) {
  clearFlight(); G.sound.start(); G.sound.setVolume(G.settings.volume); music.setHour(TIMES[cfg.time || 'mittag'].h); G.perf = null;
  const def = AIRCRAFT[cfg.ac], ac = new Aircraft(def), apt = airportById[cfg.apt];
  G.cfg = cfg; G.ac = ac; G.apt = apt; G.touchVs = 0; G.resultShown = false; G.crashT = 0; G.timeScale = 1; G.route = null; G.lastDist = null; G.fuelSaid = false; G.landedSaid = false;
  ac.assist.autoRudder = G.settings.autoRudder; ac.assist.autoTrim = G.settings.autoTrim;
  const end = cfg.end ? apt.ends.find((e) => e.id === cfg.end) : apt.ends[0]; G.end = end;
  env.hour = TIMES[cfg.time || 'mittag'].h; env.setWeather(WEATHER[cfg.wx || 'heiter'], cfg.windDir ?? 40, cfg.windKt);
  const big = def.id === 'vencejo', start = cfg.start;
  if (start === 'cold' || start === 'apron') {
    const P = (big ? apt.layout.jetParking : apt.layout.parking)[0], w = apt.toXZ(P[0], P[1]);
    ac.reset(start === 'cold' ? 'cold' : 'ready');
    ac.place({ x: w.x, y: groundAt(w.x, w.z) + def.phys.restHeight, z: w.z, heading: wrap360(apt.heading + P[2]) });
    ac.nav.target = null;
  } else if (start === 'runway') {
    const d = big ? 70 : 28, cr = end.course * DEG, x = end.x + Math.sin(cr) * d, z = end.z - Math.cos(cr) * d;
    ac.reset('ready'); ac.place({ x, y: groundAt(x, z) + def.phys.restHeight, z, heading: end.course }); ac.nav.target = null;
  } else if (start === 'final') {
    const d = (cfg.dist || 5) * NM, cr = end.course * DEG, x = end.x - Math.sin(cr) * d, z = end.z + Math.cos(cr) * d;
    const alt = cfg.alt ? cfg.alt * FT : end.elev + Math.tan(3 * DEG) * (d + 300) + def.phys.restHeight;
    ac.reset('air'); const nf = def.phys.flaps.length - 1; ac.ctl.flapIdx = cfg.flaps ?? (cfg.dist > 8 ? 0 : Math.max(1, nf - 1)); ac.ctl.flapPos = ac.ctl.flapIdx;
    if (def.retract && (cfg.dist || 5) <= 6) { ac.ctl.gearDown = true; ac.ctl.gearPos = 1; }
    ac.trimFor(cfg.ias || def.speeds.vapp * 1.12, alt, end.course, { x, z }); ac.nav.target = end;
  } else {
    let x = apt.x, z = apt.z + 2500, hd = cfg.hdg !== undefined ? toTrue(cfg.hdg) : apt.heading;
    if (cfg.pos) { const w = apt.toXZ(cfg.pos[0], cfg.pos[1]); x = w.x; z = w.z; }
    ac.reset('air'); ac.trimFor(cfg.ias || def.speeds.cruise * 0.85, (cfg.alt || 3000) * FT, hd, { x, z }); ac.nav.target = cfg.end ? end : null;
  }
  ac.update(0.001, physEnv());
  if (cfg.ap) { ac.apToggle(); ac.ap.alt = Math.round(ac.fm.pos.y / FT / 100) * 100; } if (cfg.athr) { ac.ap.athr = true; ac.ap.spd = Math.round(cfg.ias); }
  G.model = buildModel(def); scene.add(G.model.root, G.model.shadow); scene.environment = cabin.environment = env.reflections(renderer);
  if (G.model.glb) { const m = G.model.shadow.material; m.map.dispose(); m.map = planeShadow(renderer, G.model.root, G.model.parts.shadow); m.opacity = 0.5; m.needsUpdate = true; }
  mapCtx.hour = env.hour; G.cockpit = buildCockpit(def, ac, mapCtx); cabin.add(G.cockpit.group);
  setView('cockpit'); const v = G.cockpit.spec.views.pilot; Object.assign(G.look, { yaw: v[0], pitch: v[1], fov: v[2], ty: v[0], tp: v[1], tf: v[2] });
  G.ext.dist = def.phys.b * 2.2; G.ext.yaw = 25; G.ext.pitch = 10;
  placeModel(); updateCamera(0); terrain.prewarm(camera.position);
  $('menu').hidden = true; $('pause').hidden = true; $('result').hidden = true; $('mapview').hidden = true; $('hud').hidden = false; $('check').hidden = true; $('msg').innerHTML = ''; G.msgs.length = 0;
  G.mode = 'flight';
  if (cfg.lesson) { const L = LESSONS.find((l) => l.id === cfg.lesson); school.start(L); } else { $('lesson').hidden = true; G.toast(t`${def.name} in ${apt.name}. Taste L zeigt die Checkliste, Esc die Pause.`, '', 6); }
  G.last = { ac: cfg.ac, apt: cfg.apt, end: cfg.end, start: cfg.start, time: cfg.time, wx: cfg.wx, windDir: cfg.windDir, windKt: cfg.windKt }; save();
}
function lessonCfg(L) { return { ac: L.ac, time: 'mittag', wx: 'klar', windDir: 40, windKt: 5, ...L.setup, start: L.setup.start, lesson: L.id }; }
const physEnv = () => ({ groundAt, wind: env.wind, turb: env.turb * clamp((G.ac ? G.ac.fm.out.agl : 100) / 60, 0.15, 1) });

// ---------- Kamera ----------
function setView(v) { G.view = v; const inside = v === 'cockpit'; if (G.cockpit) G.cockpit.group.visible = inside; if (G.model && G.model.glb) { G.model.hull.visible = !inside; G.model.parts.inside = inside; G.model.rest.position.y = G.model.parts.dy + (inside ? G.model.parts.cockpitLift : 0); } camera.near = v === 'cockpit' ? 0.06 : 0.6; camera.updateProjectionMatrix(); }
function lookAtControl(id, preset) {
  const C = G.cockpit, v = C.spec.views[preset] || C.spec.views.pilot, L = G.look;
  L.ty = v[0]; L.tp = v[1]; L.tf = v[2];
  if (id && preset !== 'pilot' && C.has(id)) { const p = C.posOf(id), e = G.ac.def.eye, dx = p.x - e[0], dy = p.y - e[1], dz = p.z - e[2]; L.ty = Math.atan2(dx, -dz) / DEG; L.tp = Math.atan2(dy, Math.hypot(dx, dz)) / DEG; L.tf = Math.min(v[2], 46); }
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _e = new THREE.Euler();
function placeModel() { const fm = G.ac.fm; G.model.root.position.set(fm.pos.x, fm.pos.y, fm.pos.z); G.model.root.quaternion.set(fm.q.x, fm.q.y, fm.q.z, fm.q.w); G.model.root.updateMatrixWorld(true); }
function updateCamera(dt) {
  const L = G.look, k = 1 - Math.exp(-dt * 6);
  if (dt > 0) { L.yaw += (L.ty - L.yaw) * k; L.pitch += (L.tp - L.pitch) * k; L.fov += (L.tf - L.fov) * k; }
  const root = G.model.root;
  if (G.view === 'cockpit') {
    const e = G.ac.def.eye; _v.set(e[0], e[1], e[2]).applyQuaternion(root.quaternion).add(root.position); camera.position.copy(_v);
    _e.set(L.pitch * DEG, -L.yaw * DEG, 0, 'YXZ'); camera.quaternion.copy(root.quaternion).multiply(_q.setFromEuler(_e)); cabCam.position.set(e[0], e[1], e[2]); cabCam.quaternion.copy(_q);
    if (cabCam.fov !== L.fov) { cabCam.fov = L.fov; cabCam.updateProjectionMatrix(); } cabCam.updateMatrixWorld();
    if (camera.fov !== L.fov) { camera.fov = L.fov; camera.updateProjectionMatrix(); }
  } else {
    const X = G.ext, hd = G.ac.fm.out.heading, a = (hd + 180 + X.yaw) * DEG, p = X.pitch * DEG;
    _v.set(Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)).multiplyScalar(X.dist).add(root.position);
    _v.y = Math.max(_v.y, groundAt(_v.x, _v.z) + 1.2, 1.2);
    camera.position.copy(_v); camera.lookAt(root.position.x, root.position.y + G.ac.def.phys.b * 0.04, root.position.z);
    if (camera.fov !== 55) { camera.fov = 55; camera.updateProjectionMatrix(); }
  }
}

// ---------- Eingaben ----------
function flightKey(code, e) {
  const ac = G.ac, c = ac.ctl;
  switch (code) {
    case 'KeyF': ac.setFlaps(c.flapIdx + 1); break;
    case 'KeyR': ac.setFlaps(c.flapIdx - 1); break;
    case 'KeyG': ac.toggleGear(); break;
    case 'KeyP': c.parkBrake = !c.parkBrake; ac.events.push({ type: 'click' }); G.toast(c.parkBrake ? 'Parkbremse gesetzt' : 'Parkbremse gelöst'); break;
    case 'KeyQ': ac.apToggle(); break;
    case 'KeyX': if (ac.def.type === 'jet') { c.speedbrake = c.speedbrake > 0 ? 0 : 1; G.toast(c.speedbrake ? 'Störklappen aus' : 'Störklappen ein'); } break;
    case 'KeyC': setView(G.view === 'cockpit' ? 'ext' : 'cockpit'); break;
    case 'KeyV': lookAtControl(null, 'pilot'); break;
    case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4': { const names = Object.keys(G.cockpit.spec.views), n = names[+code.slice(5) - 1]; if (n) { setView('cockpit'); lookAtControl(null, n); const v = G.cockpit.spec.views[n]; G.look.ty = v[0]; G.look.tp = v[1]; G.look.tf = v[2]; } break; }
    case 'KeyT': if (e && e.shiftKey) music.next(); else toggleMusic(); break;
    case 'KeyH': G.settings.hud = !G.settings.hud; save(); break;
    case 'KeyM': openMap(); break;
    case 'KeyL': $('check').hidden = !$('check').hidden; break;
    case 'KeyE': if (!school.active) { if (!ac.allRunning()) { ac.autoStart(); G.toast('Triebwerke automatisch angelassen', 'good'); } } else G.toast('In der Lektion lassen wir von Hand an.'); break;
    case 'KeyN': case 'Period': case 'NumpadAdd': setTime(e && e.shiftKey ? G.timeScale / 2 : G.timeScale >= 16 ? 1 : G.timeScale * 2); break;
    case 'Comma': case 'NumpadSubtract': setTime(G.timeScale / 2); break;
    case 'Enter': case 'NumpadEnter': school.ack(); break;
    default: break;
  }
}
// ---------- Zeitraffer ----------
// Bis 4fach von Hand, darueber fliegt der Autopilot. Vor dem Ziel, bei Bergen und Warnungen laeuft die Zeit von selbst wieder normal.
const SPEEDS = [1, 2, 4, 8, 16], NEAR = 10 * NM;
function setTime(n, why) {
  const ac = G.ac, o = ac.fm.out; n = clamp(n, 1, 16); if (ac.fm.crashed) n = 1;
  if (n > 1 && !why) { if (n > 4 && school.active) { n = 4; G.toast('In der Lektion geht es höchstens 4fach.'); } else if (n > 4 && (o.onGround || o.agl < 150)) { n = Math.min(G.timeScale, 4); G.toast('Schneller als 4fach geht erst in sicherer Höhe.', 'bad'); } }
  if (n > 4 && !ac.ap.on) { ac.apToggle(); if (!ac.ap.on) n = 4; else if (ac.nav.target) ac.apMode('NAV'); }
  G.route = n > 4 && ac.ap.on && ac.ap.lat === 'NAV' ? G.route || { hdg: null, side: 0 } : n > 4 ? G.route : null;
  if (n > 1 && mountain(n)) { n = 1; why = 'Berg voraus: erst höher steigen, dann geht es schneller.'; }
  if (why && G.route && ac.ap.on && ac.nav.target) ac.apMode('NAV'); if (n < 8) G.route = null;
  if (n === G.timeScale && !why) return; G.timeScale = n; input.keys.delete('KeyW'); input.keys.delete('KeyS');
  if (why) G.toast(why, n === 1 && /^Berg/.test(why) ? 'bad' : 'good', 6); else G.toast(n === 1 ? 'Normale Geschwindigkeit' : t`Zeitraffer ${n}fach`); timeBar(true);
}
function mountain(n) {
  const f = G.ac.fm, o = f.out, v = f.vel, h = Math.hypot(v.x, v.z); if (school.active || o.onGround || h < 10) return false; const far = G.route && n > 4 ? 22 : n > 4 ? 45 + n * 4 : 24, air = n > 4 ? 120 : 40;
  for (let s = 0; s <= far; s += 3) { const y = f.pos.y + Math.min(0, v.y) * Math.min(s, 40); if (groundAt(f.pos.x + v.x * s, f.pos.z + v.z * s) + air > y && s > 2) { const d = G.ac.nav.target; return !(d && G.ac.nav.dist < NEAR); } } return false;
}
// Im schnellen Zeitraffer sucht der Autopilot den kuerzesten freien Weg um Berge herum
function flyAround() {
  const R = G.route, ac = G.ac, ap = ac.ap, tg = ac.nav.target; if (!R || G.frame % 8) return;
  if (!ap.on || !tg || ap.lat !== 'NAV' && !(ap.lat === 'HDG' && ap.hdg === R.hdg)) { G.route = null; return; }
  const f = ac.fm, lim = ac.nav.dist - 7000, brg = ac.nav.brg;
  const free = (d, max) => { const a = (brg + d) * DEG, sx = Math.sin(a), sz = -Math.cos(a); for (let r = 400; r < max; r += 350) if (groundAt(f.pos.x + sx * r, f.pos.z + sz * r) + 170 > f.pos.y) return false; return true; };
  if (free(0, Math.min(26000, lim))) { if (ap.lat === 'HDG') { ac.apMode('NAV'); R.hdg = null; } return; }
  for (const far of [26000, 14000, 8000]) for (let d = 10; d <= 130; d += 10) for (const s of R.side ? [R.side, -R.side] : [1, -1]) if (d <= 60 || !R.side || s === R.side) if (free(d * s, Math.min(far, lim))) { R.side = s; R.hdg = Math.round(toMag(wrap360(brg + (d + 6) * s))) % 360; ap.lat = 'HDG'; ap.hdg = R.hdg; if (!R.said) { R.said = true; G.toast('Der Autopilot fliegt um die Berge herum.', 'good', 5); } return; }
}
function watchTime() {
  const ac = G.ac, tg = ac.nav.target, d = tg ? ac.nav.dist : 0, was = G.lastDist; G.lastDist = tg ? d : null; if (G.timeScale === 1) return; flyAround();
  const W = ac.warn, back = (w) => setTime(1, w);
  if (ac.fm.crashed) { G.timeScale = 1; return timeBar(true); }
  if (tg && was && was > NEAR && d <= NEAR) return back(t`Noch 10 Seemeilen bis ${tr(tg.apt.name)}. Die Zeit läuft wieder normal.`);
  if (W.stall || W.overspeed || W.pullUp || W.lowFuel && !G.fuelSaid) { if (W.lowFuel) G.fuelSaid = true; return back('Warnung im Cockpit: Die Zeit läuft wieder normal.'); }
  if (G.timeScale > 4 && !ac.ap.on) return back('Autopilot aus: Die Zeit läuft wieder normal.');
  if (G.frame % 5 === 0 && mountain(G.timeScale)) back('Berg voraus: Die Zeit läuft wieder normal. Steig höher oder nimm „Zum Anflug springen“.');
}
function skipToApproach() { const e = G.ac.nav.target; if (!e || school.active) return; startFlight({ ...G.cfg, apt: e.apt.id, end: e.id, start: 'final', dist: 8, lesson: null, alt: undefined, ias: undefined, flaps: undefined, ap: false, athr: false }); }
// ---------- Musik ----------
const music = new Music(); window.__music = music; G.music = music;
function syncMusic() { music.on = G.settings.musicOn; music.vol = G.settings.music; const box = $('musicbar'); if (!box.firstChild) { const p = el('button', 'mus'), n = el('button', 'nxt', '⏭'); p.onclick = () => { p.blur(); toggleMusic(); }; n.onclick = () => { n.blur(); music.next(); }; n.title = tr('Nächstes Stück (Umschalt+T)'); p.title = tr('Musik ein oder aus (Taste T)'); box.append(p, n); } const p = box.firstChild, on = music.on && music.vol > 0.005; p.textContent = '♪ ' + (on ? tr(music.track ? music.track.name : 'Musik') : tr('Musik aus')); p.classList.toggle('off', !on); box.lastChild.hidden = !on; for (const c of document.querySelectorAll('[data-musicon]')) c.checked = G.settings.musicOn; }
function toggleMusic() { G.settings.musicOn = !G.settings.musicOn; if (G.settings.musicOn && G.settings.music < 0.05) G.settings.music = 0.5; syncMusic(); save(); }
music.changed = syncMusic; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => music.unlock(), { capture: true });

// ---------- Tempo ----------
// Wird das Bild zaeh, spart das Spiel in Stufen: erst an den Wolken, dann an der Aufloesung
const ECO = !/[?&]eco=0/.test(location.search);
function watchPerf(ms) {
  if (!ECO || document.hidden || G.mode !== 'flight') { G.perf = null; return; } const p = G.perf || (G.perf = { t: 0, n: 0, wait: 5000 }); if (ms > 2500) return; ms = Math.min(ms, 500); if (p.wait > 0) { p.wait -= ms; return; }
  p.t += ms; p.n++; if (p.t < 4000) return; const avg = p.t / p.n; p.t = p.n = 0; if (avg > 33 && (G.eco || 0) < 4) { G.eco = (G.eco || 0) + 1; p.wait = 2500; setLook(); resize(); }
}
function timeBar(force) {
  const box = $('timebar'), ac = G.ac; if (!box.firstChild) { box.appendChild(el('small', 'mute', 'Zeit')); for (const n of SPEEDS) { const b = el('button', '', n + 'x'); b.dataset.n = n; b.onclick = () => { setTime(n); b.blur(); }; box.appendChild(b); } const s = el('button', 'skip', 'Zum Anflug springen'); s.onclick = () => { s.blur(); skipToApproach(); }; box.appendChild(s); }
  if (!force && G.frame % 15) return; for (const b of box.querySelectorAll('[data-n]')) b.classList.toggle('on', +b.dataset.n === G.timeScale); box.querySelector('.skip').hidden = !(ac.nav.target && !school.active && ac.nav.dist > 9 * NM);
}
input.onKey = (code, e) => {
  if (G.mode === 'flight') { if (code === 'Escape') return setPause(true); flightKey(code, e); }
  else if (G.mode === 'pause') { if (code === 'Escape') setPause(false); }
  else if (G.mode === 'map') { if (code === 'Escape' || code === 'KeyM') closeMap(); }
  else if (G.mode === 'result' && (code === 'Enter' || code === 'NumpadEnter')) { const b = $('r-buttons').querySelector('button'); if (b) b.click(); }
};
function applyInput(dt) {
  const ac = G.ac, c = ac.ctl;
  ac.input.pitch = input.pitch; ac.input.roll = input.roll; ac.input.yaw = input.yaw; ac.input.analog = input.analog;
  if (input.throttleRate) { c.throttle = clamp(c.throttle + input.throttleRate * 0.45 * dt, 0, 1); if (ac.ap.athr) { ac.ap.athr = false; G.toast('Schubregelung aus: Du gibst wieder selbst Schub'); } }
  if (input.trimRate) c.trim = clamp(c.trim + input.trimRate * 0.12 * dt, -1, 1);
  c.brake = input.brake; if (ac.def.engine.reverse) c.reverse = input.reverse && ac.fm.out.onGround;
}
function pick(ev) {
  if (G.view !== 'cockpit' || !G.cockpit) return null;
  const r = canvas.getBoundingClientRect(); ray.setFromCamera({ x: ((ev.clientX - r.left) / r.width) * 2 - 1, y: -((ev.clientY - r.top) / r.height) * 2 + 1 }, cabCam);
  return G.cockpit.pick(ray);
}
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (G.mode !== 'flight') return; canvas.setPointerCapture(e.pointerId);
  const ctl = e.button === 1 ? null : pick(e);
  G.drag = { x: e.clientX, y: e.clientY, moved: 0, ctl: e.button === 2 && ctl && !['knob', 'rotary', 'lever'].includes(kindOf(ctl)) ? null : ctl, button: e.button, shiftKey: e.shiftKey, look: !ctl };
  if (e.button === 2 && !G.drag.ctl) G.drag.look = true;
});
const kindOf = (ctl) => { const b = G.cockpit && ctl ? G.cockpit.tip(ctl) : null; return ctl && ctl.knob ? 'knob' : ctl && ctl.drag ? 'cont' : 'other'; };
canvas.addEventListener('pointermove', (e) => {
  G.mouse = e; const d = G.drag; if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
  if (d.ctl && d.ctl.drag && d.moved > 3) G.cockpit.interact(d.ctl, 'drag', { dy });
  else if (d.look || (d.ctl && d.moved > 6 && !d.ctl.drag)) {
    if (G.view === 'cockpit') { const L = G.look, s = L.fov / 600; L.ty = clamp(L.ty - dx * s, -160, 160); L.tp = clamp(L.tp + dy * s, -80, 85); L.yaw = L.ty; L.pitch = L.tp; }
    else { G.ext.yaw -= dx * 0.3; G.ext.pitch = clamp(G.ext.pitch + dy * 0.25, -20, 85); }
  }
});
canvas.addEventListener('pointerup', (e) => { const d = G.drag; G.drag = null; if (!d || G.mode !== 'flight') return; if (d.ctl && d.moved < 6) G.cockpit.interact(d.ctl, 'click', { button: d.button, shiftKey: e.shiftKey }); });
canvas.addEventListener('wheel', (e) => {
  if (G.mode !== 'flight') return; e.preventDefault();
  const ctl = pick(e); if (ctl && G.cockpit.interact(ctl, 'wheel', e)) return;
  if (G.view === 'cockpit') G.look.tf = clamp(G.look.tf + Math.sign(e.deltaY) * 5, 22, 95); else G.ext.dist = clamp(G.ext.dist * (e.deltaY > 0 ? 1.12 : 0.89), G.ac.def.phys.b * 0.9, 900);
}, { passive: false });

// ---------- Flugschule: Rueckmeldungen ----------
G.onStep = (st, i, n, L) => {
  if (!st) { $('lesson').hidden = true; if (G.cockpit) G.cockpit.highlight(null); marker.visible = false; return; }
  $('lesson').hidden = false; $('l-title').textContent = tr('Fluglehrer'); $('l-count').textContent = t`${tr(L.title)} · Schritt ${i + 1} von ${n}`; $('l-text').textContent = tr(st.say); $('l-hint').hidden = true; $('l-next').hidden = !st.next; $('l-hold').style.width = '0';
  G.cockpit.highlight(st.focus && G.cockpit.has(st.focus) ? st.focus : null);
  if (st.view && G.view === 'cockpit') lookAtControl(st.focus, st.view);
  if (st.mark) { const w = G.apt.toXZ(st.mark[0], st.mark[1]); marker.position.set(w.x, groundAt(w.x, w.z) + 0.08, w.z); marker.visible = true; } else marker.visible = false;
};
G.onHold = (k) => { $('l-hold').style.width = Math.round(k * 100) + '%'; };
G.onHint = (h) => { $('l-hint').textContent = tr('Tipp:') + ' ' + tr(h); $('l-hint').hidden = false; };
G.onLessonDone = (L, text) => {
  G.progress[L.id] = true; save(); G.sound.fanfare(); $('lesson').hidden = true; G.cockpit.highlight(null); marker.visible = false;
  const idx = LESSONS.indexOf(L), nx = LESSONS[idx + 1], btn = [];
  if (nx) btn.push([nx.ac === L.ac ? 'Nächste Lektion' : t`Weiter mit der ${AIRCRAFT[nx.ac].name}`, () => startFlight(lessonCfg(nx)), 'primary']);
  btn.push(['Einfach weiterfliegen', () => { $('result').hidden = true; G.mode = 'flight'; }, 'ghost'], ['Nochmal', () => startFlight(lessonCfg(L)), 'ghost'], ['Zum Menü', () => showMenu('school'), 'ghost']);
  showResult('Lektion geschafft', text, btn);
};
$('l-next').onclick = () => school.ack();

function showResult(title, text, buttons) {
  G.mode = 'result'; G.sound.silence(); $('r-title').textContent = tr(title); $('r-text').textContent = tr(text); const b = $('r-buttons'); b.innerHTML = '';
  for (const [label, fn, cls] of buttons) { const x = el('button', cls || 'ghost', label); x.onclick = fn; b.appendChild(x); }
  $('result').hidden = false;
}
function crashResult(why) {
  const L = school.active ? school.l : (G.cfg.lesson ? LESSONS.find((l) => l.id === G.cfg.lesson) : null);
  const txt = { water: 'Das Flugzeug ist im Meer gelandet.', house: 'Das Flugzeug hat ein Haus gestreift. Über Orten immer genug Höhe halten.', hard: 'Das war zu hart aufgesetzt, das Fahrwerk hat nicht gehalten. Beim nächsten Mal früher abfangen und sanfter sinken.', ground: G.ac.def.retract && G.ac.ctl.gearPos < 0.9 && G.ac.fm.out.agl < 5 ? 'Bodenberührung mit eingefahrenem Fahrwerk. Vor der Landung: Fahrwerk aus (Taste G).' : 'Das Flugzeug hat den Boden berührt, wo es nicht sollte.' }[why] || 'Der Flug ist zu Ende.';
  school.l = null; G.cockpit.highlight(null); $('lesson').hidden = true;
  showResult('Das ging daneben', tr(txt) + ' ' + tr('Kein Problem: einfach noch einmal.'), [['Nochmal versuchen', () => startFlight(G.cfg), 'primary'], ['Zum Menü', () => showMenu(L ? 'school' : 'free'), 'ghost']]);
}
function handleEvents() {
  const ac = G.ac;
  for (const ev of ac.events) {
    G.sound.event(ev);
    if (ev.type === 'touchdown' && ev.vs > 0.2) { G.touchVs = ev.vs; if (!school.active && ac.airTime > 3) { const s = surfaceAt(ac.fm.pos.x, ac.fm.pos.z), fpm = Math.round(ev.vs * 197); G.toast(t`Aufgesetzt mit ${fpm} Fuß pro Minute: ${tr(fpm < 200 ? 'butterweich' : fpm < 400 ? 'gute Landung' : 'ziemlich hart')}` + (s && s.kind === 'runway' ? ` (${tr(s.apt.name)})` : ''), fpm < 400 ? 'good' : 'bad', 6); } }
    if (ev.type === 'apOff') G.toast('Autopilot aus', ev.warn ? 'bad' : ''); if (ev.type === 'apOn') G.toast('Autopilot ein', 'good');
    if (ev.type === 'engineStart') G.toast(ac.def.engines > 1 ? t`Triebwerk ${ev.i + 1} läuft` : 'Motor läuft', 'good'); if (ev.type === 'engineStop' && !ac.fm.crashed) G.toast(ac.def.engines > 1 ? t`Triebwerk ${ev.i + 1} aus` : 'Motor aus', 'bad');
    if (ev.type === 'gear') G.toast(ac.ctl.gearDown ? 'Fahrwerk fährt aus' : 'Fahrwerk fährt ein'); if (ev.type === 'flaps') G.toast(t`Klappen ${ac.def.phys.flaps[ac.ctl.flapIdx].deg}°`);
    if (ev.type === 'deny') G.toast(ac.fm.out.onGround ? 'Das geht am Boden nicht' : 'Dafür fehlt der Strom: Avionik einschalten', 'bad');
  }
  ac.events.length = 0;
}

// ---------- Anzeigen ----------
function updateHud(dt) {
  const ac = G.ac, I = ac.inst, c = ac.ctl, W = ac.warn, show = G.settings.hud || G.view !== 'cockpit';
  $('strip').hidden = !show;
  if (show && G.frame % 6 === 0) {
    const chip = (k, v, cls = '') => `<span class="${cls}">${tr(k)}<b>${tr(v)}</b></span>`;
    let h = chip('Fahrt', Math.round(I.ias) + ' ' + tr('kn'), W.stall || W.overspeed ? 'warn' : '') + chip('Höhe', Math.round(I.alt / 10) * 10 + ' ft') + chip('Kurs', String(Math.round(wrap360(I.hdg))).padStart(3, '0') + '°') + chip('Steigen', (I.vs >= 0 ? '+' : '') + Math.round(I.vs / 10) * 10) + chip('Gas', Math.round(c.throttle * 100) + ' %') + chip('Klappen', ac.def.phys.flaps[c.flapIdx].deg + '°');
    if (ac.def.retract) h += chip('Fahrwerk', c.gearPos === 1 ? 'aus§fw' : c.gearPos === 0 ? 'ein§fw' : 'fährt', c.gearPos === 1 ? 'ok' : W.gear ? 'warn' : '');
    if (c.parkBrake) h += chip('Parkbremse', 'fest', 'warn'); if (ac.ap.on) h += chip('Autopilot', 'ein', 'ok');
    if (ac.nav.target) h += chip(tr('Ziel') + ' ' + ac.nav.target.apt.id + ' ' + ac.nav.target.id, (ac.nav.dist / NM).toFixed(1) + ' NM') + (I.gs > 40 && !ac.fm.out.onGround ? chip('Ankunft in', Math.max(1, Math.round(ac.nav.dist / NM / I.gs * 60 / G.timeScale)) + ' min') : '');
    $('strip').innerHTML = h;
  }
  // Warnungen als Text
  if (G.frame % 30 === 0) { if (W.stall) G.toast('Überziehwarnung: Nase runter, Gas rein', 'bad', 1.2); else if (W.overspeed) G.toast('Zu schnell: Gas raus', 'bad', 1.2); else if (W.gear) G.toast('Fahrwerk ist noch eingefahren (G)', 'bad', 1.2); else if (W.pullUp) G.toast('Zu tief, zu schnell sinkend: hochziehen', 'bad', 1.2); }
  // Checkliste
  if (!$('check').hidden && G.frame % 10 === 0) { const list = CHECKLISTS[ac.def.type]; $('check').innerHTML = '<h4>Checkliste Anlassen</h4>' + list.map(([t, f]) => `<div class="${f(ac) ? 'ok' : ''}">${t}</div>`).join('') + '<div class="mute small" style="padding-left:0">Taste E lässt automatisch an</div>'; walk($('check')); }
  // Erklaerung beim Zeigen auf ein Bedienelement
  const tip = $('tip');
  if (G.frame % 4 === 0) {
    const m = G.mouse, ctl = m && !G.drag ? pick(m) : null; G.hover = ctl; canvas.style.cursor = ctl ? 'pointer' : '';
    if (ctl) { const q = G.cockpit.tip(ctl); tip.innerHTML = `<em>${tr(q.state)}</em><b>${tr(q.title)}</b>${tr(q.text)}`; tip.hidden = false; tip.style.left = Math.min(innerWidth - 320, m.clientX + 18) + 'px'; tip.style.top = Math.min(innerHeight - 120, m.clientY + 18) + 'px'; } else tip.hidden = true;
  }
  $('corner').textContent = tr(G.view === 'cockpit' ? 'C Außenansicht · 1 bis 4 Blickrichtungen · M Karte · Esc Pause' : 'C Cockpit · Maus ziehen: umsehen · Mausrad: Abstand');
}

// ---------- Karte ----------
const MB = (() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of islands) { x0 = Math.min(x0, i.x0); x1 = Math.max(x1, i.x1); z0 = Math.min(z0, i.z0); z1 = Math.max(z1, i.z1); } return { x0: x0 - 15000, x1: x1 + 15000, z0: z0 - 15000, z1: z1 + 15000 }; })();
let mapT = null;
function drawBigMap() {
  const cv = $('mapcanvas'), r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  const sc = Math.min(w / (MB.x1 - MB.x0), h / (MB.z1 - MB.z0)), ox = (w - (MB.x1 - MB.x0) * sc) / 2, oz = (h - (MB.z1 - MB.z0) * sc) / 2, T = (x, z) => [ox + (x - MB.x0) * sc, oz + (z - MB.z0) * sc];
  mapT = { sc, ox, oz, dpr: devicePixelRatio };
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b2a45'); gr.addColorStop(1, '#0a2036'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high'; for (const t of mapCtx.tiles) { const [a, b] = T(t.x0, t.z0); g.drawImage(t.canvas, a, b, (t.x1 - t.x0) * sc, (t.z1 - t.z0) * sc); }
  g.textAlign = 'center'; g.font = `600 ${13 * devicePixelRatio}px system-ui`;
  for (const i of islands) { const [a, b] = T((i.x0 + i.x1) / 2, i.z1); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillText(tr(i.label), a, b + 4 * devicePixelRatio); }
  const tg = G.ac && G.ac.nav.target;
  for (const a of airports) { const [x, y] = T(a.x, a.z); g.fillStyle = tg && tg.apt === a ? '#e04fd8' : '#ffd21f'; g.beginPath(); g.arc(x, y, 5 * devicePixelRatio, 0, 7); g.fill(); g.strokeStyle = '#0a121c'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = `700 ${12 * devicePixelRatio}px system-ui`; g.fillText(a.id, x, y - 9 * devicePixelRatio); }
  if (G.ac) { const p = G.ac.fm.pos, [x, y] = T(p.x, p.z); if (tg) { const [tx, ty] = T(tg.x, tg.z); g.strokeStyle = '#e04fd8'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(x, y); g.rotate(G.ac.fm.out.heading * DEG); g.fillStyle = '#fff'; g.strokeStyle = '#0a121c'; g.lineWidth = 2; const s = 9 * devicePixelRatio; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.7, s); g.lineTo(0, s * 0.5); g.lineTo(-s * 0.7, s); g.closePath(); g.fill(); g.stroke(); g.restore(); }
}
function mapInfo(a) {
  const box = $('map-info'); box.innerHTML = '';
  if (!a) { box.appendChild(el('p', 'mute small', 'Noch kein Flugplatz gewählt.')); return; }
  box.appendChild(el('h3', '', `${tr(a.name)} (${a.id})`)); box.appendChild(el('p', 'mute small', `${a.sub}<br>` + t`Höhe ${Math.round(a.elev0 / FT)} Fuß` + (a.freq && a.freq.TWR ? ' · ' + t`Turm ${a.freq.TWR.toFixed(3)}` : '')));
  for (const e of a.ends) { const b = el('button', 'ghost', t`Ziel: Bahn ${e.id}` + ` <small class="mute">${Math.round(e.len)} m, ` + t`Kurs ${String(Math.round(toMag(e.course))).padStart(3, '0')}°` + (e.ils ? ', ' + tr('Leitstrahl') : '') + '</small>'); b.onclick = () => { G.ac.nav.target = e; G.end = e; G.toast(t`Ziel gesetzt: ${tr(a.name)}, Bahn ${e.id}`, 'good'); drawBigMap(); }; box.appendChild(b); }
  if (!school.active) for (const e of a.ends) { const b = el('button', 'ghost', t`Hierher versetzen: Endanflug Bahn ${e.id}`); b.onclick = () => { const c = { ...G.cfg, apt: a.id, end: e.id, start: 'final', dist: 5, lesson: null, alt: undefined, ias: undefined, flaps: undefined, ap: false, athr: false }; startFlight(c); }; box.appendChild(b); }
}
function openMap() { if (!G.ac) return; G.prevMode = G.mode; G.mode = 'map'; G.sound.silence(); $('mapview').hidden = false; $('pause').hidden = true; drawBigMap(); mapInfo(G.ac.nav.target ? G.ac.nav.target.apt : null); }
function closeMap() { $('mapview').hidden = true; G.mode = 'flight'; }
$('map-close').onclick = closeMap;
$('mapcanvas').addEventListener('click', (e) => { if (!mapT) return; const r = e.target.getBoundingClientRect(), mx = (e.clientX - r.left) * mapT.dpr, my = (e.clientY - r.top) * mapT.dpr; let best = null, bd = 30 * mapT.dpr; for (const a of airports) { const x = mapT.ox + (a.x - MB.x0) * mapT.sc, y = mapT.oz + (a.z - MB.z0) * mapT.sc, d = Math.hypot(x - mx, y - my); if (d < bd) { bd = d; best = a; } } if (best) mapInfo(best); });

// ---------- Pause und Menue ----------
function setPause(on) { if (on) { G.mode = 'pause'; G.sound.silence(); $('pause').hidden = false; $('pause-keys').hidden = true; } else { $('pause').hidden = true; G.mode = 'flight'; } }
$('pause').addEventListener('click', (e) => { const a = e.target.dataset && e.target.dataset.act; if (!a) return; if (a === 'resume') setPause(false); if (a === 'restart') startFlight(G.cfg); if (a === 'map') openMap(); if (a === 'menu') showMenu(G.cfg && G.cfg.lesson ? 'school' : 'free'); if (a === 'keys') { const k = $('pause-keys'); k.hidden = !k.hidden; k.innerHTML = KEYS_HTML; walk(k); } });

const KEYS = [['Fliegen'], ['<kbd>↑</kbd><kbd>↓</kbd>', 'Nase runter und hoch (wie am Steuerhorn: drücken und ziehen)'], ['<kbd>←</kbd><kbd>→</kbd>', 'Nach links und rechts rollen'], ['<kbd>A</kbd><kbd>D</kbd>', 'Seitenruder, am Boden lenken'], ['<kbd>W</kbd><kbd>S</kbd>', 'Mehr und weniger Gas'], ['<kbd>U</kbd><kbd>J</kbd>', 'Trimmung: Nase hoch und runter'],
  ['<kbd>F</kbd><kbd>R</kbd>', 'Klappen weiter aus und wieder ein'], ['<kbd>G</kbd>', 'Fahrwerk ein und aus'], ['<kbd>Leertaste</kbd>', 'Bremsen (halten)'], ['<kbd>P</kbd>', 'Parkbremse'], ['<kbd>B</kbd>', 'Schubumkehr nach der Landung (halten)'], ['<kbd>X</kbd>', 'Störklappen im Jet'], ['<kbd>Q</kbd>', 'Autopilot ein und aus'],
  ['<kbd>T</kbd>', 'Musik ein und aus, mit Umschalt das nächste Stück'], ['Cockpit und Blick'], ['Linke Maustaste', 'Schalter, Knöpfe und Hebel bedienen'], ['Rechte Maustaste', 'Zurückschalten oder halten und umsehen'], ['Mausrad', 'Drehknöpfe drehen, Hebel schieben, sonst zoomen'], ['<kbd>1</kbd> bis <kbd>4</kbd>', 'Blickrichtungen: Pilot, Instrumente, Mittelkonsole, oben'], ['<kbd>C</kbd>', 'Cockpit oder Außenansicht'], ['<kbd>V</kbd>', 'Blick geradeaus'],
  ['Hilfen'], ['<kbd>E</kbd>', 'Triebwerke automatisch anlassen'], ['<kbd>L</kbd>', 'Checkliste zum Anlassen'], ['<kbd>M</kbd>', 'Karte und Ziel wählen'], ['<kbd>H</kbd>', 'Flugdaten oben ein und aus'], ['<kbd>N</kbd>', 'Zeitraffer: 2x, 4x, 8x, 16x (mit Umschalttaste langsamer)'], ['<kbd>Esc</kbd>', 'Pause'],
  ['Gamepad'], ['Linker Stick', 'Rollen und Nicken'], ['Rechter Stick', 'Seitenruder'], ['Trigger', 'Gas'], ['A, B, X, Y', 'Bremse, Fahrwerk, Klappen aus, Klappen ein']];
const KEYS_HTML = KEYS.map((k) => (k.length === 1 ? `<div class="h">${k[0]}</div>` : `<div>${k[0]}</div><div>${k[1]}</div>`)).join('');

const free = { ac: 'pardela', apt: 'GCLP', end: null, start: 'runway', time: 'mittag', wx: 'heiter' };
function buildMenu() {
  if (G.last) Object.assign(free, G.last);
  for (const b of document.querySelectorAll('.navbtn')) b.onclick = () => showTab(b.dataset.tab);
  // Flugschule
  const tabs = $('school-tabs'); let cur = 'pardela';
  const lessons = () => { const ol = $('lesson-list'); ol.innerHTML = ''; LESSONS.filter((l) => l.ac === cur).forEach((l, i) => { const li = el('li', G.progress[l.id] ? 'done' : ''), b = el('button', '', `<span class="num">${G.progress[l.id] ? '✓' : i + 1}</span><span><b>${l.title}</b><small>${l.sub}</small></span><small class="mute">${t`etwa ${l.min} min`}</small>`); b.onclick = () => startFlight(lessonCfg(l)); li.appendChild(b); ol.appendChild(li); }); for (const b of tabs.children) b.classList.toggle('on', b.dataset.ac === cur); };
  tabs.innerHTML = ''; for (const id of AIRCRAFT_ORDER) { const d = AIRCRAFT[id], b = el('button', '', `${d.name} <small>${d.kind}</small>`); b.dataset.ac = id; b.onclick = () => { cur = id; lessons(); }; tabs.appendChild(b); }
  G.refreshLessons = lessons; lessons();
  // Freier Flug
  const cards = (box, click) => { box.innerHTML = ''; for (const id of AIRCRAFT_ORDER) { const d = AIRCRAFT[id], b = el(click ? 'button' : 'div', 'cardbtn', `<i>${d.kind}</i><b>${d.name}</b><p>${d.blurb}</p><ul>${d.facts.map((f) => `<li>${f}</li>`).join('')}</ul>`); b.dataset.ac = id; if (click) b.onclick = () => { free.ac = id; sync(); }; box.appendChild(b); } };
  cards($('ac-cards'), true); cards($('about-ac'), false);
  const sa = $('f-apt'), se = $('f-end'), sw = $('f-wx'), st = $('f-time');
  sa.innerHTML = airports.map((a) => `<option value="${a.id}">${tr(a.name)} (${a.id})</option>`).join('');
  sw.innerHTML = Object.entries(WEATHER).map(([k, w]) => `<option value="${k}">${tr(w.name)}</option>`).join('');
  st.innerHTML = ''; for (const [k, T] of Object.entries(TIMES)) { const b = el('button', '', T.name); b.dataset.t = k; b.onclick = () => { free.time = k; sync(); }; st.appendChild(b); }
  const ends = () => { const a = airportById[free.apt]; se.innerHTML = a.ends.map((e) => `<option value="${e.id}">` + t`Bahn ${e.id}` + `, ${Math.round(e.len)} m${e.ils ? ', ' + tr('mit Leitstrahl') : ''}</option>`).join(''); if (!a.ends.find((e) => e.id === free.end)) free.end = a.ends[0].id; se.value = free.end; };
  const sync = () => { for (const b of $('ac-cards').children) b.classList.toggle('on', b.dataset.ac === free.ac); for (const b of st.children) b.classList.toggle('on', b.dataset.t === free.time); sa.value = free.apt; ends(); $('f-start').value = free.start; sw.value = free.wx; $('f-wd-o').textContent = String($('f-wd').value).padStart(3, '0') + '°'; $('f-ws-o').textContent = $('f-ws').value + ' ' + tr('Knoten'); };
  sa.onchange = () => { free.apt = sa.value; free.end = null; sync(); }; se.onchange = () => { free.end = se.value; }; $('f-start').onchange = (e) => { free.start = e.target.value; }; sw.onchange = () => { free.wx = sw.value; $('f-ws').value = WEATHER[free.wx].wind; sync(); };
  $('f-wd').oninput = sync; $('f-ws').oninput = sync; if (free.windDir !== undefined) $('f-wd').value = free.windDir; if (free.windKt !== undefined) $('f-ws').value = free.windKt;
  $('f-go').onclick = () => startFlight({ ...free, windDir: +$('f-wd').value, windKt: +$('f-ws').value, lesson: null });
  sync();
  $('keys-body').innerHTML = KEYS_HTML; walk($('keys-body'));
  // Einstellungen
  const S = G.settings, sb = $('settings-body'); sb.innerHTML = '';
  const range = (label, key, min, max, step, fmt) => { const l = el('label', '', `${label} <output></output>`), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = S[key]; const o = l.querySelector('output'); const up = () => { S[key] = +i.value; o.textContent = fmt(S[key]); G.sound.setVolume(S.volume); save(); }; i.oninput = up; l.appendChild(i); sb.appendChild(l); o.textContent = fmt(S[key]); };
  const check = (label, key, note) => { const l = el('label', 'chk'), i = el('input'); i.type = 'checkbox'; i.checked = S[key]; i.onchange = () => { S[key] = i.checked; input.invert = S.invert; if (G.ac) { G.ac.assist.autoRudder = S.autoRudder; G.ac.assist.autoTrim = S.autoTrim; } save(); }; l.appendChild(i); l.appendChild(el('span', '', `${label}<br><small class="mute">${note}</small>`)); sb.appendChild(l); };
  range('Lautstärke', 'volume', 0, 1, 0.05, (v) => Math.round(v * 100) + ' %'); range('Musik', 'music', 0, 1, 0.05, (v) => (v < 0.05 ? tr('aus') : Math.round(v * 100) + ' %')); { const i = sb.lastChild.querySelector('input'), old = i.oninput; i.oninput = () => { old(); if (S.music >= 0.05) S.musicOn = true; syncMusic(); }; }
  const ql = el('label', '', 'Grafik'), qs = el('select'); qs.innerHTML = '<option value="niedrig">Niedrig (für ältere Rechner)</option><option value="mittel">Mittel</option><option value="hoch">Hoch (scharf, braucht eine gute Grafikkarte)</option>'; walk(qs); qs.value = S.quality; qs.onchange = () => { S.quality = qs.value; G.eco = 0; setLook(); resize(); if (city) city.setQuality(S.quality); save(); }; ql.appendChild(qs); sb.appendChild(ql);
  check('Seitenruder automatisch mitführen', 'autoRudder', 'Hält Kurven sauber. Zum echten Üben ausschalten.');
  check('Trimmung automatisch nachführen', 'autoTrim', 'Das Flugzeug merkt sich die Lage, wenn du die Pfeiltasten loslässt.');
  check('Höhenruder umkehren', 'invert', 'Dann hebt Pfeil nach oben die Nase.');
  check('Flugdaten oben einblenden', 'hud', 'Fahrt, Höhe, Kurs und mehr als Zeile am oberen Rand (Taste H).');
}
function showTab(t) { for (const s of document.querySelectorAll('#menu main section')) s.hidden = s.id !== 'tab-' + t; for (const b of document.querySelectorAll('.navbtn')) b.classList.toggle('on', b.dataset.tab === t); }
function showMenu(tab = 'school') { clearFlight(); G.sound.silence(); G.mode = 'menu'; $('hud').hidden = true; $('pause').hidden = true; $('result').hidden = true; $('mapview').hidden = true; $('menu').hidden = false; if (G.refreshLessons) G.refreshLessons(); showTab(tab); camera.fov = 55; camera.near = 1; camera.updateProjectionMatrix(); }

// ---------- Hauptschleife ----------
let last = performance.now(), menuT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const real = now - last; watchPerf(real); const dt = Math.min(0.05, real / 1000); last = now; G.frame++;
  music.update(Math.min(0.5, real / 1000), G.mode === 'flight' && G.ac && (G.ac.warn.stall || G.ac.warn.overspeed || G.ac.warn.pullUp || G.ac.warn.gear));
  input.invert = G.settings.invert; input.update(dt); tickMsgs(dt);
  if (G.mode === 'flight' && G.ac) {
    const ac = G.ac;
    applyInput(dt);
    for (let i = 0; i < G.timeScale; i++) ac.update(dt, physEnv());
    if (!ac.fm.crashed && ac.fm.out.agl < 260 && city) { const f = ac.fm.pos, b = ac.def.phys.b * 0.42, hd = ac.fm.out.heading * DEG, cx = Math.cos(hd) * b, cz = Math.sin(hd) * b; if (city.hit(f.x, f.y, f.z) || city.hit(f.x + cx, f.y, f.z + cz) || city.hit(f.x - cx, f.y, f.z - cz)) { ac.fm.crashed = 'house'; ac.fm.events.push({ type: 'crash', why: 'house' }); } }
    handleEvents(); school.update(dt * G.timeScale); watchTime(); timeBar();
    if (ac.fm.crashed) { G.crashT += dt; if (G.crashT > 1.4 && !G.resultShown) { G.resultShown = true; crashResult(ac.fm.crashed); } }
    placeModel(); G.model.update(ac, dt, env.night); updateCamera(dt); G.cockpit.update(dt, G.frame, env.day, G.look);
    const p = ac.fm.pos, gy = Math.max(0, groundAt(p.x, p.z)), sh = G.model.shadow, agl = p.y - gy;
    sh.visible = agl < 250 && env.day > 0.3; if (sh.visible) { const sd = env.shared.uSunDir.value, sk = Math.min(agl, 250) / Math.max(sd.y, 0.16); sh.position.set(p.x - sd.x * sk, gy + 0.06, p.z - sd.z * sk); if (agl > 12) sh.position.y = Math.max(0, groundAt(sh.position.x, sh.position.z)) + 0.06; sh.rotation.y = -ac.fm.out.heading * DEG; sh.material.opacity = clamp(1 - agl / 250, 0, 1) * (G.model.glb ? 0.55 : 0.8) * env.day; }
    const S = env.shared, L = G.model.parts; S.uLLInt.value = L.landingOn ? env.night * 1.6 : 0;
    if (L.landingOn) { _v.set(...L.lampPos.landing).applyMatrix4(G.model.root.matrixWorld); S.uLLPos.value.copy(_v); S.uLLDir.value.set(0, -0.12, -1).normalize().applyQuaternion(G.model.root.quaternion); }
    G.sound.update(ac, G.view === 'cockpit', dt); updateHud(dt);
    if (marker.visible) marker.scale.setScalar(1 + 0.15 * Math.sin(now * 0.005));
  } else if (G.mode === 'menu' || G.mode === 'load') {
    menuT += dt; const a = airportById.GCLB, r = 2600, an = menuT * 0.035 + 2.2;
    camera.position.set(a.x + Math.cos(an) * r, 420, a.z + Math.sin(an) * r); camera.lookAt(a.x - 600, 60, a.z - 900);
  }
  if (terrain) { env.update(G.mode === 'pause' || G.mode === 'map' || G.mode === 'result' ? 0 : dt, camera); terrain.update(camera.position, 6); city.update(camera.position, dt); aps.update(dt, camera.position, innerHeight, camera.fov); { const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; env.fwd = { x: -e[8] / l, z: -e[10] / l }; } renderer.shadowMap.enabled = env.shadowOn; renderer.autoClear = true; post.render(scene, camera, dt);
    if (G.cockpit && G.view === 'cockpit' && G.mode !== 'menu') { G.cockpit.light(env, G.model.root.quaternion, G.frame); renderer.shadowMap.enabled = G.settings.quality !== 'niedrig'; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabin, cabCam); renderer.autoClear = true; } }
}

// ---------- Start ----------
async function boot(data) {
  load(data); setLook(); resize(); input.invert = G.settings.invert;
  for (const id of ['loading', 'menu', 'hud', 'mapview', 'pause', 'result']) walk($(id)); $('allgames').href = 'https://spiele.inspiroware.com/' + (LANG === 'en' ? '' : LANG + '/');
  for (const l in LANGS) { const b = document.createElement('button'); b.textContent = LANGS[l]; b.lang = l; b.classList.toggle('on', l === LANG); b.onclick = () => { if (l !== LANG) setLang(l); }; $('langs').appendChild(b); }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ settings: G.settings, progress: G.progress, last: G.last }));
  requestAnimationFrame(frame);
  let n = 0;
  for (const isl of islands) { $('loadtext').textContent = t`Lade ${tr(isl.label)} …`; await loadIslandHeights(isl); n++; $('loadbar').style.width = Math.round((n / (islands.length + 1)) * 100) + '%'; await new Promise((r) => setTimeout(r, 0)); }
  $('loadtext').textContent = tr('Lade Flugzeuge …'); await Promise.all(AIRCRAFT_ORDER.map((id) => loadPlane(id).catch((e) => console.warn('Modell fehlt', id, e))));
  $('loadtext').textContent = tr('Baue Gelände und Flugplätze …'); await new Promise((r) => setTimeout(r, 30));
  terrain = new Terrain(scene, env.shared, renderer); window.__terrain = terrain; env.initWater(terrain.detail);
  for (const isl of islands) terrain.addIsland(isl);
  aps = new AirportScene(scene, renderer, env); city = new City(scene, env); city.setQuality(G.settings.quality); window.__city = city; mapCtx.tiles = buildMapTiles();
  env.hour = 10.5; env.setWeather(WEATHER.heiter, 40, 10);
  $('loadbar').style.width = '100%'; buildMenu(); syncMusic();
  const q = new URLSearchParams(location.search);
  $('loading').hidden = true;
  if (q.get('lesson')) startFlight(lessonCfg(LESSONS.find((l) => l.id === q.get('lesson'))));
  else if (q.get('ac')) startFlight({ ac: q.get('ac'), apt: q.get('apt') || 'GCLP', end: q.get('end') || null, start: q.get('start') || 'runway', time: q.get('time') || 'mittag', wx: q.get('wx') || 'heiter', windDir: 40, windKt: 8, dist: +(q.get('dist') || 5) });
  else showMenu('school');
  window.__ready = true;
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
window.__err = []; addEventListener('error', (e) => window.__err.push(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', (e) => window.__err.push('Promise: ' + (e.reason && e.reason.stack || e.reason)));
const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready((d) => boot(d || {})); else boot((hot && hot.data) || {});
