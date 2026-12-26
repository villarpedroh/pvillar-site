// Decides whether the notes we are waiting for have just been played.
// It never transcribes: it only asks "did THESE notes start?", which a phone
// microphone can answer far more reliably than "what was that?".
const HZ = (m) => 440 * Math.pow(2, (m - 69) / 12), ST = Math.pow(2, 1 / 12);
export class Hear {
  constructor(rate, bins) { this.rate = rate; this.bins = bins; this.hz = rate / 2 / bins; this.want = []; this.peak = 0; this.lin = new Float32Array(bins); this.tab = {}; }
  partials(m) {
    if (this.tab[m]) return this.tab[m];
    const f = HZ(m), P = [];
    for (let k = 1; k <= 8 && P.length < 5; k++) { const h = f * k * Math.sqrt(1 + 0.0004 * k * k); if (h < 85 || h > 5200) continue; if (h * 0.0595 < this.hz * 3.2) continue; P.push([h, 1 / Math.pow(k, 0.35), k]); }
    if (!P.length) P.push([f * 3, 1, 3]);
    return (this.tab[m] = P);
  }
  amp(h) { const c = h / this.hz, w = Math.max(1, c * 0.012), a = Math.max(1, Math.round(c - w)), b = Math.min(this.bins - 2, Math.round(c + w)); let v = 0; for (let i = a; i <= b; i++) if (this.lin[i] > v) v = this.lin[i]; return v; }
  level(m) { let s = 0, n = 0, side = 0; for (const [h, w] of this.partials(m)) { const a = this.amp(h); s += a * w; side += Math.max(this.amp(h * ST), this.amp(h / ST)) * w; n += w; } return { s: s / n, side: side / n }; }
  arm(notes, now) { const was = this.prev || []; this.want = notes.map((m) => ({ m, lo: Infinity, oLo: Infinity, at: 0, ok: 0, again: was.includes(m), nb: was.includes(m + 1) || was.includes(m - 1) })); this.prev = notes; this.t0 = now; this.sumLo = Infinity; }
  // partials that only a note one octave BELOW would add
  odd(m) { const f = HZ(m); return this.amp(f * 1.5) + this.amp(f * 2.5); }
  // db: Float32Array from AnalyserNode.getFloatFrequencyData. Returns true once.
  frame(db, now) {
    const L = this.lin; let mx = 0; for (let i = 0; i < this.bins; i++) { const v = Math.pow(10, db[i] / 20); L[i] = v; if (v > mx) mx = v; }
    this.peak = Math.max(mx, this.peak * 0.9992); this.loud = mx;
    if (!this.want.length) return false;
    let sum = 0; for (let i = 20; i < 1800 && i < this.bins; i++) sum += L[i]; if (sum < this.sumLo) this.sumLo = sum; const struck = sum > this.sumLo * 1.14;
    const exp = new Set(this.want.map((w) => w.m)), quiet = mx < this.peak * 0.012 || mx < 3e-5;
    for (const w of this.want) {
      const { s, side } = this.level(w.m), near = exp.has(w.m + 1) || exp.has(w.m - 1);
      if (s < w.lo) w.lo = s;
      const rise = s / (w.lo + 1e-7), bar = w.again && struck ? (exp.size > 2 ? 1.08 : 1.15) : 1.9, od = this.odd(w.m); if (od < w.oLo) w.oLo = od;
      const below = ![w.m - 12, w.m - 24, w.m - 5, w.m + 7, w.m + 4, w.m + 16, w.m - 17].some((x) => exp.has(x)) && od > s * 0.55 && od / (w.oLo + 1e-7) > 2.2;
      const clear = near || s > side * (w.nb ? 0.5 : 1.25), there = !quiet && s > mx * 0.035;
      if (rise > bar && clear && there && !below) { w.ok++; if (w.ok >= 2) w.at = now; } else w.ok = 0;
    }
    const n = this.want.length, got = this.want.filter((w) => w.at && now - w.at < 1.4).length, need = n <= 2 ? n : n <= 4 ? n - 1 : n - 2;
    if (got >= need && this.want.some((w) => w.at === now)) { this.want = []; return true; }
    return false;
  }
}
// Strummed chords: enough of the chord's strings ring, after a fresh attack.
export class HearChord extends Hear {
  arm(notes, now) { super.arm(notes, now); }
  frame(db, now) {
    const w = this.want; if (!w.length) { super.frame(db, now); return false; }
    super.frame(db, now); if (!this.want.length) return true;
    const got = w.filter((x) => x.at && now - x.at < 0.7).length; if (got >= Math.max(2, Math.ceil(w.length * 0.8))) { this.want = []; return true; }
    return false;
  }
}
