// Alle Bedienelemente der Cockpits: Beschriftung, Erklaerung und was beim Bedienen passiert.
// kind: toggle (Kippschalter), rotary (Drehwahlschalter), button (Drucktaste), knob (Drehknopf), lever (Hebel)
import { clamp, wrap360 } from '../geo.js';

const sw = (key, label, tip, extra = {}) => ({ kind: 'toggle', label, tip, get: (ac) => !!ac.sw[key], set: (ac, v) => { ac.sw[key] = v; }, ...extra });
const mode = (m, label, tip, lit) => ({ kind: 'button', label, tip, lit, press: (ac) => ac.apMode(m) });
const knob = (label, tip, turn, show) => ({ kind: 'knob', label, tip, turn, show });

export const CONTROLS = {
  battery: sw('battery', 'BATTERIE', 'Hauptschalter für den Strom. Ohne Batterie bleibt alles dunkel und der Anlasser dreht nicht.'),
  alternator: sw('alternator', 'GENERATOR', 'Der Generator erzeugt Strom, sobald der Motor läuft, und lädt die Batterie.'),
  gen1: sw('gen1', 'GEN 1', 'Generator am linken Triebwerk. Liefert Strom, sobald das Triebwerk läuft.'),
  gen2: sw('gen2', 'GEN 2', 'Generator am rechten Triebwerk.'),
  avionics: sw('avionics', 'AVIONIK', 'Schaltet Funk, Navigation, Bildschirme und Autopilot ein.'),
  fuelPump: sw('fuelPump', 'PUMPE', 'Elektrische Benzinpumpe. Zum Anlassen einschalten, im Reiseflug aus.'),
  fuelPump1: sw('fuelPump1', 'PUMPE 1', 'Kraftstoffpumpe für das linke Triebwerk.'),
  fuelPump2: sw('fuelPump2', 'PUMPE 2', 'Kraftstoffpumpe für das rechte Triebwerk.'),
  fuelPumps: sw('fuelPumps', 'PUMPEN', 'Kraftstoffpumpen in den Tanks. Müssen vor dem Triebwerkstart laufen.'),
  fuelValve: sw('fuelValve', 'TANKHAHN', 'Öffnet die Kraftstoffleitung zum Motor. Zu bedeutet: Der Motor bekommt nichts.'),
  beacon: sw('beacon', 'WARNLICHT', 'Rotes Blinklicht (Beacon). Zeigt allen am Boden: Achtung, gleich läuft ein Triebwerk.'),
  nav: sw('nav', 'POSITION', 'Positionslichter: links rot, rechts grün, hinten weiß.'),
  strobe: sw('strobe', 'BLITZ', 'Helle weiße Blitzlichter an den Flügelspitzen. Auf der Piste und in der Luft an.'),
  landing: sw('landing', 'LANDELICHT', 'Starker Scheinwerfer für Start und Landung.'),
  taxi: sw('taxi', 'ROLLLICHT', 'Scheinwerfer zum Rollen am Boden.'),
  pitot: sw('pitot', 'STAUROHR', 'Heizung für das Staurohr, damit der Fahrtmesser bei Kälte und Nässe nicht ausfällt.'),
  seatbelt: sw('seatbelt', 'ANSCHNALLEN', 'Anschnallzeichen in der Kabine.'),
  antiIce: sw('antiIce', 'EISSCHUTZ', 'Wärmt Triebwerkseinläufe und Flügelvorderkanten gegen Eisansatz.'),
  start1: sw('start1', 'START 1', 'Anlasser für das linke Triebwerk. Schaltet sich ab, wenn das Triebwerk läuft.'),
  start2: sw('start2', 'START 2', 'Anlasser für das rechte Triebwerk.'),
  cond1: sw('cond1', 'KRAFTST. 1', 'Kraftstoffhebel links: AUS sperrt den Kraftstoff, EIN lässt das Triebwerk zünden.', { lever: true }),
  cond2: sw('cond2', 'KRAFTST. 2', 'Kraftstoffhebel rechts.', { lever: true }),
  apuMaster: sw('apuMaster', 'HILFSTURBINE', 'Hauptschalter der Hilfsturbine (APU). Sie liefert Strom und Druckluft zum Anlassen der Triebwerke.'),
  master1: sw('master1', 'TRIEBWERK 1', 'Hauptschalter für das linke Triebwerk. Mit Zündung auf START wird es angelassen.', { lever: true }),
  master2: sw('master2', 'TRIEBWERK 2', 'Hauptschalter für das rechte Triebwerk.', { lever: true }),
  parkBrake: { kind: 'toggle', label: 'PARKBREMSE', tip: 'Hält das Flugzeug am Boden fest. Vor dem Losrollen lösen (Taste P).', get: (ac) => ac.ctl.parkBrake, set: (ac, v) => { ac.ctl.parkBrake = v; }, lever: true },
  spoilerArm: { kind: 'toggle', label: 'STÖRKL. SCHARF', tip: 'Scharf geschaltet fahren die Störklappen beim Aufsetzen von selbst aus und drücken das Flugzeug auf die Bahn.', get: (ac) => ac.ctl.spoilerArm, set: (ac, v) => { ac.ctl.spoilerArm = v; } },
  gear: { kind: 'toggle', label: 'FAHRWERK', tip: 'Fahrwerkshebel: oben eingefahren, unten ausgefahren (Taste G). Drei grüne Lichter heißen: ausgefahren und verriegelt.', get: (ac) => !ac.ctl.gearDown, set: (ac) => ac.toggleGear(), lever: true, big: true, names: ['AUS§fw', 'EIN§fw'] },

  magneto: { kind: 'rotary', label: 'ZÜNDUNG', tip: 'Zündschloss: AUS, rechter Magnet, linker Magnet, BEIDE, START. Zum Anlassen auf START drehen.', pos: ['AUS', 'R', 'L', 'BEIDE', 'START'], get: (ac) => ac.sw.magneto, set: (ac, v) => { ac.sw.magneto = v; } },
  engMode: { kind: 'rotary', label: 'ZÜNDUNG', tip: 'Zum Anlassen der Triebwerke auf START stellen, danach zurück auf NORMAL.', pos: ['NORMAL', 'START'], get: (ac) => ac.sw.engMode, set: (ac, v) => { ac.sw.engMode = v; } },
  autobrake: { kind: 'rotary', label: 'AUTOBREMSE', tip: 'Bremst nach dem Aufsetzen von selbst: LEICHT, MITTEL oder VOLL.', pos: ['AUS', 'LEICHT', 'MITTEL', 'VOLL'], get: (ac) => ac.ctl.autobrake, set: (ac, v) => { ac.ctl.autobrake = v; } },
  flaps: { kind: 'lever', detents: true, label: 'KLAPPEN', tip: 'Landeklappen: mehr Auftrieb bei wenig Fahrt, aber auch mehr Widerstand. Tasten F (weiter aus) und R (weiter ein).', n: (ac) => ac.def.phys.flaps.length, get: (ac) => ac.ctl.flapIdx, set: (ac, v) => ac.setFlaps(v), names: (ac) => ac.def.phys.flaps.map((f) => f.deg + '°') },
  speedbrake: { kind: 'lever', detents: true, label: 'STÖRKLAPPEN', tip: 'Störklappen in der Luft: bremsen und lassen das Flugzeug schneller sinken (Taste X).', n: () => 3, get: (ac) => Math.round(ac.ctl.speedbrake * 2), set: (ac, v) => { ac.ctl.speedbrake = v / 2; }, names: () => ['EIN§kl', 'HALB', 'VOLL'] },

  throttle: { kind: 'lever', label: 'GAS', tip: 'Gashebel: nach vorn mehr Leistung, nach hinten weniger (Tasten W und S).', get: (ac) => ac.ctl.throttle, set: (ac, v) => { ac.ctl.throttle = clamp(v, 0, 1); } },
  mixture: { kind: 'lever', label: 'GEMISCH', tip: 'Gemisch aus Benzin und Luft: ganz vorn ist fett (zum Anlassen und für den Start), ganz hinten stellt den Motor ab.', get: (ac) => ac.ctl.mixture, set: (ac, v) => { ac.ctl.mixture = clamp(v, 0, 1); }, color: 0xb81f1a },

  ap: { kind: 'button', label: 'AP', tip: 'Autopilot ein und aus (Taste Q). Er hält Kurs und Höhe.', lit: (ac) => ac.ap.on, press: (ac) => ac.apToggle() },
  apHDG: mode('HDG', 'KURS', 'Autopilot fliegt den eingestellten Kurs.', (ac) => ac.ap.on && ac.ap.lat === 'HDG'),
  apNAV: mode('NAV', 'NAV', 'Autopilot fliegt direkt zum gewählten Ziel.', (ac) => ac.ap.on && ac.ap.lat === 'NAV'),
  apAPR: mode('APR', 'ANFLUG', 'Anflug: Der Autopilot fängt Landekurs und Gleitweg der gewählten Landebahn ein.', (ac) => ac.ap.apr),
  apALT: mode('ALT', 'HÖHE', 'Autopilot hält die aktuelle Höhe.', (ac) => ac.ap.on && ac.ap.vert === 'ALT'),
  apVS: mode('VS', 'V/S', 'Autopilot steigt oder sinkt mit der eingestellten Rate bis zur gewählten Höhe.', (ac) => ac.ap.on && ac.ap.vert === 'VS'),
  athr: mode('ATHR', 'A/THR', 'Automatische Schubregelung: hält die eingestellte Fahrt.', (ac) => ac.ap.athr),
  apuStart: { kind: 'button', label: 'START', tip: 'Startet die Hilfsturbine. Dauert einige Sekunden.', lit: (ac) => ac.apu.n > 5, press: (ac) => ac.startApu() },

  hdgKnob: knob('KURS', 'Dreht die Kursmarke. Mausrad oder Klick links und rechts, mit Umschalttaste in 10er Schritten.', (ac, d, f) => { ac.ap.hdg = wrap360(ac.ap.hdg + d * (f ? 10 : 1)); }, (ac) => String(Math.round(ac.ap.hdg)).padStart(3, '0') + '°'),
  altKnob: knob('HÖHE', 'Wählt die Zielhöhe für den Autopiloten in Fuß.', (ac, d, f) => { ac.ap.alt = clamp(ac.ap.alt + d * (f ? 1000 : 100), 0, 41000); }, (ac) => ac.ap.alt + ' Fuß'),
  vsKnob: knob('V/S', 'Wählt die Steig oder Sinkrate in Fuß pro Minute.', (ac, d, f) => { ac.ap.vs = clamp(ac.ap.vs + d * (f ? 500 : 100), -6000, 6000); }, (ac) => ac.ap.vs + ' Fuß/min'),
  spdKnob: knob('FAHRT', 'Wählt die Fahrt für die automatische Schubregelung in Knoten.', (ac, d, f) => { ac.ap.spd = clamp(ac.ap.spd + d * (f ? 10 : 1), 100, 350); }, (ac) => ac.ap.spd + ' Knoten'),
  baroKnob: knob('QNH', 'Stellt den Höhenmesser auf den Luftdruck am Platz ein.', (ac, d, f) => { ac.baro = clamp(ac.baro + d * (f ? 10 : 1), 950, 1050); }, (ac) => ac.baro + ' hPa'),
  trimWheel: knob('TRIMMUNG', 'Trimmrad: nimmt den Druck vom Höhenruder, damit das Flugzeug die Nase von allein hält (Tasten U und J).', (ac, d, f) => { ac.ctl.trim = clamp(ac.ctl.trim + d * (f ? 0.05 : 0.01), -1, 1); }, (ac) => (ac.ctl.trim >= 0 ? 'Nase hoch ' : 'Nase runter ') + Math.abs(Math.round(ac.ctl.trim * 100))),
};

const SHORT = {"battery": "BATT", "alternator": "GEN", "avionics": "AVIO", "fuelPump": "PUMPE", "beacon": "WARN", "nav": "POS", "strobe": "BLITZ", "landing": "LANDE", "taxi": "ROLL", "pitot": "STAU", "seatbelt": "GURTE", "antiIce": "EIS", "fuelPump1": "PU 1", "fuelPump2": "PU 2", "apuMaster": "HILFST.", "fuelValve": "TANK"};
for (const k in SHORT) CONTROLS[k].short = SHORT[k];

export function controlState(id, ac) {
  const c = CONTROLS[id];
  if (c.kind === 'toggle') return (c.names || ['AUS', 'EIN'])[c.get(ac) ? 1 : 0];
  if (c.kind === 'rotary') return c.pos[c.get(ac)];
  if (c.kind === 'button') return c.lit(ac) ? 'aktiv' : '';
  if (c.kind === 'knob') return c.show(ac);
  if (c.kind === 'lever') return c.detents ? c.names(ac)[c.get(ac)] : Math.round(c.get(ac) * 100) + ' %';
  return '';
}
