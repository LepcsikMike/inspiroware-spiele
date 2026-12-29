// Ein Flugzeug mit allem, was dazugehoert: Triebwerke, Stromversorgung, Klappen, Fahrwerk,
// Steuerhilfen, Autopilot und die Werte fuer die Instrumente.
import { FlightModel, atmosphere, G, qFromEuler } from './physics.js';
import { DEG, KT, FT, NM, clamp, lerp, wrap180, wrap360, toMag, toTrue, approach } from './geo.js';

const R2D = 180 / Math.PI;
const smin3 = (a, b) => (a <= 0 || b <= 0 ? Math.min(a, b) : Math.pow(Math.pow(a, -3) + Math.pow(b, -3), -1 / 3));

export class Aircraft {
  constructor(def) {
    this.def = def;
    this.fm = new FlightModel(def.phys);
    this.eng = Array.from({ length: def.engines }, () => ({ running: false, n: 0, n1: 0, pf: 0, crank: 0, oilT: 20, oilP: 0, temp: 20, failed: false, ff: 0, thrust: 0, starter: false, rev: 0 }));
    this.apu = { n: 0, avail: false };
    this.sw = {};
    this.ctl = { throttle: 0, thrSplit: [0, 0], mixture: 0, flapIdx: 0, flapPos: 0, gearDown: true, gearPos: 1, parkBrake: true, brake: 0, trim: 0, reverse: false, spoilerArm: false, speedbrake: 0, spoilerPos: 0, autobrake: 0 };
    this.input = { pitch: 0, roll: 0, yaw: 0, analog: false };
    this.assist = { autoRudder: true, autoTrim: true };
    this.ap = { on: false, lat: 'ROLL', vert: 'PITCH', hdg: 0, alt: 3000, vs: 0, spd: 120, athr: false, apr: false, bankCmd: 0, thetaI: 0, altCapt: false };
    this.fbw = { pitch: 0, bank: 0, active: false };
    this.nav = { target: null, locDev: 0, gsDev: 0, dist: 0, brg: 0, valid: false, gsValid: false, xtk: 0 };
    this.fuel = def.fuel.start * def.fuel.dens;       // kg
    this.baro = 1013; this.qnh = 1013;
    this.bus = 0; this.powered = false; this.avionics = false;
    this.inst = { ias: 0, alt: 0, vs: 0, hdg: 0, pitch: 0, bank: 0, slip: 0, turn: 0, g: 1, agl: 0, gs: 0, track: 0, mach: 0, aoa: 0 };
    this.warn = { stall: false, overspeed: false, gear: false, lowVolt: false, lowFuel: false, oil: false, pullUp: false, flapSpeed: false };
    this.events = [];
    this.time = 0; this.airTime = 0;
    this.surf = { elevator: 0, aileron: 0, rudder: 0 };     // tatsaechliche Ruderausschlaege fuer die Darstellung
    this.env = null;
    this.reset('cold');
  }

  // ---------- Ausgangszustaende ----------
  reset(mode) {
    const t = this.def.type, s = this.sw, on = mode !== 'cold';
    Object.assign(s, { battery: on, avionics: on, beacon: on, nav: on, strobe: mode === 'air', landing: mode === 'air', taxi: false, pitot: mode === 'air' });
    if (t === 'piston') Object.assign(s, { alternator: on, fuelPump: false, fuelValve: on, magneto: on ? 3 : 0 });
    if (t === 'turboprop') Object.assign(s, { gen1: on, gen2: on, fuelPump1: on, fuelPump2: on, start1: false, start2: false, cond1: on, cond2: on });
    if (t === 'jet') Object.assign(s, { apuMaster: false, fuelPumps: on, engMode: 0, master1: on, master2: on, seatbelt: on, antiIce: false });
    const c = this.ctl;
    Object.assign(c, { throttle: 0, mixture: on ? 1 : 0, flapIdx: 0, flapPos: 0, gearDown: mode !== 'air' || !this.def.retract, parkBrake: mode !== 'air', brake: 0, trim: 0, reverse: false, spoilerArm: false, speedbrake: 0, spoilerPos: 0, autobrake: 0 });
    c.gearPos = c.gearDown ? 1 : 0;
    for (const e of this.eng) {
      Object.assign(e, { running: on, crank: 0, failed: false, starter: false, rev: 0, oilT: on ? 80 : 20, oilP: on ? 60 : 0, temp: on ? 450 : 20, pf: on ? (this.def.engine.idle || 0.03) : 0 });
      e.n = !on ? 0 : t === 'piston' ? this.def.engine.rpmIdle : t === 'turboprop' ? 62 : 60; e.n1 = on && t === 'jet' ? this.def.engine.idleN1 : 0;
    }
    this.apu.n = 0; this.apu.avail = false;
    Object.assign(this.ap, { on: false, lat: 'ROLL', vert: 'PITCH', athr: false, apr: false, altCapt: false });
    this.fuel = this.def.fuel.start * this.def.fuel.dens;
    this.fbw.active = false; this.events.length = 0; this.airTime = 0;
    this.input.pitch = this.input.roll = this.input.yaw = 0;
    this.bus = 0; this.updateElectrics(10);
  }

