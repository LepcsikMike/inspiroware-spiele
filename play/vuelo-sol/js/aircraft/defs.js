// Die drei Flugzeuge: eigene Entwuerfe mit eigenen Namen. Physikwerte in SI-Einheiten, Winkel in Radiant.
// Fahrwerk und Beruehrpunkte: [x rechts, y oben, z hinten] relativ zum Schwerpunkt; Nase zeigt nach -z.
const D = Math.PI / 180;

export const AIRCRAFT = {
  pardela: {
    id: 'pardela', name: 'Pardela', kind: 'Schulflugzeug', blurb: 'Einmotoriger Hochdecker mit Kolbenmotor. Gutmütig, langsam, ideal zum Lernen.',
    facts: ['1 Kolbenmotor, 160 PS', 'Reise 110 Knoten', 'Starrfahrwerk', '2 Sitze nebeneinander'],
    type: 'piston', engines: 1, fbw: false, retract: false,
    speeds: { vs0: 45, vs1: 52, vr: 55, vx: 62, vy: 74, vapp: 65, vfe: 85, vno: 127, vne: 158, cruise: 105 },
    phys: {
      mass: 1040, S: 16.2, b: 11.0, c: 1.49, I: [1825, 2667, 1285],
      CL0: 0.30, CLa: 4.8, aStall: 15.5 * D, aStallNeg: 12 * D, CLde: 0.40, CD0: 0.032, e: 0.75, mCrit: 0.6,
      flaps: [{ deg: 0, dCL: 0, dCD: 0, dAs: 0, dCm: 0 }, { deg: 10, dCL: 0.22, dCD: 0.012, dAs: -0.6 * D, dCm: -0.01 }, { deg: 20, dCL: 0.42, dCD: 0.032, dAs: -1.2 * D, dCm: -0.02 }, { deg: 30, dCL: 0.58, dCD: 0.062, dAs: -2 * D, dCm: -0.03 }],
      Cm0: 0.05, Cma: -0.9, Cmq: -12.4, Cmde: 1.28, CYb: -0.31, CYdr: -0.15,
      Clb: -0.089, Clp: -0.47, Clr: 0.096, Clda: 0.178, Cldr: 0.0147, Cnb: 0.065, Cnp: -0.03, Cnr: -0.099, Cnda: -0.02, Cndr: 0.0657,
      maxElev: 24 * D, maxAil: 18 * D, maxRud: 17 * D, trimRange: 12 * D, gearCD: 0, fixedGear: true,
      engPos: [[0, 0, -1.6]], propYaw: 0.035, restHeight: 1.07, gearLimit: 5.6, muBrake: 0.45,
      gear: [{ pos: [0, -1.15, -1.58], k: 32000, c: 3200, steer: true }, { pos: [-1.05, -1.15, 0.45], k: 48000, c: 4600, brake: true }, { pos: [1.05, -1.15, 0.45], k: 48000, c: 4600, brake: true }],
      contacts: [[0, -0.35, -2.25], [0, 0.1, 5.1], [-5.2, 0.75, 0.3], [5.2, 0.75, 0.3], [0, -0.6, 0.6]],
    },
    engine: { power: 119000, eta: 0.8, tStatic: 2400, idle: 0.05, rpmIdle: 650, rpmMax: 2700, rpmStatic: 2350, lag: 0.35, sfc: 6.7e-8 },
    fuel: { cap: 150, start: 110, unit: 'L', dens: 0.72 },
    steerMax: 28 * D, keyAuthority: 0.6,
    ap: { bank: 22, vsMax: 800, kRoll: 0.035, kRollD: 0.012, kPitch: 0.045, kPitchD: 0.02 },
    eye: [-0.26, 0.52, -0.32],
  },

  guincho: {
    id: 'guincho', name: 'Guincho', kind: 'Reiseflugzeug', blurb: 'Zweimotorige Turboprop mit Einziehfahrwerk und Glascockpit. Schnell, kräftig, mit Autopilot.',
    facts: ['2 Turboprops, je 850 PS', 'Reise 240 Knoten', 'Einziehfahrwerk', '19 Sitze'],
    type: 'turboprop', engines: 2, fbw: false, retract: true,
    speeds: { vs0: 73, vs1: 87, vr: 95, vx: 105, vy: 125, vapp: 105, vfe: 155, vle: 180, vno: 250, vne: 265, cruise: 220, vmc: 86 },
    phys: {
      mass: 5200, S: 28.2, b: 16.6, c: 1.8, I: [28000, 48000, 25000],
      CL0: 0.25, CLa: 5.4, aStall: 15 * D, aStallNeg: 11 * D, CLde: 0.35, CD0: 0.026, e: 0.78, mCrit: 0.62,
      flaps: [{ deg: 0, dCL: 0, dCD: 0, dAs: 0, dCm: 0 }, { deg: 15, dCL: 0.35, dCD: 0.018, dAs: -1 * D, dCm: -0.01 }, { deg: 35, dCL: 0.8, dCD: 0.07, dAs: -2 * D, dCm: -0.03 }],
      Cm0: 0.04, Cma: -1.1, Cmq: -16, Cmde: 1.4, CYb: -0.45, CYdr: -0.2,
      Clb: -0.095, Clp: -0.5, Clr: 0.1, Clda: 0.15, Cldr: 0.012, Cnb: 0.09, Cnp: -0.03, Cnr: -0.14, Cnda: -0.012, Cndr: 0.09,
      maxElev: 22 * D, maxAil: 18 * D, maxRud: 25 * D, trimRange: 11 * D, gearCD: 0.018,
      engPos: [[-2.52, 0, -1.2], [2.52, 0, -1.2]], propYaw: 0, restHeight: 1.78, gearLimit: 5.6, muBrake: 0.5,
      gear: [{ pos: [0, -1.9, -5.6], k: 110000, c: 11000, steer: true }, { pos: [-1.65, -1.9, 0.6], k: 330000, c: 26000, brake: true }, { pos: [1.65, -1.9, 0.6], k: 330000, c: 26000, brake: true }],
      contacts: [[0, -0.6, -6.9], [0, 0.2, 8.6], [-8.4, 0.75, 0.3], [8.4, 0.75, 0.3], [0, -1.1, 0.5], [-2.52, -0.85, -1.8], [2.52, -0.85, -1.8]],
    },
    engine: { power: 634000, eta: 0.85, tStatic: 9500, idle: 0.06, rpmMax: 1900, rpmIdle: 1100, lag: 1.1, sfc: 9.0e-8, reverse: 0.35 },
    fuel: { cap: 1650, start: 1100, unit: 'kg', dens: 1 },
    steerMax: 22 * D, keyAuthority: 0.55,
    ap: { bank: 25, vsMax: 2000, kRoll: 0.04, kRollD: 0.02, kPitch: 0.05, kPitchD: 0.03 },
    eye: [-0.36, 0.785, -3.55],
  },

  vencejo: {
    id: 'vencejo', name: 'Vencejo', kind: 'Verkehrsjet', blurb: 'Zweistrahliger Jet für 180 Passagiere. Steuerung über Seitengriff, Autopilot und automatische Schubregelung.',
    facts: ['2 Strahltriebwerke', 'Reise Mach 0,78', 'Anflug 135 Knoten', '180 Sitze'],
    type: 'jet', engines: 2, fbw: true, retract: true,
    speeds: { vs0: 104, vs1: 142, v1: 132, vr: 137, v2: 142, vy: 250, vapp: 135, vfe: [230, 200, 185, 177], vle: 250, vno: 350, vne: 365, cruise: 290, mmo: 0.82 },
    phys: {
      mass: 62000, S: 122.6, b: 34.1, c: 4.2, I: [3.0e6, 4.2e6, 1.3e6],
      CL0: 0.3, CLa: 5.0, aStall: 14 * D, aStallNeg: 10 * D, CLde: 0.3, CD0: 0.021, e: 0.8, mCrit: 0.79,
      flaps: [{ deg: 0, dCL: 0, dCD: 0, dAs: 0, dCm: 0 }, { deg: 10, dCL: 0.45, dCD: 0.012, dAs: 3 * D, dCm: 0 }, { deg: 15, dCL: 0.75, dCD: 0.026, dAs: 3 * D, dCm: -0.01 }, { deg: 20, dCL: 1.0, dCD: 0.046, dAs: 2.5 * D, dCm: -0.02 }, { deg: 35, dCL: 1.25, dCD: 0.08, dAs: 2 * D, dCm: -0.03 }],
      Cm0: 0.03, Cma: -1.2, Cmq: -22, Cmde: 1.5, CYb: -0.9, CYdr: -0.25,
      Clb: -0.11, Clp: -0.45, Clr: 0.12, Clda: 0.085, Cldr: 0.01, Cnb: 0.12, Cnp: -0.02, Cnr: -0.2, Cnda: -0.004, Cndr: 0.1,
      maxElev: 25 * D, maxAil: 25 * D, maxRud: 25 * D, trimRange: 12 * D, gearCD: 0.02, spoilerCD: 0.06, spoilerCL: 0.35, spoilerCm: 0,
      engPos: [[-5.75, 0, -2.0], [5.75, 0, -2.0]], thrustArm: 0, propYaw: 0, restHeight: 3.1, gearLimit: 5.6, muBrake: 0.42,
      gear: [{ pos: [0, -3.3, -11.4], k: 900000, c: 110000, steer: true }, { pos: [-3.8, -3.3, 1.25], k: 3.4e6, c: 330000, brake: true }, { pos: [3.8, -3.3, 1.25], k: 3.4e6, c: 330000, brake: true }],
      contacts: [[0, -1.6, -16.5], [0, 0.6, 19.0], [-16.8, 0.9, 3.5], [16.8, 0.9, 3.5], [0, -1.75, 0], [-5.75, -1.9, -3.2], [5.75, -1.9, -3.2], [0, -0.2, 14.5]],
    },
    engine: { thrust: 118000, idleN1: 20, reverse: 0.4, sfc: 1.0e-5 },
    fuel: { cap: 18700, start: 9000, unit: 'kg', dens: 1 },
    steerMax: 35 * D, keyAuthority: 0.8,
    ap: { bank: 25, vsMax: 3000, kRoll: 0.05, kRollD: 0.03, kPitch: 0.06, kPitchD: 0.04 },
    eye: [-0.52, 1.24, -14.35],
  },
};
export const AIRCRAFT_ORDER = ['pardela', 'guincho', 'vencejo'];
