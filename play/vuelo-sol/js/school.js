// Ablauf einer Lektion: Schritt anzeigen, Bedingung pruefen, weiterschalten.
export class School {
  constructor(game) { this.game = game; this.l = null; }
  get active() { return !!this.l; }
  get step() { return this.l ? this.l.steps[this.i] : null; }

  start(lesson) { this.l = lesson; this.i = -1; this.m = {}; this.airSeen = false; this.hintShown = false; this.advance(); }
  stop() { if (this.l && this.l.exit) this.l.exit(this.ctx()); this.l = null; this.game.onStep(null); }

  ctx() {
    const G = this.game, ac = G.ac, s = this;
    return { ac, I: ac.inst, o: ac.fm.out, sw: ac.sw, c: ac.ctl, m: this.m, t: this.t, apt: G.apt, end: G.end, touchVs: G.touchVs, airSeen: this.airSeen, st: () => G.apt.toST(ac.fm.pos.x, ac.fm.pos.z) };
  }
  advance() {
    this.i++; this.t = 0; this.hold = 0; this.hintShown = false;
    if (this.i >= this.l.steps.length) return this.finish();
    const st = this.step; if (st.enter) st.enter(this.ctx());
    this.game.onStep(st, this.i, this.l.steps.length, this.l);
  }
  ack() { if (this.step && this.step.next) { this.game.sound.chime(); this.advance(); } }
  finish() {
    const l = this.l, g = this.ctx(), text = typeof l.done === 'function' ? l.done(g) : l.done;
    if (l.exit) l.exit(g); this.l = null; this.game.onLessonDone(l, text);
  }
  update(dt) {
    if (!this.l) return; const st = this.step, g = this.ctx(); this.t += dt;
    if (g.I.agl > 40) this.airSeen = true;
    if (this.l.watch) { const w = this.l.watch(g); if (w && (!this._w || this.t - this._w > 8)) { this._w = this.t; this.game.toast(w, 'bad', 4); } }
    if (st.next) return;
    let ok = false; try { ok = !!st.until(g); } catch (e) { ok = false; }
    if (ok) { this.hold += dt; const need = st.hold || 0; this.game.onHold(need ? Math.min(1, this.hold / need) : 0); if (this.hold >= need) { this.game.sound.chime(); this.advance(); } }
    else { this.hold = 0; this.game.onHold(0); if (!this.hintShown && st.hint && this.t > 22) { this.hintShown = true; this.game.onHint(st.hint); } }
  }
}
