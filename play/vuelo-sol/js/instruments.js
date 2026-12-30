// Zeichnet alle Instrumente auf kleine Leinwaende, die im Cockpit als Bildflaechen haengen.
// Jede Funktion bekommt (g, w, h, ac, x) : g = 2D-Kontext, ac = Flugzeug, x = Zusatzdaten (Karte, Tageszeit).
import { LANG, tr, fit } from './i18n.js';
import { DEG, clamp, wrap180, wrap360, toMag, NM, KT, FT } from './geo.js';
import { airports, navaids } from './terrainData.js';

const F = 'Arial, Helvetica, sans-serif';
const TAU = Math.PI * 2;
function dial(g, s) {
  g.clearRect(0, 0, s, s);
  const gr = g.createRadialGradient(s / 2, s / 2, s * 0.3, s / 2, s / 2, s / 2); gr.addColorStop(0, '#0c0d0f'); gr.addColorStop(0.93, '#101113'); gr.addColorStop(0.94, '#3c3f44'); gr.addColorStop(1, '#17181a');
  g.fillStyle = gr; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, TAU); g.fill();
}
function ticks(g, s, a0, a1, n, len, lw, col = '#f1f1ee', r = 0.44) {
  g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), sn = Math.sin(a); g.moveTo(s / 2 + c * s * r, s / 2 + sn * s * r); g.lineTo(s / 2 + c * s * (r - len), s / 2 + sn * s * (r - len)); }
  g.stroke();
}
function arc(g, s, a0, a1, col, lw = 0.03, r = 0.425) { g.strokeStyle = col; g.lineWidth = s * lw; g.beginPath(); g.arc(s / 2, s / 2, s * r, a0, a1); g.stroke(); }
function needle(g, s, a, len, w, col = '#f4f4f0', tail = 0.08) {
  g.save(); g.translate(s / 2, s / 2); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-s * tail, -s * w); g.lineTo(s * len, 0); g.lineTo(-s * tail, s * w); g.closePath(); g.fill(); g.restore();
  g.fillStyle = '#2a2c30'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.035, 0, TAU); g.fill();
}
function label(g, t, x, y, px, col = '#f1f1ee', al = 'center', bold = true) { if (LANG !== 'de' && typeof t === 'string') { const q = tr(t); px *= fit(t, q); t = q; } g.font = `${bold ? 'bold ' : ''}${px}px ${F}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); }
function off(g, w, h) { g.fillStyle = '#050607'; g.fillRect(0, 0, w, h); }
const up = -Math.PI / 2;

const OST = tr('O§himmel'), WEST = tr('W§himmel');
export const DRAW = {
  // ---------- Rundinstrumente ----------
  asi(g, s, _h, ac) {
    dial(g, s); const sp = ac.def.speeds, max = ac.def.id === 'pardela' ? 180 : 300, a0 = up + 0.35, a1 = up + TAU - 0.5;
    const A = (v) => a0 + (a1 - a0) * clamp((v - max * 0.1) / (max * 0.9), 0, 1);
    arc(g, s, A(sp.vs0), A(sp.vfe), '#f1f1ee', 0.02, 0.405); arc(g, s, A(sp.vs1), A(sp.vno), '#2fae4a'); arc(g, s, A(sp.vno), A(sp.vne), '#e9c21a'); arc(g, s, A(sp.vne) - 0.01, A(sp.vne) + 0.02, '#e02b20', 0.06, 0.41);
    const step = max > 200 ? 20 : 10;
    for (let v = step * 2; v <= max; v += step) { const a = A(v), big = v % (step * 2) === 0; ticks(g, s, a, a, 0, big ? 0.07 : 0.04, s * 0.012); if (big) label(g, v, s / 2 + Math.cos(a) * s * 0.3, s / 2 + Math.sin(a) * s * 0.3, s * 0.085); }
    label(g, 'FAHRT', s / 2, s * 0.37, s * 0.055, '#b9bcc0'); label(g, 'Knoten', s / 2, s * 0.64, s * 0.05, '#b9bcc0', 'center', false);
    needle(g, s, A(ac.inst.ias), 0.38, 0.022);
  },
  att(g, s, _h, ac) {
    g.clearRect(0, 0, s, s); const pwr = ac.def.type !== 'piston' ? ac.avionics : (ac.powered || ac.eng[0].running);
    g.save(); g.beginPath(); g.arc(s / 2, s / 2, s * 0.47, 0, TAU); g.clip();
    const pitch = pwr ? ac.inst.pitch : 18, bank = pwr ? ac.inst.bank : 28, ppd = s * 0.018;
    g.translate(s / 2, s / 2); g.rotate(-bank * DEG); g.translate(0, pitch * ppd);
    g.fillStyle = '#2f7fd0'; g.fillRect(-s, -s * 2, s * 2, s * 2); g.fillStyle = '#7a5230'; g.fillRect(-s, 0, s * 2, s * 2);
    g.strokeStyle = '#fff'; g.lineWidth = s * 0.008; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0);
    for (let p = -30; p <= 30; p += 5) { if (!p) continue; const w = p % 10 ? s * 0.05 : s * 0.11; g.moveTo(-w, -p * ppd); g.lineTo(w, -p * ppd); }
    g.stroke(); for (const p of [-20, -10, 10, 20]) { label(g, Math.abs(p), -s * 0.16, -p * ppd, s * 0.05); label(g, Math.abs(p), s * 0.16, -p * ppd, s * 0.05); }
    g.restore();
    g.save(); g.translate(s / 2, s / 2); g.rotate(-bank * DEG); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -s * 0.42); g.lineTo(-s * 0.03, -s * 0.36); g.lineTo(s * 0.03, -s * 0.36); g.fill(); g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = s * 0.01; for (const a of [-60, -30, -20, -10, 0, 10, 20, 30, 60]) { const r = (a - 90) * DEG, l = a % 30 ? 0.03 : 0.055; g.beginPath(); g.moveTo(s / 2 + Math.cos(r) * s * 0.47, s / 2 + Math.sin(r) * s * 0.47); g.lineTo(s / 2 + Math.cos(r) * s * (0.47 - l), s / 2 + Math.sin(r) * s * (0.47 - l)); g.stroke(); }
    g.strokeStyle = '#f5a800'; g.lineWidth = s * 0.022; g.beginPath(); g.moveTo(s * 0.2, s / 2); g.lineTo(s * 0.4, s / 2); g.lineTo(s * 0.4, s * 0.54); g.moveTo(s * 0.8, s / 2); g.lineTo(s * 0.6, s / 2); g.lineTo(s * 0.6, s * 0.54); g.stroke();
    g.fillStyle = '#f5a800'; g.fillRect(s / 2 - s * 0.012, s / 2 - s * 0.012, s * 0.024, s * 0.024);
    g.strokeStyle = '#2b2d31'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(s / 2, s / 2, s * 0.47, 0, TAU); g.stroke();
  },
  alt(g, s, _h, ac) {
    dial(g, s); ticks(g, s, up, up + TAU, 50, 0.035, s * 0.008); ticks(g, s, up, up + TAU, 10, 0.07, s * 0.014);
    for (let i = 0; i < 10; i++) { const a = up + i / 10 * TAU; label(g, i, s / 2 + Math.cos(a) * s * 0.31, s / 2 + Math.sin(a) * s * 0.31, s * 0.1); }
    label(g, 'HÖHE', s / 2, s * 0.3, s * 0.05, '#b9bcc0'); label(g, 'Fuß', s / 2, s * 0.37, s * 0.045, '#b9bcc0', 'center', false);
    g.fillStyle = '#0a0a0a'; g.fillRect(s * 0.62, s * 0.455, s * 0.2, s * 0.09); g.strokeStyle = '#666'; g.lineWidth = 1; g.strokeRect(s * 0.62, s * 0.455, s * 0.2, s * 0.09); label(g, Math.round(ac.baro), s * 0.72, s * 0.5, s * 0.06);
    const a = Math.max(0, ac.inst.alt);
    needle(g, s, up + (a / 100000) * TAU, 0.16, 0.03, '#f1f1ee', 0.02); needle(g, s, up + (a / 10000) * TAU, 0.24, 0.035, '#f1f1ee', 0.03); needle(g, s, up + ((a % 1000) / 1000) * TAU, 0.4, 0.018);
  },
  turn(g, s, _h, ac) {
    dial(g, s); const on = ac.powered;
    for (const a of [-1, 1]) { ticks(g, s, up + a * (Math.PI / 2), up + a * (Math.PI / 2), 0, 0.07, s * 0.02); ticks(g, s, up + a * (Math.PI / 2 + 0.35), up + a * (Math.PI / 2 + 0.35), 0, 0.07, s * 0.02); }
    label(g, 'L', s * 0.16, s * 0.66, s * 0.07); label(g, 'R', s * 0.84, s * 0.66, s * 0.07); label(g, '2 MIN', s / 2, s * 0.9, s * 0.05, '#b9bcc0'); label(g, 'KURVE', s / 2, s * 0.24, s * 0.05, '#b9bcc0');
    const tr = on ? clamp(ac.inst.turn / 3, -1.6, 1.6) * 0.35 : 0;
    g.save(); g.translate(s / 2, s / 2); g.rotate(tr); g.fillStyle = '#f1f1ee'; g.fillRect(-s * 0.33, -s * 0.012, s * 0.66, s * 0.024); g.beginPath(); g.arc(0, 0, s * 0.05, 0, TAU); g.fill(); g.fillRect(-s * 0.012, -s * 0.11, s * 0.024, s * 0.1); g.restore();
    g.fillStyle = '#d8d8d2'; g.beginPath(); g.roundRect(s * 0.25, s * 0.7, s * 0.5, s * 0.09, s * 0.045); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(s / 2 - clamp(ac.inst.slip * 3.2, -1, 1) * s * 0.2, s * 0.745, s * 0.04, 0, TAU); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(s * 0.45, s * 0.7); g.lineTo(s * 0.45, s * 0.79); g.moveTo(s * 0.55, s * 0.7); g.lineTo(s * 0.55, s * 0.79); g.stroke();
    if (!on) { g.fillStyle = '#d0211c'; g.fillRect(s * 0.62, s * 0.34, s * 0.14, s * 0.06); }
  },
  dg(g, s, _h, ac) {
    dial(g, s); const hdg = ac.inst.hdg;
    g.save(); g.translate(s / 2, s / 2); g.rotate(-hdg * DEG);
    for (let d = 0; d < 360; d += 5) { const a = (d - 90) * DEG, l = d % 10 ? 0.04 : 0.07; g.strokeStyle = '#f1f1ee'; g.lineWidth = s * 0.008; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.44, Math.sin(a) * s * 0.44); g.lineTo(Math.cos(a) * s * (0.44 - l), Math.sin(a) * s * (0.44 - l)); g.stroke(); }
    for (let d = 0; d < 360; d += 30) { g.save(); g.rotate(d * DEG); label(g, d === 0 ? 'N' : d === 90 ? OST : d === 180 ? 'S' : d === 270 ? WEST : d / 10, 0, -s * 0.3, s * 0.09); g.restore(); }
    g.save(); g.rotate(ac.ap.hdg * DEG); g.fillStyle = '#f08a00'; g.fillRect(-s * 0.04, -s * 0.46, s * 0.08, s * 0.045); g.restore();
    g.restore();
    g.strokeStyle = '#f5a800'; g.lineWidth = s * 0.014; g.beginPath(); g.moveTo(s / 2, s * 0.3); g.lineTo(s / 2, s * 0.7); g.moveTo(s * 0.36, s * 0.47); g.lineTo(s * 0.64, s * 0.47); g.moveTo(s * 0.44, s * 0.66); g.lineTo(s * 0.56, s * 0.66); g.stroke();
    g.fillStyle = '#f5a800'; g.beginPath(); g.moveTo(s / 2, s * 0.045); g.lineTo(s * 0.47, 0); g.lineTo(s * 0.53, 0); g.fill();
  },
  vsi(g, s, _h, ac) {
    dial(g, s); const A = (v) => Math.PI + clamp(v, -2000, 2000) / 2000 * (Math.PI * 0.86);
    for (let v = -2000; v <= 2000; v += 100) { const a = A(v), big = v % 500 === 0; ticks(g, s, a, a, 0, big ? 0.07 : 0.035, s * (big ? 0.014 : 0.008)); if (big && Math.abs(v) < 2000) label(g, Math.abs(v) / 100, s / 2 + Math.cos(a) * s * 0.3, s / 2 + Math.sin(a) * s * 0.3, s * 0.085); }
    label(g, '20', s * 0.8, s * 0.5, s * 0.085); label(g, 'STEIGEN', s * 0.5, s * 0.3, s * 0.045, '#b9bcc0'); label(g, 'SINKEN', s * 0.5, s * 0.7, s * 0.045, '#b9bcc0'); label(g, 'x100 Fuß/min', s * 0.56, s * 0.58, s * 0.04, '#b9bcc0', 'center', false);
    needle(g, s, A(ac.inst.vs), 0.38, 0.02);
  },
  rpm(g, s, _h, ac) {
    dial(g, s); const a0 = up - 2.2, a1 = up + 2.2, A = (v) => a0 + (a1 - a0) * clamp(v / 3000, 0, 1);
    arc(g, s, A(2100), A(2700), '#2fae4a'); arc(g, s, A(2700) - 0.01, A(2700) + 0.03, '#e02b20', 0.06, 0.41);
    for (let v = 0; v <= 3000; v += 100) { const a = A(v), big = v % 500 === 0; ticks(g, s, a, a, 0, big ? 0.07 : 0.035, s * (big ? 0.014 : 0.008)); if (big) label(g, v / 100, s / 2 + Math.cos(a) * s * 0.31, s / 2 + Math.sin(a) * s * 0.31, s * 0.085); }
    label(g, 'DREHZAHL', s / 2, s * 0.68, s * 0.05, '#b9bcc0'); label(g, 'x100 /min', s / 2, s * 0.75, s * 0.042, '#b9bcc0', 'center', false);
    needle(g, s, A(ac.eng[0].n), 0.38, 0.02);
  },
  cdi(g, s, _h, ac) {
    dial(g, s); const n = ac.nav;
    label(g, 'LANDEKURS', s / 2, s * 0.14, s * 0.05, '#b9bcc0');
    g.fillStyle = '#f1f1ee'; for (let i = -2; i <= 2; i++) { if (!i) continue; g.beginPath(); g.arc(s / 2 + i * s * 0.09, s / 2, s * 0.012, 0, TAU); g.fill(); g.beginPath(); g.arc(s / 2, s / 2 + i * s * 0.09, s * 0.012, 0, TAU); g.fill(); }
    g.strokeStyle = '#f1f1ee'; g.lineWidth = s * 0.008; g.beginPath(); g.arc(s / 2, s / 2, s * 0.03, 0, TAU); g.stroke();
    if (n.valid) { g.fillStyle = '#f1f1ee'; g.fillRect(s / 2 - clamp(n.locDev / 2.5, -1, 1) * s * 0.225 - s * 0.008, s * 0.22, s * 0.016, s * 0.56); } else { g.fillStyle = '#d0211c'; g.fillRect(s * 0.3, s * 0.24, s * 0.16, s * 0.06); label(g, 'AUS', s * 0.38, s * 0.27, s * 0.045); }
    if (n.gsValid) { g.fillStyle = '#f1f1ee'; g.fillRect(s * 0.22, s / 2 + clamp(n.gsDev / 0.7, -1, 1) * s * 0.225 - s * 0.008, s * 0.56, s * 0.016); } else { g.fillStyle = '#d0211c'; g.fillRect(s * 0.7, s * 0.4, s * 0.06, s * 0.16); }
    if (n.target) label(g, n.target.apt.id + ' ' + n.target.id, s / 2, s * 0.86, s * 0.055, '#7fd6ff');
  },
  // ---------- Kleine Anzeigen ----------
  engcluster(g, w, h, ac) {
    off(g, w, h); const e = ac.eng[0], cap = ac.def.fuel.cap * ac.def.fuel.dens;
    const bar = (i, name, v, lo, hi, g0, g1, txt) => {
      const x = w * (0.08 + i * 0.185), bw = w * 0.1, y0 = h * 0.2, bh = h * 0.56;
      g.fillStyle = '#1b1d20'; g.fillRect(x, y0, bw, bh); g.fillStyle = '#1e7a36'; g.fillRect(x, y0 + bh * (1 - (g1 - lo) / (hi - lo)), bw * 0.25, bh * (g1 - g0) / (hi - lo));
      const k = clamp((v - lo) / (hi - lo), 0, 1); g.fillStyle = '#f1f1ee'; g.fillRect(x, y0 + bh * (1 - k) - 2, bw, 4);
      label(g, name, x + bw / 2, h * 0.1, h * 0.075, '#b9bcc0'); label(g, txt, x + bw / 2, h * 0.9, h * 0.085);
    };
    const on = ac.powered;
    bar(0, 'TANK L', on ? ac.fuel / 2 : 0, 0, cap / 2, cap * 0.05, cap / 2, on ? Math.round(ac.fuel / 2 / ac.def.fuel.dens) : '0');
    bar(1, 'TANK R', on ? ac.fuel / 2 : 0, 0, cap / 2, cap * 0.05, cap / 2, on ? Math.round(ac.fuel / 2 / ac.def.fuel.dens) : '0');
    bar(2, 'ÖL °C', e.oilT, 20, 130, 60, 110, Math.round(e.oilT)); bar(3, 'ÖL psi', e.oilP, 0, 100, 30, 80, Math.round(e.oilP)); bar(4, 'VOLT', ac.bus, 0, 32, 24, 29, ac.bus.toFixed(1));
  },
  annun(g, w, h, ac) {
    off(g, w, h); const e = ac.eng[0], W = ac.warn, blink = (ac.time % 0.6) < 0.35;
    const items = ac.def.type === 'piston'
      ? [['ÖLDRUCK', ac.powered && e.oilP < 20, '#e02b20'], ['GENERATOR', ac.warn.lowVolt, '#e9a01a'], ['KRAFTSTOFF', ac.powered && W.lowFuel, '#e9a01a'], ['ÜBERZIEHEN', W.stall && blink, '#e02b20'], ['AUTOPILOT', ac.ap.on, '#2fae4a'], ['PARKBREMSE', ac.powered && ac.ctl.parkBrake, '#e9a01a']]
      : [['ÖLDRUCK', ac.powered && ac.eng.some((q) => q.oilP < 20), '#e02b20'], ['GENERATOR', ac.warn.lowVolt, '#e9a01a'], ['KRAFTSTOFF', ac.powered && W.lowFuel, '#e9a01a'], ['ÜBERZIEHEN', W.stall && blink, '#e02b20'], ['FAHRWERK', W.gear && blink, '#e02b20'], ['PARKBREMSE', ac.powered && ac.ctl.parkBrake, '#e9a01a']];
    const n = items.length, cw = w / n;
    items.forEach(([t, on, col], i) => { g.fillStyle = on ? col : '#17181a'; g.fillRect(i * cw + 2, 2, cw - 4, h - 4); label(g, t, i * cw + cw / 2, h / 2, h * 0.34, on ? '#111' : '#3a3c40'); });
  },
  apdisp(g, w, h, ac) {
    off(g, w, h); if (!ac.avionics) return; const ap = ac.ap, col = '#ff8a1a';
    label(g, ap.on ? 'AP EIN' : 'AP AUS', w * 0.02, h * 0.28, h * 0.3, ap.on ? '#44e36b' : '#777', 'left');
    label(g, ap.on ? (ap.lat === 'LOC' ? 'LOC' : ap.lat === 'NAV' ? 'NAV' : 'KURS') + (ap.apr && ap.lat !== 'LOC' ? ' +ANFL' : '') : '', w * 0.02, h * 0.74, h * 0.28, '#44e36b', 'left');
    label(g, ap.on ? (ap.vert === 'GS' ? 'GLEITWEG' : ap.vert === 'ALT' ? 'HÖHE' : ap.vert === 'VS' ? 'STEIG' : '') : '', w * 0.3, h * 0.74, h * 0.28, '#44e36b', 'left');
    label(g, 'KURS ' + String(Math.round(wrap360(ap.hdg))).padStart(3, '0'), w * 0.36, h * 0.28, h * 0.3, col, 'left');
    label(g, 'HÖHE ' + ap.alt, w * 0.62, h * 0.28, h * 0.3, col, 'left'); label(g, 'V/S ' + (ap.vs > 0 ? '+' : '') + ap.vs, w * 0.62, h * 0.74, h * 0.3, col, 'left');
  },
  fcu(g, w, h, ac) {
    off(g, w, h); if (!ac.powered) return; const ap = ac.ap, col = '#ffb000', seg = (t, v, x) => { label(g, t, x, h * 0.22, h * 0.2, '#c9c9c0', 'left', false); label(g, v, x, h * 0.64, h * 0.46, col, 'left'); };
    seg('FAHRT', String(ap.spd).padStart(3, '0'), w * 0.04); seg('KURS', String(Math.round(wrap360(ap.hdg))).padStart(3, '0'), w * 0.29); seg('HÖHE', String(ap.alt).padStart(5, '0'), w * 0.53); seg('V/S', (ap.vs >= 0 ? '+' : '') + ap.vs, w * 0.8);
  },
  gps(g, w, h, ac, x) {
    off(g, w, h); if (!ac.avionics) return;
    drawMap(g, 0, 0, w, h * 0.8, ac, x, 12 * NM, false);
    g.fillStyle = '#0b1622'; g.fillRect(0, h * 0.8, w, h * 0.2); const n = ac.nav;
    if (n.target) { label(g, 'ZIEL ' + n.target.apt.id + ' ' + n.target.id, w * 0.03, h * 0.9, h * 0.085, '#e04fd8', 'left'); label(g, (n.dist / NM).toFixed(1) + ' NM', w * 0.52, h * 0.9, h * 0.085, '#fff', 'left'); label(g, 'KURS ' + String(Math.round(toMag(n.brg))).padStart(3, '0'), w * 0.97, h * 0.9, h * 0.085, '#fff', 'right'); }
    else label(g, 'kein Ziel gewählt (Taste M)', w * 0.03, h * 0.9, h * 0.08, '#9aa', 'left', false);
  },
  // ---------- Glascockpit ----------
  pfd(g, w, h, ac) {
    off(g, w, h); if (!ac.avionics) return;
    const I = ac.inst, cx = w * 0.46, cy = h * 0.42, aw = w * 0.52, ah = h * 0.5, ppd = ah / 44, sp = ac.def.speeds, ap = ac.ap;
    g.save(); g.beginPath(); g.roundRect(cx - aw / 2, cy - ah / 2, aw, ah, w * 0.03); g.clip();
    g.translate(cx, cy); g.rotate(-I.bank * DEG); g.translate(0, I.pitch * ppd);
    g.fillStyle = '#2b78c8'; g.fillRect(-w, -h * 2, w * 2, h * 2); g.fillStyle = '#7c5228'; g.fillRect(-w, 0, w * 2, h * 2);
    g.strokeStyle = '#fff'; g.lineWidth = w * 0.005; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0);
    for (let p = -30; p <= 30; p += 2.5) { if (!p) continue; const l = p % 10 === 0 ? aw * 0.16 : p % 5 === 0 ? aw * 0.08 : aw * 0.04; g.moveTo(-l, -p * ppd); g.lineTo(l, -p * ppd); }
    g.stroke(); for (const p of [-20, -10, 10, 20]) { label(g, Math.abs(p), -aw * 0.22, -p * ppd, w * 0.035); label(g, Math.abs(p), aw * 0.22, -p * ppd, w * 0.035); }
    g.restore();
    g.save(); g.translate(cx, cy); g.strokeStyle = '#fff'; g.lineWidth = w * 0.005;
    for (const a of [-45, -30, -20, -10, 10, 20, 30, 45]) { const r = (a - 90) * DEG; g.beginPath(); g.moveTo(Math.cos(r) * ah * 0.47, Math.sin(r) * ah * 0.47); g.lineTo(Math.cos(r) * ah * 0.43, Math.sin(r) * ah * 0.43); g.stroke(); }
    g.rotate(-I.bank * DEG); g.fillStyle = '#ffd400'; g.beginPath(); g.moveTo(0, -ah * 0.43); g.lineTo(-w * 0.018, -ah * 0.38); g.lineTo(w * 0.018, -ah * 0.38); g.fill();
    g.fillRect(-w * 0.03 - clamp(I.slip * 3, -1, 1) * w * 0.04, -ah * 0.37, w * 0.06, h * 0.012); g.restore();
    g.strokeStyle = '#ffd400'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(cx - aw * 0.36, cy); g.lineTo(cx - aw * 0.16, cy); g.lineTo(cx - aw * 0.16, cy + h * 0.025); g.moveTo(cx + aw * 0.36, cy); g.lineTo(cx + aw * 0.16, cy); g.lineTo(cx + aw * 0.16, cy + h * 0.025); g.stroke(); g.fillStyle = '#ffd400'; g.fillRect(cx - w * 0.008, cy - w * 0.008, w * 0.016, w * 0.016);
    // Fahrtband
    const tx = w * 0.03, tw = w * 0.13, ty = cy - ah / 2, th = ah, pk = th / 80;
    g.fillStyle = '#3a3f45'; g.fillRect(tx, ty, tw, th); g.save(); g.beginPath(); g.rect(tx, ty, tw + w * 0.02, th); g.clip();
    const fl = Math.round(ac.ctl.flapPos), vs = fl >= ac.def.phys.flaps.length - 1 ? sp.vs0 : sp.vs1 - (sp.vs1 - sp.vs0) * fl / (ac.def.phys.flaps.length - 1);
    g.fillStyle = '#d0211c'; g.fillRect(tx + tw, cy + (I.ias - vs) * pk, w * 0.012, th); g.fillStyle = '#e9a01a'; g.fillRect(tx + tw, cy + (I.ias - vs * 1.2) * pk, w * 0.012, vs * 0.2 * pk);
    g.fillStyle = '#d0211c'; g.fillRect(tx + tw, cy + (I.ias - sp.vne) * pk - th, w * 0.012, th);
    for (let v = Math.floor((I.ias - 45) / 10) * 10; v < I.ias + 45; v += 10) { if (v < 0) continue; const y = cy + (I.ias - v) * pk; g.fillStyle = '#fff'; g.fillRect(tx + tw - w * 0.025, y - 1, w * 0.025, 2); if (v % 20 === 0) label(g, v, tx + tw * 0.42, y, w * 0.038); }
    if (ap.athr || ac.def.type === 'jet') { const y = cy + (I.ias - ap.spd) * pk; g.fillStyle = '#35d7ff'; g.beginPath(); g.moveTo(tx + tw, y); g.lineTo(tx + tw + w * 0.02, y - h * 0.015); g.lineTo(tx + tw + w * 0.02, y + h * 0.015); g.fill(); }
    g.restore(); g.fillStyle = '#000'; g.fillRect(tx - 2, cy - h * 0.035, tw * 0.9, h * 0.07); g.strokeStyle = '#ffd400'; g.lineWidth = 2; g.strokeRect(tx - 2, cy - h * 0.035, tw * 0.9, h * 0.07); label(g, Math.round(I.ias), tx + tw * 0.42, cy, w * 0.05);
    // Hoehenband
    const ax = w * 0.76, aw2 = w * 0.15, pa = th / 900;
    g.fillStyle = '#3a3f45'; g.fillRect(ax, ty, aw2, th); g.save(); g.beginPath(); g.rect(ax - w * 0.02, ty, aw2 + w * 0.02, th); g.clip();
    for (let v = Math.floor((I.alt - 500) / 100) * 100; v < I.alt + 500; v += 100) { const y = cy + (I.alt - v) * pa; g.fillStyle = '#fff'; g.fillRect(ax, y - 1, w * 0.02, 2); if (v % 200 === 0) label(g, v, ax + aw2 * 0.56, y, w * 0.032); }
    { const y = cy + clamp(I.alt - ap.alt, -450, 450) * pa; g.strokeStyle = '#35d7ff'; g.lineWidth = 3; g.strokeRect(ax - w * 0.012, y - h * 0.03, w * 0.012, h * 0.06); }
    g.restore(); g.fillStyle = '#000'; g.fillRect(ax + w * 0.01, cy - h * 0.035, aw2 * 0.95, h * 0.07); g.strokeStyle = '#ffd400'; g.strokeRect(ax + w * 0.01, cy - h * 0.035, aw2 * 0.95, h * 0.07); label(g, Math.round(I.alt / 10) * 10, ax + aw2 * 0.55, cy, w * 0.043);
    label(g, ap.alt, ax + aw2 / 2, ty - h * 0.03, w * 0.038, '#35d7ff'); label(g, 'QNH ' + Math.round(ac.baro), ax + aw2 / 2, ty + th + h * 0.03, w * 0.032, '#35d7ff');
    // Steigen und Sinken
    const vx = w * 0.935; g.fillStyle = '#3a3f45'; g.fillRect(vx, cy - ah * 0.4, w * 0.05, ah * 0.8); const vy = cy - clamp(I.vs, -2500, 2500) / 2500 * ah * 0.38;
    g.strokeStyle = '#fff'; g.lineWidth = 1; for (const v of [-2, -1, 0, 1, 2]) { g.beginPath(); g.moveTo(vx, cy - v * ah * 0.152); g.lineTo(vx + w * 0.015, cy - v * ah * 0.152); g.stroke(); }
    g.strokeStyle = '#44e36b'; g.lineWidth = w * 0.008; g.beginPath(); g.moveTo(vx + w * 0.05, cy); g.lineTo(vx + w * 0.005, vy); g.stroke(); if (Math.abs(I.vs) > 150) label(g, Math.round(I.vs / 100), vx + w * 0.03, vy + (I.vs > 0 ? -1 : 1) * h * 0.03, w * 0.03, '#44e36b');
    // Betriebsarten oben
    g.fillStyle = '#0d0f12'; g.fillRect(0, 0, w, h * 0.105); g.strokeStyle = '#555'; g.lineWidth = 1; for (const q of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(w * q, 0); g.lineTo(w * q, h * 0.105); g.stroke(); }
    const fm = (t, i, c = '#44e36b') => label(g, t, w * (0.125 + i * 0.25), h * 0.052, w * 0.04, c);
    if (ap.athr) fm('FAHRT', 0); if (ap.on) { fm(ap.vert === 'GS' ? 'GLEITWEG' : ap.vert === 'ALT' ? 'HÖHE' : ap.vert === 'VS' ? 'V/S ' + ap.vs : '', 1); fm(ap.lat === 'LOC' ? 'LANDEKURS' : ap.lat === 'NAV' ? 'NAV' : 'KURS', 2); }
    if (ap.apr && ap.lat !== 'LOC') label(g, 'ANFLUG bereit', w * 0.625, h * 0.088, w * 0.026, '#35d7ff');
    fm(ap.on ? 'AP' : '', 3, '#fff'); if (ap.athr) label(g, 'A/THR', w * 0.875, h * 0.085, w * 0.028, '#fff');
    // Landekurs und Gleitweg
    const n = ac.nav;
    if (n.valid) { const y = cy + ah / 2 + h * 0.035; g.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) if (i) { g.beginPath(); g.arc(cx + i * aw * 0.11, y, w * 0.006, 0, TAU); g.fill(); } const d = clamp(n.locDev / 2.5, -1, 1) * aw * 0.275; g.fillStyle = '#e04fd8'; g.beginPath(); g.moveTo(cx - d, y - h * 0.018); g.lineTo(cx - d + w * 0.018, y); g.lineTo(cx - d, y + h * 0.018); g.lineTo(cx - d - w * 0.018, y); g.fill(); }
    if (n.gsValid) { const x0 = ax - w * 0.035; g.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) if (i) { g.beginPath(); g.arc(x0, cy + i * ah * 0.16, w * 0.006, 0, TAU); g.fill(); } const d = clamp(n.gsDev / 0.7, -1, 1) * ah * 0.4; g.fillStyle = '#e04fd8'; g.beginPath(); g.moveTo(x0, cy + d - h * 0.02); g.lineTo(x0 + w * 0.014, cy + d); g.lineTo(x0, cy + d + h * 0.02); g.lineTo(x0 - w * 0.014, cy + d); g.fill(); }
    if (I.agl < 2500) label(g, Math.round(I.agl / (I.agl < 50 ? 1 : 10)) * (I.agl < 50 ? 1 : 10), cx, cy + ah * 0.42, w * 0.045, I.agl < 400 ? '#ffb000' : '#44e36b');
    if (ac.warn.stall) label(g, 'ÜBERZIEHEN', cx, cy - ah * 0.2, w * 0.06, '#ff3b30'); if (ac.warn.overspeed) label(g, 'ZU SCHNELL', cx, cy - ah * 0.2, w * 0.06, '#ff3b30');
    // Kursrose unten
    const hy = h * 1.08, hr = h * 0.33; g.save(); g.beginPath(); g.rect(0, h * 0.74, w, h * 0.26); g.clip(); g.fillStyle = '#3a3f45'; g.beginPath(); g.arc(cx, hy, hr, 0, TAU); g.fill();
    g.translate(cx, hy); g.rotate(-I.hdg * DEG);
    for (let d = 0; d < 360; d += 10) { g.save(); g.rotate(d * DEG); g.fillStyle = '#fff'; g.fillRect(-1, -hr, 2, d % 30 ? h * 0.018 : h * 0.03); if (d % 30 === 0) label(g, d === 0 ? 'N' : d === 90 ? OST : d === 180 ? 'S' : d === 270 ? WEST : d / 10, 0, -hr + h * 0.055, w * 0.036); g.restore(); }
    g.rotate(ap.hdg * DEG); g.fillStyle = '#35d7ff'; g.fillRect(-w * 0.02, -hr - 2, w * 0.04, h * 0.02); g.restore();
    g.fillStyle = '#ffd400'; g.beginPath(); g.moveTo(cx, h * 0.765); g.lineTo(cx - w * 0.015, h * 0.74); g.lineTo(cx + w * 0.015, h * 0.74); g.fill(); label(g, String(Math.round(wrap360(I.hdg))).padStart(3, '0') + '°', cx, h * 0.955, w * 0.04);
    if (ac.def.type === 'jet') label(g, 'M ' + I.mach.toFixed(2), tx + tw / 2, ty + th + h * 0.03, w * 0.032, '#44e36b');
  },
  nd(g, w, h, ac, x) {
    off(g, w, h); if (!ac.avionics) return;
    drawMap(g, 0, 0, w, h, ac, x, (x && x.ndRange ? x.ndRange : 20) * NM, true);
    const I = ac.inst, n = ac.nav, e = ac.env;
    label(g, 'GS ' + Math.round(I.gs), w * 0.03, h * 0.045, w * 0.04, '#44e36b', 'left'); label(g, 'TAS ' + Math.round(I.tas), w * 0.25, h * 0.045, w * 0.04, '#44e36b', 'left');
    if (e) { const wd = Math.round(wrap360(toMag(Math.atan2(-e.wind.x, e.wind.z) / DEG))), ws = Math.round(Math.hypot(e.wind.x, e.wind.z) / KT); label(g, String(wd).padStart(3, '0') + '° / ' + ws, w * 0.03, h * 0.1, w * 0.036, '#44e36b', 'left'); }
    if (n.target) { label(g, n.target.apt.id + ' ' + n.target.id, w * 0.97, h * 0.045, w * 0.04, '#e04fd8', 'right'); label(g, (n.dist / NM).toFixed(1) + ' NM', w * 0.97, h * 0.1, w * 0.036, '#44e36b', 'right'); }
  },
  eis(g, w, h, ac) {      // Triebwerksanzeige Turboprop
    off(g, w, h); if (!ac.avionics) return;
    const c = ac.ctl, cap = ac.def.fuel.cap;
    const gauge = (cx, cy, r, v, max, red, name, txt, col = '#44e36b') => {
      g.strokeStyle = '#555'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
      g.strokeStyle = '#d0211c'; g.beginPath(); g.arc(cx, cy, r, Math.PI * (0.75 + 1.5 * red / max), Math.PI * 2.25); g.stroke();
      const a = Math.PI * (0.75 + 1.5 * clamp(v / max, 0, 1)); g.strokeStyle = v > red ? '#ff3b30' : col; g.lineWidth = r * 0.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95); g.stroke();
      label(g, txt, cx, cy + r * 0.62, r * 0.48, v > red ? '#ff3b30' : '#fff'); label(g, name, cx, cy - r * 1.28, r * 0.36, '#9fd3ff');
    };
    ac.eng.forEach((e, i) => { const cx = w * (0.28 + i * 0.44); gauge(cx, h * 0.172, w * 0.143, e.pf * 100, 110, 100, 'LEISTUNG %', Math.round(e.pf * 100)); gauge(cx, h * 0.41, w * 0.12, e.temp, 900, 800, 'TEMP °C', Math.round(e.temp)); gauge(cx, h * 0.6, w * 0.1, e.n, 105, 101, 'KERN %', Math.round(e.n)); label(g, 'PROP ' + Math.round(e.n1), cx, h * 0.72, w * 0.05, '#fff'); });
    label(g, 'KRAFTSTOFF ' + Math.round(ac.fuel) + ' kg', w / 2, h * 0.79, w * 0.052, ac.warn.lowFuel ? '#ffb000' : '#fff');
    label(g, 'KLAPPEN ' + ['EIN', '15°', '35°'][Math.round(c.flapPos)] + (Math.abs(c.flapPos - Math.round(c.flapPos)) > 0.05 ? ' …' : ''), w * 0.03, h * 0.86, w * 0.05, '#fff', 'left');
    label(g, 'TRIMM ' + (c.trim >= 0 ? '+' : '') + Math.round(c.trim * 100), w * 0.97, h * 0.86, w * 0.05, '#fff', 'right');
    const gp = c.gearPos; for (let i = 0; i < 3; i++) { const x0 = w * (0.3 + i * 0.2), col = gp === 1 ? '#44e36b' : gp === 0 ? '#333' : '#ff3b30'; g.fillStyle = col; g.beginPath(); g.arc(x0, h * 0.945, w * 0.035, 0, TAU); g.fill(); }
    label(g, 'FAHRWERK', w * 0.03, h * 0.945, w * 0.04, '#9fd3ff', 'left');
  },
  ewd(g, w, h, ac) {      // Triebwerks- und Meldeanzeige Jet
    off(g, w, h); if (!ac.powered) return;
    const c = ac.ctl, W = ac.warn;
    ac.eng.forEach((e, i) => {
      const cx = w * (0.26 + i * 0.3), cy = h * 0.2, r = w * 0.11;
      g.strokeStyle = '#ddd'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.8, Math.PI * 2.1); g.stroke(); g.strokeStyle = '#d0211c'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, Math.PI * 2.0, Math.PI * 2.1); g.stroke();
      const a = Math.PI * (0.8 + 1.2 * clamp(e.n1 / 104, 0, 1)); g.strokeStyle = '#44e36b'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
      g.fillStyle = '#000'; g.fillRect(cx - r * 0.1, cy + r * 0.15, r * 1.05, r * 0.5); g.strokeStyle = '#888'; g.lineWidth = 1; g.strokeRect(cx - r * 0.1, cy + r * 0.15, r * 1.05, r * 0.5); label(g, e.n1.toFixed(1), cx + r * 0.42, cy + r * 0.41, r * 0.42, '#44e36b');
      label(g, Math.round(e.temp), cx, h * 0.42, w * 0.05, '#44e36b'); label(g, e.n.toFixed(1), cx, h * 0.5, w * 0.05, '#44e36b'); label(g, Math.round(e.ff * 3600), cx, h * 0.58, w * 0.05, '#44e36b');
      if (e.rev > 0.5) label(g, 'REV', cx, cy - r * 0.35, r * 0.4, '#44e36b');
    });
    label(g, 'N1 %', w * 0.41, h * 0.12, w * 0.04, '#fff'); label(g, 'EGT °C', w * 0.41, h * 0.42, w * 0.036, '#fff'); label(g, 'N2 %', w * 0.41, h * 0.5, w * 0.036, '#fff'); label(g, 'kg/h', w * 0.41, h * 0.58, w * 0.036, '#fff');
    label(g, 'KRAFTSTOFF', w * 0.72, h * 0.12, w * 0.036, '#fff', 'left'); label(g, Math.round(ac.fuel) + ' kg', w * 0.72, h * 0.18, w * 0.05, '#44e36b', 'left');
    label(g, 'KLAPPEN', w * 0.72, h * 0.3, w * 0.036, '#fff', 'left'); label(g, ['0', '1', '2', '3', 'VOLL'][Math.round(c.flapPos)], w * 0.72, h * 0.36, w * 0.055, Math.abs(c.flapPos - c.flapIdx) > 0.05 ? '#35d7ff' : '#44e36b', 'left');
    label(g, 'FAHRWERK', w * 0.72, h * 0.47, w * 0.036, '#fff', 'left'); for (let i = 0; i < 3; i++) { g.fillStyle = c.gearPos === 1 ? '#44e36b' : c.gearPos === 0 ? '#333' : '#ff3b30'; g.beginPath(); g.moveTo(w * (0.74 + i * 0.08), h * 0.51); g.lineTo(w * (0.78 + i * 0.08), h * 0.51); g.lineTo(w * (0.76 + i * 0.08), h * 0.56); g.fill(); }
    g.strokeStyle = '#777'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, h * 0.65); g.lineTo(w, h * 0.65); g.stroke();
    const msg = [];
    if (W.stall) msg.push(['ÜBERZIEHEN', '#ff3b30']); if (W.overspeed) msg.push(['ZU SCHNELL', '#ff3b30']); if (W.pullUp) msg.push(['HOCHZIEHEN', '#ff3b30']); if (W.gear) msg.push(['FAHRWERK NICHT AUS', '#ff3b30']); if (W.flapSpeed) msg.push(['KLAPPEN: ZU SCHNELL', '#ffb000']);
    if (W.lowFuel) msg.push(['WENIG KRAFTSTOFF', '#ffb000']);
    if (c.parkBrake) msg.push(['PARKBREMSE', '#44e36b']); if (ac.sw.seatbelt) msg.push(['ANSCHNALLEN', '#44e36b']); if (ac.apu.avail) msg.push(['HILFSTURBINE BEREIT', '#44e36b']); else if (ac.apu.n > 2) msg.push(['HILFSTURBINE STARTET ' + Math.round(ac.apu.n) + ' %', '#35d7ff']);
    if (c.spoilerArm) msg.push(['STÖRKLAPPEN SCHARF', '#44e36b']); if (c.spoilerPos > 0.05) msg.push(['STÖRKLAPPEN AUS', '#44e36b']); if (c.autobrake) msg.push(['AUTOBREMSE ' + ['', 'LEICHT', 'MITTEL', 'VOLL'][c.autobrake], '#44e36b']);
    if (ac.sw.engMode === 1) msg.push(['ZÜNDUNG', '#44e36b']); ac.eng.forEach((e, i) => { if (e.starter) msg.push(['TRIEBWERK ' + (i + 1) + ' STARTET', '#35d7ff']); });
    msg.slice(0, 8).forEach((m, i) => label(g, m[0], w * (i < 4 ? 0.03 : 0.52), h * (0.71 + (i % 4) * 0.07), w * 0.042, m[1], 'left'));
  },
};

// Bewegte Karte. arc = true: Blick in Flugrichtung mit Kursbogen; sonst Norden oben
export function drawMap(g, x0, y0, w, h, ac, x, range, arcMode) {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = '#07121d'; g.fillRect(x0, y0, w, h);
  const p = ac.fm.pos, hdg = ac.fm.out.heading, cx = x0 + w / 2, cy = y0 + (arcMode ? h * 0.78 : h / 2), R = arcMode ? h * 0.66 : Math.min(w, h) * 0.47, sc = R / range;
  g.translate(cx, cy); if (arcMode) g.rotate(-hdg * DEG);
  if (x && x.tiles) for (const t of x.tiles) { const dx = (t.x0 - p.x) * sc, dz = (t.z0 - p.z) * sc, tw = (t.x1 - t.x0) * sc, th = (t.z1 - t.z0) * sc; if (dx > w * 1.5 || dz > h * 1.5 || dx + tw < -w * 1.5 || dz + th < -h * 1.5) continue; g.globalAlpha = 0.85; g.drawImage(t.canvas, dx, dz, tw, th); g.globalAlpha = 1; }
  const T = (wx, wz) => [(wx - p.x) * sc, (wz - p.z) * sc];
  for (const a of airports) {
    const [ax, az] = T(a.x, a.z); if (Math.abs(ax) > w || Math.abs(az) > h) continue;
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, 46 * sc);
    for (const r of a.runways) { const A = a.toXZ(r.A.s, r.A.t), B = a.toXZ(r.B.s, r.B.t), [x1, z1] = T(A.x, A.z), [x2, z2] = T(B.x, B.z); g.beginPath(); g.moveTo(x1, z1); g.lineTo(x2, z2); g.stroke(); }
    g.save(); g.translate(ax, az); if (arcMode) g.rotate(hdg * DEG); label(g, a.id, 0, -w * 0.035, w * 0.034, '#7fd6ff'); g.restore();
  }
  for (const n of navaids) { if (n.type !== 'VOR-DME') continue; const [nx, nz] = T(n.x, n.z); if (Math.abs(nx) > w || Math.abs(nz) > h) continue; g.strokeStyle = '#4aa3ff'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](nx + Math.cos(a) * w * 0.012, nz + Math.sin(a) * w * 0.012); } g.closePath(); g.stroke(); }
  const t = ac.nav.target;
  if (t) { const cr = t.course * DEG, [tx, tz] = T(t.x, t.z), L = 22000 * sc; g.strokeStyle = '#e04fd8'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(tx, tz); g.lineTo(tx - Math.sin(cr) * L, tz + Math.cos(cr) * L); g.stroke(); g.setLineDash([]); g.strokeStyle = '#44e36b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(tx, tz); g.stroke(); }
  g.restore();
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.translate(cx, cy);
  g.strokeStyle = '#cfd6dd'; g.lineWidth = 1;
  if (arcMode) {
    for (const k of [0.5, 1]) { g.beginPath(); g.arc(0, 0, R * k, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
    label(g, Math.round(range / NM / 2), -R * 0.5 * 0.9, -R * 0.5 * 0.5, w * 0.03, '#35d7ff');
    g.save(); g.rotate(-hdg * DEG - (toMag(0)) * 0 * DEG);
    for (let d = 0; d < 360; d += 10) { const rel = wrap180(d - toMag(hdg)); if (Math.abs(rel) > 62) continue; g.save(); g.rotate((d + (hdg - toMag(hdg))) * DEG); g.fillStyle = '#fff'; g.fillRect(-1, -R, 2, d % 30 ? h * 0.015 : h * 0.028); if (d % 30 === 0) label(g, d / 10, 0, -R - h * 0.03, w * 0.034); g.restore(); }
    g.rotate((ac.ap.hdg + (hdg - toMag(hdg))) * DEG); g.fillStyle = '#35d7ff'; g.fillRect(-w * 0.015, -R - 3, w * 0.03, h * 0.016); g.restore();
    g.fillStyle = '#ffd400'; g.fillRect(-1.5, -R, 3, h * 0.03);
  } else { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); label(g, 'N', 0, -R + h * 0.04, w * 0.04); label(g, Math.round(range / NM) + ' NM', R * 0.7, R * 0.82, w * 0.035, '#35d7ff'); g.rotate(hdg * DEG); }
  g.strokeStyle = '#ffd400'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -w * 0.035); g.lineTo(0, w * 0.03); g.moveTo(-w * 0.03, 0); g.lineTo(w * 0.03, 0); g.moveTo(-w * 0.012, w * 0.025); g.lineTo(w * 0.012, w * 0.025); g.stroke();
  g.restore();
}
