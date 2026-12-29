// Alle Geraeusche werden im Browser erzeugt: Motor, Fahrtwind, Warnungen, Klicks. Keine Tondateien.
import { clamp } from './geo.js';

export class Sound {
  constructor() { this.ctx = null; this.vol = 0.7; this.ok = false; }
  start() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; const x = (this.ctx = new C());
      this.master = x.createGain(); this.master.gain.value = this.vol; this.master.connect(x.destination);
      const len = x.sampleRate * 2, buf = x.createBuffer(1, len, x.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; this.noise = buf;
      const ns = (type, f, q) => { const s = x.createBufferSource(); s.buffer = buf; s.loop = true; const fl = x.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = x.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.master); s.start(); return { fl, g }; };
      const os = (type) => { const o = x.createOscillator(); o.type = type; const g = x.createGain(); g.gain.value = 0; o.connect(g); return { o, g }; };
      this.engF = x.createBiquadFilter(); this.engF.type = 'lowpass'; this.engF.frequency.value = 900; this.engF.connect(this.master);
      this.e1 = os('sawtooth'); this.e2 = os('square'); this.e3 = os('sine'); for (const e of [this.e1, this.e2]) { e.g.connect(this.engF); e.o.start(); } this.e3.g.connect(this.master); this.e3.o.start();
      this.rumble = ns('lowpass', 300, 0.5); this.wind = ns('bandpass', 900, 0.6); this.roll = ns('lowpass', 180, 0.7);
      this.horn = os('square'); this.horn.g.connect(this.master); this.horn.o.frequency.value = 520; this.horn.o.start();
      this.ok = true;
    } catch (e) { this.ok = false; }
  }
  setVolume(v) { this.vol = v; if (this.master) this.master.gain.value = v; }
  silence() { if (!this.ok) return; const t = this.ctx.currentTime; for (const n of [this.e1.g, this.e2.g, this.e3.g, this.rumble.g, this.wind.g, this.roll.g, this.horn.g]) n.gain.setTargetAtTime(0, t, 0.05); }

  blip(freq, dur, vol = 0.15, type = 'sine', when = 0) {
    if (!this.ok) return; const x = this.ctx, o = x.createOscillator(), g = x.createGain(), t = x.currentTime + when; o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  burst(dur, vol, f = 1200, type = 'bandpass') {
    if (!this.ok) return; const x = this.ctx, s = x.createBufferSource(), fl = x.createBiquadFilter(), g = x.createGain(), t = x.currentTime; s.buffer = this.noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  click() { this.burst(0.04, 0.25, 2600); }
  chime() { this.blip(880, 0.25, 0.12); this.blip(1320, 0.4, 0.12, 'sine', 0.12); }
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.blip(f, 0.5, 0.12, 'triangle', i * 0.13)); }
  event(ev) {
    if (!this.ok) return;
    if (ev.type === 'click' || ev.type === 'mode') this.click();
    else if (ev.type === 'touchdown') { this.burst(0.25, clamp(0.15 + ev.vs * 0.12, 0.15, 0.7), 500, 'lowpass'); this.burst(0.12, 0.2, 2400); }
    else if (ev.type === 'crash') { this.burst(1.2, 0.9, 300, 'lowpass'); }
    else if (ev.type === 'gear') { this.burst(2.5, 0.12, 240, 'lowpass'); }
    else if (ev.type === 'gearLocked') { this.burst(0.15, 0.4, 260, 'lowpass'); }
    else if (ev.type === 'flaps') { this.burst(1.6, 0.06, 700); }
    else if (ev.type === 'apOff') { for (let i = 0; i < 3; i++) this.blip(ev.warn ? 760 : 620, 0.14, 0.14, 'square', i * 0.2); }
    else if (ev.type === 'apOn') this.blip(900, 0.12, 0.1);
    else if (ev.type === 'deny') this.blip(180, 0.2, 0.12, 'square');
    else if (ev.type === 'engineStart') this.burst(0.5, 0.25, 200, 'lowpass');
  }

  update(ac, inside, dt) {
    if (!this.ok) return; const t = this.ctx.currentTime, T = 0.08, type = ac.def.type, o = ac.fm.out;
    const k = inside ? 0.55 : 1;
    let f1 = 40, g1 = 0, f2 = 60, g2 = 0, f3 = 400, g3 = 0, rum = 0, rf = 300, cut = 900;
    const n = ac.eng.length; let rpm = 0, pf = 0, n1 = 0, crank = 0, run = 0;
    for (const e of ac.eng) { rpm += e.n / n; pf += e.pf / n; n1 += e.n1 / n; if (e.starter && !e.running) crank = 1; if (e.running) run++; }
    if (type === 'piston') { f1 = Math.max(18, rpm / 60 * 2); f2 = f1 * 1.5; const on = run ? 1 : crank ? 0.5 : 0; g1 = on * (0.1 + 0.2 * pf) * k; g2 = on * (0.03 + 0.07 * pf) * k; rum = on * (0.08 + 0.3 * pf) * k; rf = 200 + rpm * 0.25; cut = 500 + rpm * 0.5; }
    if (type === 'turboprop') { const ng = rpm; f1 = Math.max(20, n1 / 60 * 4); f2 = f1 * 2; const on = ng > 3 ? 1 : 0; g1 = on * (0.03 + 0.2 * pf) * k; g2 = on * 0.03 * k; f3 = 300 + ng * 22; g3 = on * clamp(ng / 100, 0, 1) * 0.035 * (inside ? 0.6 : 1); rum = on * (0.05 + 0.28 * pf) * k; rf = 260 + n1 * 0.2; cut = 700 + n1 * 0.4; }
    if (type === 'jet') { const on = rpm > 2 || ac.apu.n > 5 ? 1 : 0; f3 = 250 + n1 * 30; g3 = on * clamp(n1 / 100, 0.02, 1) * 0.03 * (inside ? 0.5 : 1); rum = on * (0.03 + 0.5 * Math.pow(n1 / 100, 2)) * (inside ? 0.4 : 1) + (ac.apu.n > 5 ? 0.02 : 0); rf = 180 + n1 * 9; f1 = 30 + n1; g1 = on * 0.03 * k; cut = 600; }
    this.e1.o.frequency.setTargetAtTime(f1, t, T); this.e2.o.frequency.setTargetAtTime(f2, t, T); this.e3.o.frequency.setTargetAtTime(f3, t, T);
    this.e1.g.gain.setTargetAtTime(g1, t, T); this.e2.g.gain.setTargetAtTime(g2, t, T); this.e3.g.gain.setTargetAtTime(g3, t, T);
    this.engF.frequency.setTargetAtTime(cut, t, T); this.rumble.fl.frequency.setTargetAtTime(rf, t, T); this.rumble.g.gain.setTargetAtTime(rum, t, T);
    const v = clamp(o.ias / (ac.def.speeds.vne * 0.5144), 0, 1.2);
    this.wind.fl.frequency.setTargetAtTime(500 + v * 1400, t, T); this.wind.g.gain.setTargetAtTime(v * v * (inside ? 0.28 : 0.2) + ac.ctl.spoilerPos * 0.1 * v + (ac.def.retract ? ac.ctl.gearPos * v * 0.08 : 0), t, T);
    this.roll.g.gain.setTargetAtTime(o.onGround ? clamp(o.gs / 40, 0, 1) * 0.35 : 0, t, T);
    // Warnungen
    const W = ac.warn; let horn = 0, hf = 520;
    if (W.stall) { horn = type === 'piston' ? 0.1 : ((ac.time % 0.3) < 0.15 ? 0.1 : 0); hf = type === 'piston' ? 520 : 880; }
    else if (W.overspeed) { horn = (ac.time % 0.16) < 0.06 ? 0.09 : 0; hf = 1500; }
    else if (W.gear || W.pullUp) { horn = (ac.time % 1) < 0.5 ? 0.08 : 0; hf = 340; }
    this.horn.o.frequency.setTargetAtTime(hf, t, 0.01); this.horn.g.gain.setTargetAtTime(horn, t, 0.01);
  }
}
