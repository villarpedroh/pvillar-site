// The sheet music panel: engraves once per width, then follows a position in quarters.
let w, seq = 0; const wait = {};
export function engrave(xml, width, scale) {
  if (!w) { w = new Worker(new URL('./engrave.js', import.meta.url)); w.onmessage = ({ data }) => { const f = wait[data.id]; delete wait[data.id]; if (f) data.err ? f[1](new Error(data.err)) : f[0](data); }; w.onerror = () => { for (const k in wait) { wait[k][1](new Error('worker')); delete wait[k]; } w = null; }; }
  return new Promise((ok, no) => { const id = ++seq; wait[id] = [ok, no]; w.postMessage({ id, xml, width, scale }); });
}
export class Sheet {
  constructor(box) { this.box = box; this.in = document.createElement('div'); this.in.className = 'in'; this.ph = document.createElement('div'); this.ph.className = 'ph'; this.box.append(this.in); this.sys = -1; this.lit = []; }
  async load(song, scale) {
    const W = this.box.clientWidth, key = W + ':' + scale; if (this.key === key || !W) return; this.key = key;
    const r = await engrave(song.xml, W, scale); if (this.key !== key) return;
    this.in.innerHTML = r.svg; this.in.append(this.ph); const o = this.in.getBoundingClientRect(), k = o.width / this.in.offsetWidth || 1;
    const bar = {}; this.in.querySelectorAll('g.measure').forEach((g, i) => { bar[g.id] = song.bars[i]?.s ?? 0; });
    this.systems = [...this.in.querySelectorAll('g.system')].map((g) => { const b = g.getBoundingClientRect(); return { g, y: (b.top - o.top) / k, h: b.height / k, x1: (b.right - o.left) / k }; });
    this.maxH = Math.max(...this.systems.map((s) => s.h));
    const staffOf = (e) => { const s = e.closest('g.staff'); return s && [...s.parentNode.children].filter((c) => c.classList.contains('staff')).indexOf(s) ? 'L' : 'R'; };
    const at = {}; this.ev = [];
    for (const [id, ms, q, d] of r.on) {
      const e = document.getElementById(id); if (!e) continue; const s = bar[ms] + q, hd = e.querySelector('.notehead') || e, b = hd.getBoundingClientRect(), sy = this.systems.findIndex((y) => y.g.contains(e));
      this.ev.push({ s, d, e, h: staffOf(e) }); const x = (b.left - o.left) / k + b.width / k / 2, a = at[s.toFixed(3)]; if (!a || x < a.x) at[s.toFixed(3)] = { s, x, sy };
    }
    const moved = {}; for (const n of song.notes) { const k = n.s.toFixed(2), l = n.h === 'L'; if (l) moved[k] = 1; else if (n.st && moved[k] !== 1) moved[k] = 2; } for (const e of this.ev) if (e.h === 'L' && moved[e.s.toFixed(2)] === 2) e.h = 'R';
    this.ev.sort((a, b) => a.s - b.s); this.long = Math.max(1, ...this.ev.map((e) => e.d)); this.an = Object.values(at).sort((a, b) => a.s - b.s); this.sys = -1; this.last = -1; this.follow(this.t || 0, true);
  }
  find(t) { const a = this.an; let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m].s <= t + 1e-3) lo = m; else hi = m - 1; } return lo; }
  follow(t, jump) {
    this.t = t; if (!this.an?.length) return;
    const i = this.find(t), a = this.an[i], b = this.an[i + 1], same = b && b.sy === a.sy, sy = this.systems[a.sy]; if (!sy) return;
    const f = b ? Math.min(1, Math.max(0, (t - a.s) / (b.s - a.s || 1))) : 0, x = a.x + ((same ? b.x : sy.x1 - 6) - a.x) * f;
    this.ph.style.transform = `translate(${x}px,${sy.y - 4}px)`;
    if (a.sy !== this.sys || jump) {
      this.sys = a.sy; this.ph.style.height = sy.h + 8 + 'px'; const H = this.box.clientHeight;
      if (this.box.classList.contains('full')) this.in.style.clipPath = '', this.box.scrollTo({ top: Math.max(0, (H > sy.h * 2.6 && a.sy ? this.systems[a.sy - 1].y : sy.y) - 14), behavior: jump ? 'auto' : 'smooth' });
      else { const z = Math.min(1, (H - 14) / sy.h); const up = this.systems[a.sy - 1], dn = this.systems[a.sy + 1], end = this.in.offsetHeight; this.in.style.clipPath = `inset(${up ? (up.y + up.h + sy.y) / 2 : 0}px 0 ${dn ? Math.max(0, end - (sy.y + sy.h + dn.y) / 2) : 0}px 0)`; this.in.style.transform = `translateY(${(H - sy.h * z) / 2 - sy.y * z}px) scale(${z})`; }
    }
    if (i !== this.last || jump || t < this.lt || t - this.lt > 0.2) {
      this.last = i; this.lt = t; const on = []; for (let j = this.ev.length - 1; j >= 0; j--) { const e = this.ev[j]; if (e.s > t + 1e-3) continue; if (e.s < t - this.long) break; if (e.s + e.d > t + 0.02) on.push(e); }
      for (const e of this.lit) if (!on.includes(e)) e.e.classList.remove('on', e.h); for (const e of on) if (!this.lit.includes(e)) e.e.classList.add('on', e.h); this.lit = on;
    }
  }
  // tap on the page: which moment is that?
  timeAt(cx, cy) {
    if (!this.an) return null; const o = this.in.getBoundingClientRect(), x = cx - o.left, y = cy - o.top; let s = 0, d = 1e9; this.systems.forEach((q, i) => { const v = Math.abs(q.y + q.h / 2 - y); if (v < d) { d = v; s = i; } });
    let best = null; for (const a of this.an) if (a.sy === s && (!best || Math.abs(a.x - x) < Math.abs(best.x - x))) best = a; return best && best.s;
  }
}
