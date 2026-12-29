// Flugphysik: starrer Koerper mit sechs Freiheitsgraden. Keine Abhaengigkeit von der 3D-Bibliothek,
// damit sich das Modell auch ohne Browser testen laesst.
//
// Achsen des Flugzeugs (wie in der Szene): +x rechts, +y oben, +z hinten. Die Nase zeigt nach -z.
// Welt: +x Ost, +y oben, +z Sued.
// Eingaben: elevator > 0 zieht (Nase hoch), aileron > 0 rollt nach rechts, rudder > 0 giert nach rechts.

export const G = 9.80665;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Normatmosphaere (ISA)
export function atmosphere(h) {
  const hh = clamp(h, -500, 20000);
  const T = hh < 11000 ? 288.15 - 0.0065 * hh : 216.65;
  const p = hh < 11000 ? 101325 * Math.pow(T / 288.15, 5.25588) : 22632 * Math.exp(-(hh - 11000) / 6341.6);
  return { T, p, rho: p / (287.053 * T), a: Math.sqrt(1.4 * 287.053 * T) };
}

// Quaternionen als {x,y,z,w}; q dreht vom Flugzeug in die Welt
export function qRot(q, v, o = {}) {
  const { x, y, z, w } = q, vx = v.x, vy = v.y, vz = v.z;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  o.x = vx + w * tx + (y * tz - z * ty); o.y = vy + w * ty + (z * tx - x * tz); o.z = vz + w * tz + (x * ty - y * tx);
  return o;
}
export function qRotInv(q, v, o = {}) {
  const x = -q.x, y = -q.y, z = -q.z, w = q.w, vx = v.x, vy = v.y, vz = v.z;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  o.x = vx + w * tx + (y * tz - z * ty); o.y = vy + w * ty + (z * tx - x * tz); o.z = vz + w * tz + (x * ty - y * tx);
  return o;
}
export function qFromEuler(headingDeg, pitchDeg, bankDeg) {
  // Kurs im Uhrzeigersinn von Nord (-z), Nase hoch positiv, rechte Flaeche unten positiv
  const h = -headingDeg * Math.PI / 360, p = pitchDeg * Math.PI / 360, b = -bankDeg * Math.PI / 360;
  const qy = { x: 0, y: Math.sin(h), z: 0, w: Math.cos(h) }, qx = { x: Math.sin(p), y: 0, z: 0, w: Math.cos(p) }, qz = { x: 0, y: 0, z: Math.sin(b), w: Math.cos(b) };
  return qMul(qMul(qy, qx), qz);
}
export function qMul(a, b) {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}
export function eulerFromQ(q) {
  const f = qRot(q, { x: 0, y: 0, z: -1 }), r = qRot(q, { x: 1, y: 0, z: 0 }), u = qRot(q, { x: 0, y: 1, z: 0 });
  const heading = (Math.atan2(f.x, -f.z) * 180 / Math.PI + 360) % 360;
  const pitch = Math.asin(clamp(f.y, -1, 1)) * 180 / Math.PI;
  const bank = Math.atan2(-r.y, u.y) * 180 / Math.PI;
  return { heading, pitch, bank };
}

export class FlightModel {
  constructor(phys) {
    this.p = phys;
    this.pos = { x: 0, y: 1000, z: 0 };
    this.vel = { x: 0, y: 0, z: 0 };
    this.q = { x: 0, y: 0, z: 0, w: 1 };
    this.w = { x: 0, y: 0, z: 0 };          // Drehraten im Flugzeugsystem (rad/s)
    this.in = { elevator: 0, aileron: 0, rudder: 0, trim: 0, flaps: 0, gear: 1, brake: 0, spoiler: 0, thrust: phys.engPos.map(() => 0), steer: 0 };
    this.mass = phys.mass;
    this.out = { ias: 0, tas: 0, alpha: 0, beta: 0, g: 1, onGround: false, wheelsOnGround: 0, agl: 0, vs: 0, heading: 0, pitch: 0, bank: 0, gs: 0, track: 0, mach: 0, stall: 0, slip: 0, turnRate: 0, rho: 1.225, noseOnGround: false };
    this.events = [];       // Aufsetzen, Bruch und aehnliches fuer Ton und Flugschule
    this.crashed = null;
    this.gearComp = phys.gear.map(() => 0);
    this._fb = { x: 0, y: 0, z: 0 }; this._tb = { x: 0, y: 0, z: 0 };
    this.gust = { x: 0, y: 0, z: 0 };
  }

