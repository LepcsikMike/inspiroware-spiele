// Cockpit des Schulflugzeugs: klassische Rundinstrumente, Funkstapel, Zugknoepfe, Mittelkonsole, zwei Tueren.
import { room, sheet } from './room.js';

export function pardela(X) {
  const { K, G3, ac, sm } = X, R = room(X), PAN = '#54575b', SUBP = '#45484c', TRIM = '#b9b4a7', SOFT = '#8d887d', LINER = '#cfcbc0', DARK = '#1b1c1f';
  K.shade = (v, n) => { const low = Math.min(1, Math.max(0, (v.y + 0.5) / 0.75)), deep = v.z < -0.95 && v.y < 0 ? 0.6 : 1; return (0.42 + 0.58 * low) * deep * (n.y < -0.6 && v.y < 0.8 ? 0.7 : 1); };

  // ---------- Instrumententafel ----------
  X.panel([0, 0.11, -0.98], -0.12, () => {
    K.add('plastic', G3.plate(1.09, 0.52, 0.012, 0.03), { p: [0, 0, -0.022], c: '#1e2023' });
    X.lift(-0.01, () => {
      X.plate(-0.3, 0.075, 0.485, 0.325, { c: PAN, d: 0.01, r: 0.014 }); X.plate(0.1, 0.05, 0.19, 0.375, { c: '#26282c', d: 0.008, r: 0.006, screws: false }); X.plate(0.372, 0.125, 0.326, 0.225, { c: PAN, d: 0.01, r: 0.014 });
      X.plate(-0.3, -0.163, 0.485, 0.125, { c: SUBP, d: 0.01, r: 0.01 }); X.plate(0.1, -0.2, 0.19, 0.105, { c: SUBP, d: 0.01, r: 0.008 }); X.plate(0.372, -0.2, 0.326, 0.09, { c: SUBP, d: 0.01, r: 0.01 });
    });
    // Handschuhfach
    K.add('soft', G3.plate(0.316, 0.142, 0.008, 0.014), { p: [0.372, -0.069, -0.004], c: '#3a3d42' }); K.add('metal', G3.ring(0.007, 0.0105, 0.004, 24), { p: [0.372, -0.016, 0.003], c: '#c6c9cc' }); K.add('metal', G3.cyl(0.007, 0.0065, 0.004, 20), { p: [0.372, -0.016, 0.003], c: '#8f9296' }); K.push({ p: [0, 0, 0.005] }); K.text('VUELO SOL', 0.372, -0.072, 0.011, { c: '#8b9096' }); K.text('PARDELA', 0.372, -0.09, 0.0065, { c: '#8b9096' }); K.pop();
    // Rundinstrumente
    const d = 0.084, o = { square: true }; [['asi', -0.355, 0.142], ['att', -0.26, 0.142], ['alt', -0.165, 0.142], ['turn', -0.355, 0.045], ['dg', -0.26, 0.045], ['vsi', -0.165, 0.045]].forEach(([id, u, v]) => X.gauge(id, u, v, d, o)); X.gauge('cdi', -0.072, 0.142, 0.079, { square: true, knob: true }); X.gauge('rpm', -0.072, 0.047, 0.079, o);
    [['clockg', -0.501, 0.163], ['egt', -0.439, 0.163], ['fuelq', -0.501, 0.1], ['oilg', -0.439, 0.1], ['ampg', -0.501, 0.037]].forEach(([id, u, v]) => X.gauge(id, u, v, 0.053, o));
    X.screen('hobbs', -0.439, 0.045, 0.036, 0.011, [180, 55], { frame: 0.003, d: 0.004 }); K.text('BETRIEBSSTD.', -0.439, 0.03, 0.0043); R.vent(-0.508, -0.032, 0.02);
    X.screen('annun', -0.262, 0.2045, 0.33, 0.019, [740, 48], { frame: 0.004, d: 0.005 }); K.text('D-EVSP', -0.19, -0.0145, 0.0085, { c: '#d9d9d2' }); K.rect(-0.355, -0.0135, 0.07, 0.009, '#efede4'); K.text('VA 105 KT', -0.355, -0.0135, 0.005, { c: '#111', z: 0.0009 });
    // Funkstapel
    X.lift(-0.002, () => {
      R.audio(0.1, 0.2215, 0.176, 0.028); X.screen('gps', 0.1, 0.1455, 0.146, 0.106, [560, 430], { frame: 0.0135, style: 'soft', low: 0.004, d: 0.012, c: '#1a1b1e' }); R.comnav(1, 0.1, 0.0585, 0.176, 0.037); R.comnav(2, 0.1, 0.0195, 0.176, 0.037); R.xpdr(0.1, -0.0185, 0.176, 0.035);
      R.unit(0.1, -0.068, 0.176, 0.06); X.lift(0.004, () => X.screen('apdisp', 0.1, -0.05, 0.13, 0.0185, [760, 108], { frame: 0.002, d: 0.003, c: '#0a0b0c' })); X.lift(0.006, () => { ['ap', 'apHDG', 'apNAV', 'apAPR', 'apALT', 'apVS'].forEach((id, i) => X.ctl(id, 0.0325 + i * 0.027, -0.0735, { w: 0.0235, h: 0.012, ts: 0.0044 })); }); X.plate(0.1, -0.122, 0.176, 0.045, { c: '#202226', d: 0.006, r: 0.003, m: 'satin' }); X.lift(0.006, () => { X.ctl('hdgKnob', 0.045, -0.1265, { r: 0.0098 }); X.ctl('altKnob', 0.1, -0.1265, { r: 0.0098 }); X.ctl('vsKnob', 0.155, -0.1265, { r: 0.0098 }); });
    });
    X.ctl('baroKnob', -0.212, 0.0955, { r: 0.0058, label: 'QNH', ts: 0.0042 });
    // Motoranzeige rechts
    X.screen('engcluster', 0.352, 0.133, 0.196, 0.15, [720, 552], { frame: 0.013, style: 'soft', low: 0.006 }); R.vent(0.502, 0.185, 0.02); K.text('MOTOR', 0.352, 0.2285, 0.006); for (let i = 0; i < 3; i++) X.aux('plk' + i, 0.5, 0.126 - i * 0.032, { k: 'btn', w: 0.018, h: 0.012, label: ['USB', '12 V', 'MIK'][i], bar: 0, ts: 0.0042, name: ['USB BUCHSE', '12 V STECKDOSE', 'MIKROFONBUCHSE'][i], tip: 'Anschluss für Kopfhörer und Geräte. Im Spiel ohne Wirkung.' });
    // Schalterleiste unten links
    X.ctl('magneto', -0.483, -0.15, { key: 1, r: 0.0125, label: 'ZÜNDUNG' }); K.frame(-0.4155, -0.16, 0.054, 0.058, 0.0007, '#c8443a'); K.text('HAUPTSCHALTER', -0.4155, -0.1255, 0.0046, { c: '#e88a80' });
    [['battery', -0.429], ['alternator', -0.402]].forEach(([id, u]) => X.ctl(id, u, -0.163, { style: 'rocker', col: '#c1322a', w: 0.02 })); [['fuelPump', -0.367], ['beacon', -0.34], ['landing', -0.313], ['taxi', -0.286], ['nav', -0.259], ['strobe', -0.232], ['pitot', -0.205], ['avionics', -0.171]].forEach(([id, u]) => X.ctl(id, u, -0.163, { style: 'rocker', w: 0.02 })); K.text('AUSSENLICHTER', -0.286, -0.1255, 0.0046); K.line(-0.352, -0.1305, -0.22, -0.1305, 0.0005);
    X.aux('panelLt', -0.123, -0.147, { k: 'knob', r: 0.008, v: 0.7, dim: 1, label: 'TAFEL', name: 'TAFELLICHT', tip: 'Helligkeit der Instrumentenbeleuchtung bei Nacht.' }); X.aux('floodLt', -0.085, -0.147, { k: 'knob', r: 0.008, v: 0.35, dim: 1, label: 'FLUTLICHT', name: 'FLUTLICHT', tip: 'Warmes Licht, das bei Nacht das ganze Cockpit aufhellt.' }); R.breakers('brk', -0.11, -0.193, 6, 1, ['BATT', 'GEN', 'LICHT', 'FUNK', 'NAV', 'AP'], { du: 0.0165 }); K.text('SICHERUNGEN', -0.11, -0.2135, 0.0042); R.breakers('brl', -0.31, -0.205, 13, 1, ['ANLASS', 'PUMPE', 'WARN', 'BLITZ', 'LANDE', 'ROLL', 'STAU', 'KLAPP', 'INSTR', 'TRIMM', 'GPS', 'XPDR', 'USB']);
    // Leistungshebel
    X.ctl('throttle', 0.045, -0.196, { r: 0.018, travel: 0.07 }); X.ctl('mixture', 0.112, -0.196, { r: 0.0165, travel: 0.07 }); K.text('VOR = VOLL', 0.045, -0.2405, 0.004, { c: X.SUB }); K.text('VOR = FETT', 0.112, -0.2405, 0.004, { c: X.SUB }); X.ctl('flaps', 0.232, -0.2, { style: 'flapKnob', len: 0.056 });
    X.aux('heat', 0.302, -0.187, { k: 'pull', r: 0.0095, travel: 0.03, label: 'HEIZUNG' }); X.aux('air', 0.352, -0.187, { k: 'pull', r: 0.0095, travel: 0.03, label: 'LUFT' }); X.aux('elt', 0.41, -0.193, { k: 'bat', guard: 1, label: 'NOTSENDER', names: ['BEREIT', 'EIN'], tip: 'Notsender. Sendet nach einem Aufprall von selbst.' }); X.aux('altair', 0.462, -0.193, { k: 'bat', label: 'STATIK 2', names: ['ZU', 'AUF'], tip: 'Zweiter Druckanschluss für Höhenmesser und Fahrtmesser.' }); X.aux('cabLt', 0.508, -0.193, { k: 'bat', label: 'KABINE', name: 'KABINENLICHT' });
  });
  // Abdeckung ueber der Tafel mit Lederbezug und Naht
  { const S = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = -0.56 + t * 1.12, b = 1 - Math.pow(Math.abs(t * 2 - 1), 4) * 0.35; S.push([[x, 0.37, -0.935], [x, 0.384, -0.925], [x, 0.394 + 0.01 * b, -0.945], [x, 0.397 + 0.015 * b, -1.0], [x, 0.39 + 0.01 * b, -1.1], [x, 0.36, -1.2]]); } K.add('soft', G3.loft(S), { c: '#1a1b1d', uv: 12 }); K.add('soft', G3.box(1.1, 0.006, 0.07), { p: [0, 0.368, -0.97], c: '#141516' }); K.add('fabric', G3.tube([[-0.55, 0.3885, -0.9305], [0, 0.398, -0.9305], [0.55, 0.3885, -0.9305]], 0.0011, 60, 5), { c: '#8b7a5c' }); }
  for (const s of [-1, 1]) { K.push({ p: [s * 0.3, 0.404, -1.06], r: [-1.45, 0, 0] }); K.add('satin', G3.plate(0.26, 0.03, 0.003, 0.008, [[0, 0, 0.24, 0.014, 0.004]]), { c: '#101112' }); for (let i = 0; i < 11; i++) K.add('satin', G3.box(0.0025, 0.014, 0.004), { p: [-0.11 + i * 0.022, 0, 0.001], c: '#2a2b2e' }); K.pop(); }
  R.compass(0, 0.442, -0.985, 0.95); K.add('satin', G3.rb(0.05, 0.02, 0.05, 0.006), { p: [0, 0.408, -1.01], c: '#17181a' });
  R.yoke(-0.26, 0.05, -0.72, -0.985); R.yoke(0.26, 0.05, -0.72, -0.985);

  // ---------- Mittelkonsole ----------
  K.add('plastic', G3.poly([[-0.99, -0.095], [-0.892, -0.131], [-0.547, -0.265], [-0.5, -0.29], [-0.5, -0.46], [-0.99, -0.46]].map(([a, b]) => [-a, b]).reverse(), 0.17, 0.005), { p: [-0.085, 0, 0], r: [0, Math.PI / 2, 0], c: '#303236' }); K.add('soft', G3.rb(0.2, 0.08, 0.42, 0.03), { p: [0, -0.3, -0.27], c: '#3b3e43' }); K.add('plastic', G3.rb(0.19, 0.2, 0.42, 0.02), { p: [0, -0.4, -0.27], c: '#2a2c2f' });
  X.panel([0, -0.185, -0.715], -1.2, () => {
    K.add('panel', G3.plate(0.18, 0.37, 0.012, 0.012), { p: [0, 0, -0.012], c: SUBP }); for (const a of [-1, 1]) for (const b of [-1, 1]) { K.push({ p: [a * 0.08, b * 0.174, 0] }); X.screw(); K.pop(); }
    X.ctl('trimWheel', -0.045, 0.085, { style: 'wheel', r: 0.056, w: 0.019 }); K.text('NASE RUNTER', -0.045, 0.158, 0.0046, { c: X.SUB }); K.text('NASE HOCH', -0.045, 0.02, 0.0046, { c: X.SUB }); { const m = K.mover([['satin', G3.poly([[0, 0], [0.009, 0.004], [0.009, -0.004]], 0.0015, 0), { c: '#f2b705' }]], { shadow: false }); K.line(-0.0165, 0.045, -0.0165, 0.125, 0.0008); for (let i = -2; i <= 2; i++) K.line(-0.0205, 0.085 + i * 0.02, -0.0125, 0.085 + i * 0.02, i ? 0.0007 : 0.0014); sm(() => ac.ctl.trim, (k) => m.position.set(-0.011, 0.085 - k * 0.04, 0.001), 0.4); }
    X.ctl('parkBrake', 0.045, 0.105, { style: 'tbar', col: '#1d1f22' });
    // Tankwahl: roter Hebel auf runder Platte
    K.push({ p: [0, -0.085, 0] }); K.add('satin', G3.cyl(0.066, 0.065, 0.003, 44), { c: '#101113' }); X.lift(0.0031, () => { K.text('AUF', 0, 0.0545, 0.0085); K.text('ZU', 0.05, 0, 0.0085, { c: '#ff8a7d' }); K.text('TANKHAHN', 0, -0.052, 0.0062); K.text('96 LITER JE SEITE', 0, -0.0415, 0.0042, { c: X.SUB }); }); const fv = K.mover([['satin', G3.cyl(0.02, 0.018, 0.012, 28), { c: '#8c1712' }], ['gloss', G3.rb(0.017, 0.066, 0.017, 0.006), { p: [0, 0.009, 0.018], c: '#c4231a' }], ['satin', G3.poly([[-0.0045, 0.033], [0.0045, 0.033], [0, 0.039]], 0.001, 0), { p: [0, 0, 0.027], c: '#fff' }]]); K.pop();
    X.ctl('fuelValve', 0, -0.085, { style: 'none', size: 0.13 }); sm(() => (ac.sw.fuelValve ? 1 : 0), (k) => { fv.rotation.z = -(1 - k) * Math.PI / 2; }, 0.25);
  });

  // ---------- Kabine ----------
  const low = (s) => [[s * 0.5, -0.47], [s * 0.548, -0.4], [s * 0.565, -0.2], [s * 0.57, 0.05], [s * 0.562, 0.25], [s * 0.552, 0.345]];
  K.add('fabric', G3.box(1.1, 0.02, 2.3), { p: [0, -0.475, -0.1], c: '#33353a', uv: 22 }); K.add('plastic', G3.box(1.12, 0.62, 0.02), { p: [0, -0.18, -1.24], c: '#17181a' });
  for (const s of [-1, 1]) {
    const S = [-1.25, -0.95, -0.6, -0.2, 0.2, 0.6, 1.05].map((z) => low(s).map(([x, y]) => [x * (z < -1 ? 0.97 : 1), y, z])); K.add('soft', G3.loft(S, s > 0), { c: SOFT, uv: 16 });
    R.side(s, 0.552, (f, P) => {
      const door = P([[0.985, 0.375], [0.05, 0.375], [0.05, 0.81], [0.6, 0.81]]), rear = P([[-0.05, 0.375], [-0.85, 0.42], [-0.72, 0.78], [-0.05, 0.81]]);
      K.add('plastic', sheet(P([[1.13, 0.33], [-1.05, 0.33], [-1.05, 0.88], [0.53, 0.88]]), [door, rear], 0.018, { hr: 0.06 }), { c: TRIM }); R.seal(door, 0.06, 0.0085, DARK, 0.022); R.seal(rear, 0.06, 0.0085, DARK, 0.022);
      // Tuerverkleidung
      K.push({ p: [f(0.48), 0.075, 0.0] }); K.add('leather', G3.cushion(0.72, 0.36, 0.022, 0.005, 0), { p: [0, 0.015, -0.004], c: '#5f5b53' }); K.add('leather', G3.cushion(0.4, 0.062, 0.062, 0.008), { p: [f(-0.05), 0.02, 0.026], c: '#33353a' }); K.add('soft', G3.rb(0.42, 0.13, 0.03, 0.012), { p: [f(-0.03), -0.15, 0.012], c: '#4c4942' }); K.add('plastic', G3.rb(0.4, 0.012, 0.034, 0.005), { p: [f(-0.03), -0.088, 0.014], c: '#222428' }); K.add('satin', G3.plate(0.115, 0.05, 0.004, 0.012), { p: [f(0.22), 0.115, 0.01], c: '#1d1f22' }); K.add('metal', G3.rb(0.09, 0.015, 0.012, 0.005), { p: [f(0.215), 0.117, 0.024], c: '#cfd2d5' }); K.push({ p: [0, 0, 0.0145] }); K.text('AUF', f(0.16), 0.133, 0.0052); K.text('ZU', f(0.262), 0.133, 0.0052); K.pop();
      R.handle([[f(-0.2), 0.16, 0.01], [f(-0.19), 0.17, 0.045], [f(-0.02), 0.17, 0.045], [f(-0.01), 0.16, 0.01]], 0.009); K.add('satin', G3.plate(0.1, 0.1, 0.004, 0.012), { p: [f(-0.29), -0.12, 0.01], c: '#1a1b1d' }); for (let i = 0; i < 36; i++) K.add('plastic', G3.cyl(0.0032, 0.003, 0.001, 8), { p: [f(-0.29) + (i % 6 - 2.5) * 0.0135, -0.12 + (Math.floor(i / 6) - 2.5) * 0.0135, 0.0137], c: '#050505' }); K.pop();
      K.push({ p: [f(0.03), 0.6, 0.02] }); K.add('fabric', G3.box(0.045, 0.5, 0.003), { p: [0, -0.05, 0.004], c: '#1b1c1f', uv: 40 }); K.add('satin', G3.rb(0.06, 0.05, 0.02, 0.008), { p: [0, 0.18, 0.008], c: '#232528' }); K.pop();
      K.push({ p: [f(0.33), 0.83, 0.012] }); R.handle([[-0.09, 0.0, 0], [-0.085, 0.0, 0.035], [0.085, 0.0, 0.035], [0.09, 0.0, 0]], 0.009, '#4a4c50'); K.pop();
    });
    // Rahmen der Frontscheibe
    K.add('plastic', G3.tube([[s * 0.558, 0.345, -1.13], [s * 0.553, 0.6, -0.86], [s * 0.53, 0.86, -0.555]], 0.021, 30, 12), { c: TRIM }); K.add('rubber', G3.tube([[s * 0.545, 0.36, -1.14], [s * 0.54, 0.6, -0.875], [s * 0.515, 0.855, -0.575]], 0.009, 30, 8), { c: DARK });
    R.pedals(s * 0.26, -0.3, -1.1); R.visor(s * 0.27, 0.885, -0.47, { w: 0.34, h: 0.14, a: 1.42 });
    R.seat({ p: [s * 0.27, -0.27, 0.0], w: 0.45, c: '#2b2e33', c2: '#6d5a43', h: 0.56 }); R.seat({ p: [s * 0.27, -0.24, 0.78], w: 0.46, c: '#2b2e33', c2: '#6d5a43', h: 0.5 });
  }
  { const S = [-0.56, -0.3, 0.1, 0.5, 1.05].map((z) => { const q = []; for (let i = 0; i <= 16; i++) { const a = -1 + i / 8; q.push([a * 0.552, 0.94 - 0.095 * Math.pow(Math.abs(a), 3.4), z]); } return q; }); K.add('fabric', G3.loft(S), { c: LINER, uv: 14 }); K.add('fabric', G3.loft(S, true), { c: LINER, uv: 14 }); }
  K.add('plastic', G3.tube([[-0.53, 0.86, -0.56], [-0.3, 0.918, -0.57], [0, 0.932, -0.573], [0.3, 0.918, -0.57], [0.53, 0.86, -0.56]], 0.02, 40, 12), { c: TRIM }); K.add('soft', G3.box(1.1, 1.4, 0.03), { p: [0, 0.22, 1.08], c: '#6f6b62' });
  // Deckenkonsole
  X.panel([0, 0.925, -0.33], Math.PI / 2, () => { K.add('plastic', G3.plate(0.17, 0.36, 0.022, 0.03), { p: [0, 0, -0.006], c: '#a9a498' }); K.push({ p: [0, 0, 0.0165] }); R.vent(-0.045, -0.11, 0.022); R.vent(0.045, -0.11, 0.022); for (const s of [-1, 1]) { K.add('satin', G3.ring(0.017, 0.022, 0.006, 26), { p: [s * 0.04, 0.02, 0], c: '#2a2c2f' }); K.add('gloss', G3.cyl(0.017, 0.016, 0.003, 26), { p: [s * 0.04, 0.02, 0], c: '#f4efdd' }); } for (let i = 0; i < 40; i++) K.add('plastic', G3.cyl(0.0032, 0.003, 0.0008, 8), { p: [(i % 8 - 3.5) * 0.0135, 0.1 + (Math.floor(i / 8) - 2) * 0.0135, 0], c: '#0a0a0a' }); K.pop(); });
  R.headset([0.27, -0.075, -0.22], [-1.5, 0.5, 0]); R.extinguisher([0.13, -0.44, -0.42], [0, 0, 0]);
  return { views: { pilot: [2, -11, 72], panel: [10, -26, 52], konsole: [30, -54, 56] }, light: { c: [0, 0.2, -0.55], flood: [[0, 0.86, -0.3]], power: 1.3, sky: 1.1 } };
}
