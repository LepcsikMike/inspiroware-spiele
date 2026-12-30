// Ruhige Musik zum Fliegen: vier eigene Stuecke, die sanft ein- und ausgeblendet werden. Unabhaengig von den Flugzeuggeraeuschen.
export const TRACKS = [
  { id: 'nubes', name: 'Über den Wolken' }, { id: 'costa', name: 'Küstenwind' }, { id: 'tarde', name: 'Abendlicht' }, { id: 'noche', name: 'Nachtflug' },
];
export class Music {
  constructor() { this.vol = 0.5; this.on = true; this.level = 0; this.duck = 1; this.a = null; this.i = -1; this.gap = 0; this.unlocked = false; this.urls = {}; this.hour = 13; this.changed = null; }
  get track() { return TRACKS[this.i]; }
  // Browser erlauben Ton erst nach einem Klick oder Tastendruck
  unlock() { if (this.unlocked) return; this.unlocked = true; if (!this.a) { this.a = new Audio(); this.a.preload = 'auto'; this.a.onended = () => { this.gap = 5; }; this.a.onerror = () => { this.gap = 8; }; } }
  mood(h) { return h >= 21 || h < 6 ? 3 : h >= 18 ? 2 : h < 10 ? 0 : 1; }
  // Neuer Flug: das passende Stueck zur Tageszeit, aber nur wenn sich die Stimmung aendert
  setHour(h) { const m = this.mood(h), old = this.mood(this.hour); this.hour = h; if (this.i < 0 || m !== old) this.want = m; }
  next() { this.want = (Math.max(this.i, 0) + 1) % TRACKS.length; }
  async start(i) {
    this.want = null; this.i = i; const t = TRACKS[i], my = this.job = {}; if (this.changed) this.changed();
    try { if (!this.urls[t.id]) this.urls[t.id] = URL.createObjectURL(await (await fetch(new URL(`../music/${t.id}.mp3`, import.meta.url))).blob()); if (this.job !== my) return; this.level = 0; this.a.volume = 0; this.a.src = this.urls[t.id]; this.loaded = true; await this.a.play(); } catch (e) { this.gap = 10; }
  }
  update(dt, quiet) {
    if (!this.unlocked) return; const run = this.on && this.vol > 0.005 && !document.hidden, a = this.a;
    if (this.want == null && this.i < 0 && run) this.want = this.mood(this.hour);
    const goal = run && this.want == null ? 1 : 0, rate = dt / (goal ? 3 : 1.2); this.level += Math.max(-rate, Math.min(rate, goal - this.level)); this.duck += ((quiet ? 0.35 : 1) - this.duck) * Math.min(1, dt * 3);
    a.volume = Math.max(0, Math.min(1, this.level * this.duck * this.vol * this.vol * 1.1));
    if (this.want != null && run && this.level <= 0.001) { this.start(this.want); return; }
    if (this.gap > 0) { this.gap -= dt; if (this.gap <= 0 && run) this.want = (this.i + 1) % TRACKS.length; }
    if (!run && this.level <= 0.001 && !a.paused) a.pause(); else if (run && this.loaded && a.paused && !a.ended && this.gap <= 0 && this.want == null && !this.busy) { this.busy = true; a.play().catch(() => {}).finally(() => { this.busy = false; }); }
  }
}