  place({ x, y, z, heading, speed = 0, pitch = 0 }) {
    this.fm.setState({ x, y, z, heading, pitch, bank: 0, speed });
    this.ap.hdg = Math.round(toMag(heading)); this.fbw.pitch = pitch; this.fbw.bank = 0;
  }

  // Ruhiger Geradeausflug: Anstellwinkel, Trimmung und Schub so setzen, dass nichts wegkippt
  trimFor(speedKt, altM, heading, pos) {
    const p = this.def.phys, V = speedKt * KT, atm = atmosphere(altM), rho = atm.rho;
    const Vt = V / Math.sqrt(rho / 1.225), qb = 0.5 * rho * Vt * Vt;
    const fl = p.flaps[this.ctl.flapIdx];
    const CL = p.mass * G / (qb * p.S), alpha = (CL - p.CL0 - fl.dCL) / p.CLa;
    const de = -(p.Cm0 + (fl.dCm || 0) + p.Cma * alpha) / p.Cmde;
    this.ctl.trim = clamp(de / p.trimRange, -1, 1);
    const AR = p.b * p.b / p.S, CD = p.CD0 + fl.dCD + p.gearCD * this.ctl.gearPos + CL * CL / (Math.PI * p.e * AR);
    const Dr = qb * p.S * CD;
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; (this.steadyThrust(m, Vt, rho, atm.a) < Dr ? (lo = m) : (hi = m)); }
    this.ctl.throttle = (lo + hi) / 2;
    for (const e of this.eng) this.settleEngine(e, this.ctl.throttle);
    this.fm.setState({ x: pos.x, y: altM, z: pos.z, heading, pitch: alpha * R2D, bank: 0, speed: Vt });
    this.ap.hdg = Math.round(toMag(heading)); this.ap.alt = Math.round(altM / FT / 100) * 100; this.ap.spd = Math.round(speedKt);
    this.fbw.pitch = alpha * R2D; this.fbw.bank = 0; this.fbw.active = true; this.ap.thetaI = alpha * R2D;
  }

  // ---------- Triebwerke ----------
  pfFromThrottle(thr) { const d = this.def.engine; return d.idle + (1 - d.idle) * thr; }
  steadyThrust(thr, V, rho, a) {
    const d = this.def.engine, sig = rho / 1.225;
    if (this.def.type === 'jet') { const n1 = d.idleN1 + (100 - d.idleN1) * thr; return this.def.engines * this.jetThrust(n1, sig, V / a); }
    return this.def.engines * this.propThrust(this.pfFromThrottle(thr), V, sig);
  }
  propThrust(pf, V, sig) {
    const d = this.def.engine, lapse = this.def.type === 'turboprop' ? Math.pow(sig, 0.75) : sig;
    return smin3(d.tStatic * Math.pow(pf, 2 / 3) * lapse, d.eta * d.power * pf * lapse / Math.max(V, 1));
  }
  jetThrust(n1, sig, mach) {
    const d = this.def.engine, f = clamp((n1 - 5) / 95, 0, 1.05);
    return d.thrust * f * f * Math.pow(sig, 0.72) * (1 - 0.75 * mach + 0.35 * mach * mach);
  }
  settleEngine(e, thr) {
    const t = this.def.type, d = this.def.engine;
    e.running = true; e.pf = t === 'jet' ? 0 : this.pfFromThrottle(thr);
    if (t === 'piston') e.n = d.rpmIdle + (d.rpmStatic - d.rpmIdle) * Math.pow(thr, 0.6);
    if (t === 'turboprop') e.n = 62 + 38 * Math.pow(thr, 0.7);
    if (t === 'jet') { e.n1 = d.idleN1 + (100 - d.idleN1) * thr; e.n = 60 + 40 * thr; }
  }

  updateEngines(dt) {
    const t = this.def.type, d = this.def.engine, s = this.sw, o = this.fm.out, c = this.ctl;
    const sig = o.rho / 1.225, V = o.tas, hasFuel = this.fuel > 0.5;
    const onGnd = o.onGround;
    for (let i = 0; i < this.eng.length; i++) {
      const e = this.eng[i], thr = clamp(c.throttle + (c.thrSplit[i] || 0), 0, 1);
      let T = 0; const was = e.running;
      if (t === 'piston') {
        const fuelOK = hasFuel && s.fuelValve, starter = s.magneto === 4 && this.powered;
        e.starter = starter;
        if (!e.running) {
          if (starter) {
            e.crank += dt; e.n = approach(e.n, 190 + 40 * Math.sin(this.time * 31), 500, dt);
            if (e.crank > 1.3 && fuelOK && c.mixture > 0.5 && (s.fuelPump || e.crank > 4) && !e.failed) e.running = true;
            if (e.crank > 7) s.magneto = 3;
          } else { e.crank = 0; e.n = approach(e.n, Math.min(V * 12, 900) * (o.onGround ? 0 : 1), 500, dt); }
          e.pf = approach(e.pf, 0, 1.5, dt);
        } else {
          if (s.magneto === 4) s.magneto = 3;
          if (!fuelOK || c.mixture < 0.12 || s.magneto === 0 || e.failed) e.running = false;
          let target = this.pfFromThrottle(thr) * (c.mixture >= 0.6 ? 1 : 0.35 + c.mixture * 1.08);
          if (s.magneto === 1 || s.magneto === 2) target *= 0.955;
          e.pf += (target - e.pf) * (1 - Math.exp(-dt / d.lag));
          const x = clamp((e.pf - d.idle) / (1 - d.idle), 0, 1);
          e.n = Math.min(d.rpmMax, d.rpmIdle + (d.rpmStatic - d.rpmIdle) * Math.pow(x, 0.6) + V * 5.5 * x);
        }
        T = this.propThrust(e.pf, V, sig);
        e.oilP = approach(e.oilP, e.running ? 55 + e.n / 180 : 0, 30, dt);
        e.oilT = approach(e.oilT, e.running ? 82 + 20 * e.pf : 20, e.running ? 0.6 : 0.2, dt);
        e.temp = approach(e.temp, e.running ? 560 + 180 * e.pf : 20, 40, dt);
        e.ff = e.running ? d.sfc * d.power * e.pf * sig * (c.mixture > 0.9 ? 1.12 : 1) : 0;
      } else if (t === 'turboprop') {
        const k = i + 1, starter = s['start' + k] && this.powered, fuelOK = hasFuel && s['cond' + k] && !e.failed;
        e.starter = starter;
        if (!e.running) {
          if (starter) { e.n = approach(e.n, 21, 5.5, dt); if (e.n > 12 && fuelOK) e.running = true; }
          else e.n = approach(e.n, 0, 7, dt);
          e.pf = approach(e.pf, 0, 0.5, dt);
          e.temp = approach(e.temp, 20 + e.n * 3, 60, dt);
        } else {
          if (!fuelOK) e.running = false;
          if (e.n > 52 && s['start' + k]) s['start' + k] = false;
          const rev = c.reverse && onGnd;
          const target = 62 + 38 * Math.pow(rev ? Math.max(thr, 0.55) : thr, 0.7);
          e.n = e.n < 61 ? approach(e.n, 62, 7.5, dt) : e.n + (target - e.n) * (1 - Math.exp(-dt / d.lag));
          const x = clamp((e.n - 62) / 38, 0, 1);
          e.pf = e.n < 62 ? d.idle * clamp((e.n - 12) / 50, 0, 1) : d.idle + (1 - d.idle) * Math.pow(x, 1.45);
          e.rev = approach(e.rev, rev ? 1 : 0, 1.2, dt);
          e.temp = approach(e.temp, 420 + 330 * e.pf + (e.n < 55 ? 180 : 0), 120, dt);
        }
        T = this.propThrust(e.pf, V, sig) * (1 - e.rev * (1 + d.reverse));
        e.n1 = e.running ? lerp(d.rpmIdle, d.rpmMax, clamp(e.pf * 3, 0, 1)) : approach(e.n1, e.n * 12, 400, dt);
        e.oilP = approach(e.oilP, e.n > 20 ? 60 + e.n * 0.4 : e.n * 2, 40, dt);
        e.oilT = approach(e.oilT, e.running ? 70 + 20 * e.pf : 20, 0.6, dt);
        e.ff = e.running ? d.sfc * d.power * Math.max(e.pf, 0.12) * Math.pow(sig, 0.75) : 0;
      } else {
        const k = i + 1, master = s['master' + k], other = this.eng[1 - i];
        const air = this.apu.avail || (other && other.running && other.n1 > 25);
        e.starter = master && !e.running && s.engMode === 1 && air && this.powered;
        if (!e.running) {
          if (e.starter) { e.n = approach(e.n, 26, 5, dt); if (e.n > 20 && hasFuel && s.fuelPumps && !e.failed) e.running = true; }
          else e.n = approach(e.n, clamp(V * 0.12, 0, 15), 4, dt);
          e.n1 = approach(e.n1, e.n * 0.2 + clamp(V * 0.08, 0, 12), 3, dt);
          e.temp = approach(e.temp, 20 + e.n * 4, 40, dt);
        } else {
          if (!master || !hasFuel || e.failed) e.running = false;
          const rev = c.reverse && onGnd;
          const target = d.idleN1 + (100 - d.idleN1) * (rev ? Math.max(thr, 0.7) : thr);
          if (e.n < 59) { e.n = approach(e.n, 60, 5, dt); e.n1 = approach(e.n1, d.idleN1, 2.4, dt); }
          else { const dn = clamp((target - e.n1) * 1.3, -13, 6 + e.n1 * 0.24); e.n1 += dn * dt; e.n = 60 + 40 * clamp((e.n1 - d.idleN1) / (100 - d.idleN1), 0, 1.05); }
          e.rev = approach(e.rev, rev ? 1 : 0, 0.7, dt);
          e.temp = approach(e.temp, 380 + 480 * Math.pow(e.n1 / 100, 1.4) + (e.n < 55 ? 150 : 0), 90, dt);
        }
        T = e.running ? this.jetThrust(e.n1, sig, o.mach) * (1 - e.rev * (1 + d.reverse)) : 0;
        e.oilP = approach(e.oilP, e.n > 15 ? 40 + e.n * 0.5 : 0, 30, dt);
        e.oilT = approach(e.oilT, e.running ? 75 + 25 * e.n1 / 100 : 20, 0.5, dt);
        e.ff = e.running ? Math.max(0.09, d.sfc * Math.abs(this.jetThrust(e.n1, sig, o.mach)) * (1 + o.mach * 0.9)) : 0;
      }
      if (e.running && !was) this.events.push({ type: 'engineStart', i });
      if (!e.running && was) this.events.push({ type: 'engineStop', i });
      e.thrust = T; this.fm.in.thrust[i] = T;
      this.fuel = Math.max(0, this.fuel - e.ff * dt);
    }
    if (t === 'jet') {
      const want = s.apuMaster && this.powered && hasFuel && this.apuStarted;
      if (!s.apuMaster) this.apuStarted = false;
      this.apu.n = approach(this.apu.n, want ? 100 : 0, want ? 14 : 20, dt);
      this.apu.avail = this.apu.n > 95;
      if (this.apu.n > 5) this.fuel = Math.max(0, this.fuel - 0.03 * dt);
    }
  }
  startApu() { if (this.sw.apuMaster && this.powered) { this.apuStarted = true; this.events.push({ type: 'apu' }); } }
  anyRunning() { return this.eng.some((e) => e.running); }
  allRunning() { return this.eng.every((e) => e.running); }

  // Alles in der richtigen Reihenfolge einschalten und die Triebwerke starten (Taste E)
  autoStart() {
    const s = this.sw, t = this.def.type;
    Object.assign(s, { battery: true, avionics: true, beacon: true, nav: true });
    if (t === 'piston') Object.assign(s, { alternator: true, fuelValve: true, fuelPump: false, magneto: 3 });
    if (t === 'turboprop') Object.assign(s, { gen1: true, gen2: true, fuelPump1: true, fuelPump2: true, cond1: true, cond2: true });
    if (t === 'jet') Object.assign(s, { fuelPumps: true, master1: true, master2: true, engMode: 0, seatbelt: true });
    this.ctl.mixture = 1;
    for (const e of this.eng) if (!e.failed) this.settleEngine(e, 0);
    for (const e of this.eng) e.pf = this.def.engine.idle || 0;
    this.events.push({ type: 'engineStart', i: 0 });
  }

  // ---------- Strom ----------
  updateElectrics(dt) {
    const s = this.sw, t = this.def.type;
    let gen = false;
    if (t === 'piston') gen = s.alternator && this.eng[0].running && this.eng[0].n > 800;
    if (t === 'turboprop') gen = (s.gen1 && this.eng[0].running && this.eng[0].n > 55) || (s.gen2 && this.eng[1].running && this.eng[1].n > 55);
    if (t === 'jet') gen = this.eng.some((e) => e.running && e.n > 55) || this.apu.avail;
    const bat = s.battery;
    const target = bat ? (gen ? 28.2 : 24.4) : 0;
    this.bus = approach(this.bus, target, 400, dt);
    this.gen = gen && bat; this.powered = this.bus > 20; this.avionics = this.powered && (t === 'jet' ? true : s.avionics);
    this.warn.lowVolt = this.powered && !gen;
  }

  // ---------- Navigation: Leitstrahl auf die gewaehlte Landebahn ----------
  updateNav() {
    const n = this.nav, t = n.target, p = this.fm.pos;
    if (!t) { n.valid = n.gsValid = false; return; }
    // t: { x, z (Schwelle), course (rechtweisend), elev, len, apt }
    const cr = t.course * DEG, ux = Math.sin(cr), uz = -Math.cos(cr);
    const dx = p.x - t.x, dz = p.z - t.z;
    const along = dx * ux + dz * uz;                 // positiv hinter der Schwelle
    const xtk = dx * -uz + dz * ux;                  // positiv rechts der Anfluglinie
    n.xtk = xtk; n.along = along;
    const dLoc = t.len + 300 - along;                // Abstand zum Sender am fernen Bahnende
    n.locDev = Math.atan2(xtk, Math.max(dLoc, 1)) * R2D;
    const dAim = 300 - along;
    n.gsAngle = Math.atan2(p.y - this.def.phys.restHeight - t.elev, Math.max(dAim, 1)) * R2D;
    n.gsDev = n.gsAngle - 3;
    n.dist = Math.hypot(dx, dz); n.distNm = n.dist / NM;
    n.brg = wrap360(Math.atan2(-dx, dz) * R2D);
    n.valid = this.avionics && along < 300 && n.dist < 55000 && Math.abs(n.locDev) < 40;
    n.gsValid = n.valid && n.dist < 28000 && dAim > 100;
  }

  // ---------- Steuerung, Hilfen, Autopilot ----------
  updateControls(dt) {
    const o = this.fm.out, f = this.fm.in, def = this.def, inp = this.input, ap = this.ap, c = this.ctl;
    const iasKt = o.ias / KT, air = !o.onGround;
    const pDeg = -this.fm.w.z * R2D, qDeg = this.fm.w.x * R2D;
    // Ausschlag mit zunehmender Fahrt begrenzen, damit die Tasten nicht zu grob wirken
    const vref = def.speeds.vy * 1.1;
    const ks = clamp((vref * vref) / Math.max(iasKt * iasKt, 1), 0.22, 1) * (inp.analog ? 1 : def.keyAuthority);
    let elev = 0, ail = 0, rud = inp.yaw;
    const override = Math.abs(inp.pitch) > 0.75 || Math.abs(inp.roll) > 0.75;

    if (ap.on && (override || (o.stall > 0.5 && air) || !this.avionics)) this.apOff(true);

    if (ap.on) {
      const bankLim = def.ap.bank;
      let bankT = 0;
      if (ap.apr && ap.lat !== 'LOC' && this.nav.valid && Math.abs(this.nav.locDev) < 2.2 && Math.abs(wrap180(o.track - this.nav.target.course)) < 95) { ap.lat = 'LOC'; this.events.push({ type: 'mode' }); }
      if (ap.apr && ap.lat === 'LOC' && ap.vert !== 'GS' && this.nav.gsValid && Math.abs(this.nav.gsDev) < 0.12) { ap.vert = 'GS'; this.events.push({ type: 'mode' }); }
      if (ap.lat === 'HDG') bankT = clamp(wrap180(toTrue(ap.hdg) - o.heading) * 1.3, -bankLim, bankLim);
      else if (ap.lat === 'LOC' && this.nav.target) {
        const gain = clamp(8 + 30 * clamp(this.nav.dist / 20000, 0, 1), 8, 38);
        const trackT = this.nav.target.course - clamp(this.nav.locDev * gain, -40, 40);
        bankT = clamp(wrap180(trackT - o.track) * 1.5, -bankLim, bankLim);
      } else if (ap.lat === 'NAV' && this.nav.target) bankT = clamp(wrap180(this.nav.brg - o.track) * 1.3, -bankLim, bankLim);
      ap.bankCmd = approach(ap.bankCmd, bankT, 7, dt);
      ail = clamp(def.ap.kRoll * (ap.bankCmd - o.bank) - def.ap.kRollD * pDeg, -1, 1);

      let vsT = 0;
      const altM = this.fm.pos.y, selM = ap.alt * FT, err = selM - altM, lim = def.ap.vsMax * FT / 60;
      if (ap.vert === 'VS') {
        vsT = ap.vs * FT / 60;
        if (Math.abs(err) < Math.max(25, Math.abs(o.vs) * 6) && (err * vsT >= 0)) { ap.vert = 'ALT'; this.events.push({ type: 'mode' }); }
      }
      if (ap.vert === 'ALT') vsT = clamp(err * 0.14, -lim, lim);
      if (ap.vert === 'GS') { const gam = 3 + clamp(this.nav.gsDev * 2.6, -2.5, 3); vsT = -o.gs * Math.tan(gam * DEG); }
      if (ap.vert === 'PITCH') vsT = o.vs;
      const vsErr = vsT - o.vs;
      if (ap.vert !== 'PITCH') ap.thetaI = clamp(ap.thetaI + vsErr * 0.22 * dt, -12, 20);
      let thetaC = clamp(ap.thetaI + (ap.vert === 'PITCH' ? 0 : vsErr * 0.55), -12, 20);
      if (iasKt < this.stallKt() * 1.1 && air) thetaC = Math.min(thetaC, o.pitch - 2);     // nicht in den Stroemungsabriss steigen
      elev = clamp(def.ap.kPitch * (thetaC - o.pitch) - def.ap.kPitchD * qDeg, -1, 1);
      c.trim = clamp(c.trim + clamp(elev * 0.6, -0.12, 0.12) * dt, -1, 1);
      this.fbw.pitch = o.pitch; this.fbw.bank = o.bank;
      if (ap.vert === 'GS' && o.agl < 12 && def.type !== 'jet') this.apOff(true);
    } else if (def.fbw && air && iasKt > 70) {
      // Steuerung ueber Rechner: der Griff gibt Drehraten vor, losgelassen bleibt die Lage stehen
      const fb = this.fbw;
      if (!fb.active) { fb.active = true; fb.pitch = o.pitch; fb.bank = o.bank; }
      fb.bank = clamp(fb.bank + inp.roll * 15 * dt, -67, 67);
      if (Math.abs(inp.roll) < 0.05 && Math.abs(fb.bank) > 33) fb.bank = approach(fb.bank, 33 * Math.sign(fb.bank), 5, dt);
      fb.pitch = clamp(fb.pitch + inp.pitch * 3.2 * dt, -15, 25);
      if (iasKt < this.stallKt() * 1.06) fb.pitch = Math.min(fb.pitch, o.pitch - 1);
      ail = clamp(def.ap.kRoll * (fb.bank - o.bank) - def.ap.kRollD * pDeg, -1, 1);
      elev = clamp(def.ap.kPitch * 1.3 * (fb.pitch - o.pitch) - def.ap.kPitchD * qDeg, -1, 1);
      c.trim = clamp(c.trim + clamp(elev * 0.8, -0.15, 0.15) * dt, -1, 1);
    } else {
      this.fbw.active = false;
      elev = clamp(inp.pitch * ks, -1, 1); ail = clamp(inp.roll * ks, -1, 1);
      if (def.fbw && o.agl < 5 && o.pitch > 7.5) elev = Math.min(elev, clamp((10.5 - o.pitch) * 0.25, -0.3, 1));   // Schutz vor Heckaufsetzer beim Abheben
      if (this.assist.autoTrim && air && Math.abs(inp.pitch) > 0.1) c.trim = clamp(c.trim + inp.pitch * 0.11 * dt * (def.fbw ? 0.5 : 1), -1, 1);
    }

    // Automatische Schubregelung (Jet)
    if (ap.athr && def.type === 'jet' && air) {
      const acc = (iasKt - (this._lastIas ?? iasKt)) / dt;
      c.throttle = clamp(c.throttle + clamp((ap.spd - iasKt) * 0.02 - acc * 0.09, -0.3, 0.3) * dt, 0, 0.95);
    } else if (ap.athr && o.onGround) ap.athr = c.throttle > 0.5;
    this._lastIas = iasKt;

    // Seitenruder: Kurvenkoordination in der Luft, Bugrad am Boden
    if (air && (this.assist.autoRudder || ap.on || def.fbw)) rud = clamp(rud + clamp(o.beta * 7, -0.6, 0.6) + this.fm.w.y * 0.25, -1, 1);
    const gs = o.gs;
    f.steer = o.noseOnGround ? rud * def.steerMax * clamp(1 - gs / 32, 0.1, 1) : 0;
    const rs = 1 - Math.exp(-dt / 0.07);
    f.elevator += (elev - f.elevator) * rs; f.aileron += (ail - f.aileron) * rs; f.rudder += (clamp(rud * clamp(ks * 1.6, 0.4, 1), -1, 1) - f.rudder) * rs;
    f.trim = c.trim;
    this.surf.elevator = f.elevator + c.trim * 0.3; this.surf.aileron = f.aileron; this.surf.rudder = f.rudder;

    // Klappen, Fahrwerk, Stoerklappen, Bremsen
    c.flapPos = approach(c.flapPos, c.flapIdx, def.type === 'jet' ? 0.3 : 0.4, dt); f.flaps = c.flapPos;
    if (def.retract) {
      if (!c.gearDown && o.onGround) c.gearDown = true;
      const gp = approach(c.gearPos, c.gearDown ? 1 : 0, def.type === 'jet' ? 0.14 : 0.2, this.powered ? dt : 0);
      if ((gp === 1 || gp === 0) && gp !== c.gearPos) this.events.push({ type: 'gearLocked', down: gp === 1 });
      c.gearPos = gp; f.gear = gp;
    } else { c.gearPos = 1; f.gear = 1; }
    if (def.type === 'jet') {
      const ground = o.onGround && c.throttle < 0.15 && (c.spoilerArm || c.reverse) && gs > 20 * KT;
      if (ground) this.gndSpoiler = true; if (!o.onGround || c.throttle > 0.3 || gs < 15 * KT) this.gndSpoiler = false;
      c.spoilerPos = approach(c.spoilerPos, this.gndSpoiler ? 1 : c.speedbrake * 0.5, 1.5, dt); f.spoiler = c.spoilerPos;
      let br = c.brake;
      if (c.autobrake && o.onGround && this.gndSpoiler) br = Math.max(br, [0, 0.3, 0.55, 1][c.autobrake]);
      if (c.autobrake && c.brake > 0.5 && o.onGround && gs < 40 * KT) c.autobrake = 0;
      f.brake = Math.max(br, c.parkBrake ? 1 : 0);
    } else f.brake = Math.max(c.brake, c.parkBrake ? 1 : 0);
    if (c.reverse && !o.onGround) c.reverse = false;
  }

  // Ueberziehgeschwindigkeit fuer die aktuelle Klappenstellung (Knoten)
  stallKt() { const sp = this.def.speeds, n = this.def.phys.flaps.length - 1; return sp.vs1 - (sp.vs1 - sp.vs0) * Math.pow(this.ctl.flapPos / n, 0.7); }
  apOff(warn) { if (!this.ap.on) return; this.ap.on = false; this.ap.apr = false; this.fbw.active = false; this.events.push({ type: 'apOff', warn }); }
  apToggle() {
    if (this.ap.on) return this.apOff(false);
    if (!this.avionics || this.fm.out.onGround) { this.events.push({ type: 'deny' }); return; }
    const o = this.fm.out, ap = this.ap;
    ap.on = true; ap.bankCmd = o.bank; ap.thetaI = o.pitch;
    if (ap.lat === 'ROLL') { ap.lat = 'HDG'; ap.hdg = Math.round(toMag(o.heading)); }
    if (ap.vert === 'PITCH') { ap.vert = 'ALT'; ap.alt = Math.round(this.fm.pos.y / FT / 100) * 100; }
    this.events.push({ type: 'apOn' });
  }
  apMode(m) {
    const ap = this.ap, o = this.fm.out;
    if (!this.avionics) return;
    if (m === 'HDG') { ap.lat = 'HDG'; ap.apr = false; }
    if (m === 'NAV' && this.nav.target) { ap.lat = 'NAV'; ap.apr = false; }
    if (m === 'APR' && this.nav.target) { ap.apr = !ap.apr; if (!ap.apr) { if (ap.lat === 'LOC') ap.lat = 'HDG'; if (ap.vert === 'GS') ap.vert = 'ALT'; } }
    if (m === 'ALT') { ap.vert = 'ALT'; ap.alt = Math.round(this.fm.pos.y / FT / 100) * 100; }
    if (m === 'VS') { ap.vert = 'VS'; if (ap.vs === 0) ap.vs = Math.round(o.vs / FT * 60 / 100) * 100; ap.thetaI = o.pitch; }
    if (m === 'ATHR' && this.def.type === 'jet') { ap.athr = !ap.athr; if (ap.athr) ap.spd = Math.round(o.ias / KT); }
    if (m === 'HDGSYNC') ap.hdg = Math.round(toMag(o.heading));
    this.events.push({ type: 'mode' });
  }

  setFlaps(i) { const n = this.def.phys.flaps.length - 1, v = clamp(i, 0, n); if (v !== this.ctl.flapIdx) { this.ctl.flapIdx = v; this.events.push({ type: 'flaps' }); } }
  toggleGear() { if (!this.def.retract) return; if (this.fm.out.onGround && this.ctl.gearDown) { this.events.push({ type: 'deny' }); return; } this.ctl.gearDown = !this.ctl.gearDown; this.events.push({ type: 'gear' }); }

  // ---------- Hauptschritt ----------
  update(dt, env) {
    this.env = env; this.time += dt;
    this.updateElectrics(dt);
    this.updateEngines(dt);
    this.updateNav();
    this.updateControls(dt);
    const h = 1 / 240; let n = Math.max(1, Math.round(dt / h)); const sub = dt / n;
    for (let i = 0; i < n; i++) this.fm.step(sub, env);
    for (const ev of this.fm.events) this.events.push(ev); this.fm.events.length = 0;
    this.updateInstruments(dt);
  }

  updateInstruments(dt) {
    const o = this.fm.out, I = this.inst, def = this.def, W = this.warn, c = this.ctl;
    I.ias = o.ias / KT; I.tas = o.tas / KT; I.gs = o.gs / KT; I.mach = o.mach;
    I.alt = this.fm.pos.y / FT + (this.baro - this.qnh) * 27;
    I.vs += ((o.vs / FT * 60) - I.vs) * (1 - Math.exp(-dt / 0.6));
    I.hdg = toMag(o.heading); I.track = toMag(o.track); I.pitch = o.pitch; I.bank = o.bank;
    I.slip += (clamp(o.slip, -0.3, 0.3) - I.slip) * (1 - Math.exp(-dt / 0.25));
    I.turn += (o.turnRate - I.turn) * (1 - Math.exp(-dt / 0.3));
    I.g = o.g; I.agl = Math.max(0, o.agl) / FT; I.aoa = o.alpha * R2D;
    const air = !o.onGround; if (air) this.airTime += dt; else this.airTime = 0;
    W.stall = air && o.stallMargin < 3.6 * DEG && I.ias > 15 && this.airTime > 1.5;
    W.overspeed = I.ias > def.speeds.vne || (def.speeds.mmo && o.mach > def.speeds.mmo + 0.005);
    const vfe = Array.isArray(def.speeds.vfe) ? def.speeds.vfe[Math.max(0, Math.round(c.flapPos) - 1)] : def.speeds.vfe;
    W.flapSpeed = c.flapPos > 0.2 && I.ias > vfe + 3;
    W.gear = def.retract && air && c.gearPos < 1 && ((I.agl < 600 && c.throttle < 0.25) || c.flapIdx >= def.phys.flaps.length - 1);
    W.lowFuel = this.fuel < def.fuel.cap * def.fuel.dens * 0.08;
    W.oil = this.eng.some((e) => e.running && e.oilP < 20);
    W.pullUp = def.type === 'jet' && air && I.agl < 1500 && I.agl > 30 && c.gearPos < 1 && -I.vs > 1000 + I.agl * 2.2;
  }
}
