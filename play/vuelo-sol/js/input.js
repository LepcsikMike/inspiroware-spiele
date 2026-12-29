// Tastatur, Maus und Gamepad. Liefert weiche Steuerausschlaege und meldet einzelne Tastendruecke weiter.
import { clamp, approach } from './geo.js';

export class Input {
  constructor(canvas) {
    this.keys = new Set(); this.pitch = 0; this.roll = 0; this.yaw = 0; this.analog = false; this.invert = false;
    this.onKey = null; this.pad = null; this.padPrev = [];
    this.mouse = { x: 0, y: 0, down: false, button: 0, moved: 0, inside: false };
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown', 'Tab'].includes(e.code)) e.preventDefault();
      if (!e.repeat && this.onKey) this.onKey(e.code, e);
      this.keys.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }
  down(code) { return this.keys.has(code); }

  update(dt) {
    const k = this.keys, ax = (a, b) => (k.has(a) ? 1 : 0) - (k.has(b) ? 1 : 0);
    let tp = ax('ArrowDown', 'ArrowUp') * (this.invert ? -1 : 1), tr = ax('ArrowRight', 'ArrowLeft'), ty = ax('KeyD', 'KeyA');
    this.throttleRate = ax('KeyW', 'KeyS'); this.trimRate = ax('KeyU', 'KeyJ') || ax('PageDown', 'PageUp'); this.brake = k.has('Space') ? 1 : 0; this.reverse = k.has('KeyB');
    let analog = false; this.padButtons = {};
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected || p.axes.length < 2) continue;
      const dz = (v) => (Math.abs(v) < 0.08 ? 0 : (v - Math.sign(v) * 0.08) / 0.92);
      const px = dz(p.axes[0]), py = dz(p.axes[1]), pz = p.axes.length > 2 ? dz(p.axes[2]) : 0;
      if (px || py || pz || this.padActive) { this.padActive = true; analog = true; tr = px; tp = py * (this.invert ? -1 : 1); if (!ty) ty = pz; }
      const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
      if (b(7)) this.throttleRate = 1; if (b(6)) this.throttleRate = -1; if (b(0)) this.brake = 1; if (b(5)) this.trimRate = 1; if (b(4)) this.trimRate = -1;
      const edge = (i, code) => { if (b(i) && !this.padPrev[i] && this.onKey) this.onKey(code, {}); this.padPrev[i] = b(i); };
      edge(1, 'KeyG'); edge(2, 'KeyF'); edge(3, 'KeyR'); edge(9, 'Escape'); edge(8, 'KeyC');
      break;
    }
    if (tp || tr) { if (!analog) this.padActive = false; }
    this.analog = analog;
    if (analog) { this.pitch = tp; this.roll = tr; this.yaw = ty; }
    else {
      const mv = (v, t, up, back) => approach(v, t, t !== 0 && Math.sign(t) !== Math.sign(v) && v !== 0 ? up * 2 : t !== 0 ? up : back, dt);
      this.pitch = mv(this.pitch, tp, 2.2, 3.5); this.roll = mv(this.roll, tr, 2.8, 4.5); this.yaw = mv(this.yaw, ty, 2.5, 4);
    }
  }
}