  setState({ x, y, z, heading = 0, pitch = 0, bank = 0, speed = 0 }) {
    this.pos = { x, y, z }; this.q = qFromEuler(heading, pitch, bank);
    this.vel = qRot(this.q, { x: 0, y: 0, z: -speed }); this.w = { x: 0, y: 0, z: 0 };
    this.crashed = null; this.events.length = 0; this.gearComp.fill(0);
  }

  // env: { groundAt(x, z) -> Hoehe, wind: {x,y,z} in der Welt, turb: 0..1, water: bool-Funktion optional }
  step(dt, env) {
    const p = this.p, s = this.in, o = this.out;
    if (this.crashed) { this.vel.x *= 0.9; this.vel.y = Math.min(this.vel.y, 0) * 0.5; this.vel.z *= 0.9; this.w.x = this.w.y = this.w.z = 0; return; }
    const atm = atmosphere(this.pos.y); o.rho = atm.rho;

    // Boeen: gefiltertes Rauschen
    if (env.turb > 0) {
      const k = Math.exp(-dt / 1.6), a = env.turb * 2.2 * Math.sqrt(1 - k * k);
      this.gust.x = this.gust.x * k + a * (Math.random() * 2 - 1) * 1.7; this.gust.y = this.gust.y * k + a * (Math.random() * 2 - 1) * 1.2; this.gust.z = this.gust.z * k + a * (Math.random() * 2 - 1) * 1.7;
    } else { this.gust.x = this.gust.y = this.gust.z = 0; }

    // Anstroemung im Flugzeugsystem
    const va = { x: this.vel.x - env.wind.x - this.gust.x, y: this.vel.y - env.wind.y - this.gust.y, z: this.vel.z - env.wind.z - this.gust.z };
    const vb = qRotInv(this.q, va);
    const u = -vb.z, v = vb.x, wd = -vb.y;           // vorwaerts, rechts, abwaerts
    const V = Math.hypot(u, v, wd), Vs = Math.max(V, 1);
    const alpha = Math.atan2(wd, Math.max(u, 0.1));
    const beta = Math.asin(clamp(v / Vs, -1, 1));
    const qbar = 0.5 * atm.rho * V * V;
    const mach = V / atm.a;

    // Klappen: stufenlos zwischen den Rasten interpolieren
    const fl = p.flaps, fi = clamp(s.flaps, 0, fl.length - 1), f0 = Math.floor(fi), f1 = Math.min(fl.length - 1, f0 + 1), ft = fi - f0;
    const dCLf = fl[f0].dCL + (fl[f1].dCL - fl[f0].dCL) * ft, dCDf = fl[f0].dCD + (fl[f1].dCD - fl[f0].dCD) * ft;
    const dAsf = (fl[f0].dAs || 0) + ((fl[f1].dAs || 0) - (fl[f0].dAs || 0)) * ft, dCmf = (fl[f0].dCm || 0) + ((fl[f1].dCm || 0) - (fl[f0].dCm || 0)) * ft;

    // Auftrieb mit Stroemungsabriss
    const aS = p.aStall + dAsf, aSn = -p.aStallNeg;
    const sig = Math.max(sstep(aS - 0.02, aS + 0.10, alpha), sstep(-aSn - 0.02, -aSn + 0.10, -alpha));
    const CLlin = p.CL0 + dCLf + p.CLa * alpha - (p.spoilerCL || 0) * s.spoiler;
    const CLfp = 1.05 * Math.sin(2 * alpha);
    let CL = CLlin * (1 - sig) + CLfp * sig + p.CLde * s.elevator * p.maxElev * (1 - 0.6 * sig);
    const AR = p.b * p.b / p.S, kInd = 1 / (Math.PI * p.e * AR);
    // Bodeneffekt: weniger induzierter Widerstand dicht ueber dem Boden
    const hb = Math.max(o.agl, 0) / p.b, ge = o.agl < p.b ? (16 * hb * 16 * hb) / (1 + 16 * hb * 16 * hb) : 1;
    const wave = mach > p.mCrit ? 18 * (mach - p.mCrit) * (mach - p.mCrit) : 0;
    const CD = p.CD0 + dCDf + p.gearCD * s.gear + (p.spoilerCD || 0) * s.spoiler + kInd * CLlin * CLlin * (0.35 + 0.65 * ge) * (1 - sig) + sig * (0.12 + 1.7 * Math.sin(alpha) * Math.sin(alpha)) + wave + 0.6 * beta * beta;
    const CY = p.CYb * beta + p.CYdr * s.rudder * p.maxRud;

    const b2V = p.b / (2 * Math.max(V, 12)), c2V = p.c / (2 * Math.max(V, 12));
    const pr = -this.w.z, qr = this.w.x, rr = -this.w.y;      // Roll-, Nick-, Gierrate (Luftfahrt-Vorzeichen)
    const ctrl = 1 - 0.55 * sig;
    const Cl = p.Clb * beta + p.Clp * pr * b2V * (1 - 0.5 * sig) + p.Clr * rr * b2V * (1 + 2.5 * sig) + p.Clda * s.aileron * p.maxAil * ctrl + p.Cldr * s.rudder * p.maxRud;
    const Cm = p.Cm0 + dCmf + p.Cma * alpha * (1 - sig) + p.Cmq * qr * c2V + p.Cmde * (s.elevator * p.maxElev + s.trim * p.trimRange) * ctrl - 0.35 * sig * Math.sign(alpha) - (p.spoilerCm || 0) * s.spoiler;
    const Cn = p.Cnb * beta + p.Cnp * pr * b2V + p.Cnr * rr * b2V + p.Cnda * s.aileron * p.maxAil + p.Cndr * s.rudder * p.maxRud;

    // Kraefte: Auftrieb senkrecht zur Anstroemung, Widerstand entgegen
    const L = qbar * p.S * CL, D = qbar * p.S * CD, Y = qbar * p.S * CY;
    const ca = Math.cos(alpha), sa = Math.sin(alpha);
    let Fx = -D * ca + L * sa, Fz = -D * sa - L * ca, Fy = Y;   // Luftfahrt: x vorn, y rechts, z unten
    let Mx = qbar * p.S * p.b * Cl, My = qbar * p.S * p.c * Cm, Mz = qbar * p.S * p.b * Cn;

    // Schub
    let Ttot = 0;
    for (let i = 0; i < p.engPos.length; i++) {
      const T = s.thrust[i]; Ttot += T; Fx += T;
      Mz -= T * p.engPos[i][0];                     // Triebwerk rechts drueckt die Nase nach links
      My += T * (p.thrustArm || 0);
    }
    if (p.propYaw) Mz -= p.propYaw * Ttot * clamp(1 - V / 60, 0, 1);    // Linksdrall des Propellers bei viel Leistung und wenig Fahrt

    const fb = this._fb, tb = this._tb;
    fb.x = Fy; fb.y = -Fz; fb.z = -Fx;
    tb.x = My; tb.y = -Mz; tb.z = -Mx;

    // Fahrwerk und Bodenberuehrung
    const gY = env.groundAt(this.pos.x, this.pos.z);
    o.agl = this.pos.y - gY - p.restHeight;
    let fw = { x: 0, y: -this.mass * G, z: 0 };
    const tw = qRot(this.q, fb); fw.x += tw.x; fw.y += tw.y; fw.z += tw.z;
    let torqueW = null, wheels = 0, nose = false;
    if (o.agl < p.b * 0.8 + 6) {
      const e = 1.5, hx = env.groundAt(this.pos.x + e, this.pos.z) - env.groundAt(this.pos.x - e, this.pos.z), hz = env.groundAt(this.pos.x, this.pos.z + e) - env.groundAt(this.pos.x, this.pos.z - e);
      let nx = -hx / (2 * e), ny = 1, nz = -hz / (2 * e); const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const fwd = qRot(this.q, { x: 0, y: 0, z: -1 }), right = qRot(this.q, { x: 1, y: 0, z: 0 });
      torqueW = { x: 0, y: 0, z: 0 };
      const wW = qRot(this.q, this.w);
      const water = gY < 0.2;
      const pts = p.gear.length + p.contacts.length;
      for (let i = 0; i < pts; i++) {
        const isGear = i < p.gear.length, g = isGear ? p.gear[i] : null;
        if (isGear && s.gear < 0.98 && !p.fixedGear) { this.gearComp[i] = 0; continue; }
        const lp = isGear ? g.pos : p.contacts[i - p.gear.length];
        const r = qRot(this.q, { x: lp[0], y: lp[1], z: lp[2] });
        const px = this.pos.x + r.x, py = this.pos.y + r.y, pz = this.pos.z + r.z;
        const gh = gY + (r.x * hx + r.z * hz) / (2 * e);
        const pen = gh - py;
        if (isGear) this.gearComp[i] = clamp(pen, 0, 0.4);
        if (pen <= 0) continue;
        // Geschwindigkeit des Beruehrpunkts
        const vx = this.vel.x + (wW.y * r.z - wW.z * r.y), vy = this.vel.y + (wW.z * r.x - wW.x * r.z), vz = this.vel.z + (wW.x * r.y - wW.y * r.x);
        const vn = vx * nx + vy * ny + vz * nz;
        if (!isGear || water) {
          const spd = Math.hypot(vx, vy, vz);
          if (water && pen > 0.3) { this.crashed = 'water'; this.events.push({ type: 'crash', why: 'water' }); return; }
          if (!isGear && (vn < -2.5 || spd > 12)) { this.crashed = 'ground'; this.events.push({ type: 'crash', why: 'ground', speed: spd }); return; }
        }
        const k = isGear ? g.k : this.mass * 60, c = isGear ? g.c : this.mass * 6;
        let N = k * pen - c * vn; if (N < 0) N = 0;
        if (isGear) {
          wheels++; if (g.steer) nose = true;
          if (!this._wasGround && vn < -0.3) this._touchVs = Math.max(this._touchVs || 0, -vn);
          if (vn < -(p.gearLimit || 5.5)) { this.crashed = 'hard'; this.events.push({ type: 'crash', why: 'hard', vs: -vn }); return; }
        }
        // Reifen: Laengs- und Querrichtung in der Bodenebene
        let lx = fwd.x, ly = fwd.y, lz = fwd.z;
        if (isGear && g.steer && s.steer) { const cs = Math.cos(s.steer), sn = Math.sin(s.steer); lx = fwd.x * cs + right.x * sn; ly = fwd.y * cs + right.y * sn; lz = fwd.z * cs + right.z * sn; }
        const ld = lx * nx + ly * ny + lz * nz; lx -= ld * nx; ly -= ld * ny; lz -= ld * nz; const ll = Math.hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
        const sx = ly * nz - lz * ny, sy = lz * nx - lx * nz, sz = lx * ny - ly * nx;      // quer = laengs x normal
        const vl = vx * lx + vy * ly + vz * lz, vq = vx * sx + vy * sy + vz * sz;
        const brake = isGear ? (g.brake ? s.brake : 0) : 1;
        const muL = isGear ? (p.muRoll || 0.02) + brake * (p.muBrake || 0.5) : 0.6;
        const muQ = isGear ? (g.steer ? 0.7 : 0.8) : 0.6;
        const Fl = -muL * N * clamp(vl / 0.25, -1, 1), Fq = -muQ * N * clamp(vq / 0.6, -1, 1);
        const fx = N * nx + Fl * lx + Fq * sx, fy = N * ny + Fl * ly + Fq * sy, fz = N * nz + Fl * lz + Fq * sz;
        fw.x += fx; fw.y += fy; fw.z += fz;
        torqueW.x += r.y * fz - r.z * fy; torqueW.y += r.z * fx - r.x * fz; torqueW.z += r.x * fy - r.y * fx;
      }
      if (torqueW) { const t = qRotInv(this.q, torqueW); tb.x += t.x; tb.y += t.y; tb.z += t.z; }
    }
    if (wheels > 0 && !this._wasGround) { this.events.push({ type: 'touchdown', vs: this._touchVs || 0, wheels }); this._touchVs = 0; }
    if (wheels === 0 && this._wasGround) this.events.push({ type: 'liftoff' });
    this._wasGround = wheels > 0;
    o.wheelsOnGround = wheels; o.onGround = wheels > 0; o.noseOnGround = nose;

    // Integration
    const ax = fw.x / this.mass, ay = fw.y / this.mass, az = fw.z / this.mass;
    this.vel.x += ax * dt; this.vel.y += ay * dt; this.vel.z += az * dt;
    // Stillstand am Boden: kleine Restbewegung wegnehmen, damit das Flugzeug mit Bremse nicht kriecht
    if (wheels >= 3 && s.brake > 0.5 && Math.hypot(this.vel.x, this.vel.z) < 0.25 && Ttot < this.mass * 2.5) { this.vel.x *= 0.5; this.vel.z *= 0.5; this.w.y *= 0.5; }
    this.pos.x += this.vel.x * dt; this.pos.y += this.vel.y * dt; this.pos.z += this.vel.z * dt;
    const I = p.I, w = this.w;
    const wx = w.x + ((tb.x - (w.y * w.z * (I[2] - I[1]))) / I[0]) * dt;
    const wy = w.y + ((tb.y - (w.z * w.x * (I[0] - I[2]))) / I[1]) * dt;
    const wz = w.z + ((tb.z - (w.x * w.y * (I[1] - I[0]))) / I[2]) * dt;
    w.x = clamp(wx, -6, 6); w.y = clamp(wy, -6, 6); w.z = clamp(wz, -6, 6);
    const q = this.q, hx2 = w.x * dt * 0.5, hy2 = w.y * dt * 0.5, hz2 = w.z * dt * 0.5;
    const nq = { x: q.x + (q.w * hx2 + q.y * hz2 - q.z * hy2), y: q.y + (q.w * hy2 + q.z * hx2 - q.x * hz2), z: q.z + (q.w * hz2 + q.x * hy2 - q.y * hx2), w: q.w - (q.x * hx2 + q.y * hy2 + q.z * hz2) };
    const ql = Math.hypot(nq.x, nq.y, nq.z, nq.w); q.x = nq.x / ql; q.y = nq.y / ql; q.z = nq.z / ql; q.w = nq.w / ql;

    // Anzeigenwerte
    const eu = eulerFromQ(q);
    o.heading = eu.heading; o.pitch = eu.pitch; o.bank = eu.bank;
    o.tas = V; o.ias = V * Math.sqrt(atm.rho / 1.225); o.mach = mach; o.alpha = alpha; o.beta = beta;
    o.vs = this.vel.y; o.gs = Math.hypot(this.vel.x, this.vel.z);
    o.track = o.gs > 1 ? (Math.atan2(this.vel.x, -this.vel.z) * 180 / Math.PI + 360) % 360 : o.heading;
    const up = qRot(q, { x: 0, y: 1, z: 0 });
    o.g = (ax * up.x + (ay + G) * up.y + az * up.z) / G;
    const rgt = qRot(q, { x: 1, y: 0, z: 0 });
    o.slip = (ax * rgt.x + (ay + G) * rgt.y + az * rgt.z) / G;      // Kugel der Libelle: Querbeschleunigung
    o.turnRate = -qRot(q, w).y * 180 / Math.PI;                      // Kursaenderung in Grad pro Sekunde, rechts positiv
    o.stall = sig; o.stallMargin = aS - alpha; o.thrust = Ttot; o.qbar = qbar;
    if (this.pos.y < gY - 3) { this.crashed = 'ground'; this.events.push({ type: 'crash', why: 'ground' }); }
  }
}
