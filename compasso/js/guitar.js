import { el, I, fit, toast } from './dom.js';
import { T, noteName } from './i18n.js';
import { S, save, songPrefs } from './store.js';
import * as A from './audio.js';
import { shape, pitches, bassOf, OPEN } from './chords.js';
import { STRUM } from './guitar-songs.js';
import { linesOf, band } from './lyrics.js';
import { frame } from './frame.js';
import { prep, counter } from './prep.js';
const FING = ['', '1', '2', '3', '4'], WARM = '255,190,100';

// chord text -> bars with one or more chords
export function compile(song) {
  const B = song.beats;
  if (song.tab) { const n = Math.round(song.tab.len / B); return { len: song.tab.len, bars: Array.from({ length: n }, (_, i) => ({ s: i * B, d: B })), ch: [], tab: song.tab.ev }; }
  const bars = [], ch = []; song.c.trim().split(/\s+/).forEach((b, i) => { const p = b.split(':'); bars.push({ s: i * B, d: B }); p.forEach((c, k) => ch.push({ s: i * B + k * B / p.length, d: B / p.length, name: c })); });
  return { len: bars.length * B, bars, ch };
}
export function drawShape(name, w = 92, own = null) { // small standing chord chart
  const s = own || shape(name, S.easy); if (!s) return ''; const g = w / 7.2, fh = g * 1.35, x0 = g * 0.9, y0 = g * 1.5, H = y0 + fh * 4 + g * 0.6; let o = '';
  for (let i = 0; i < 6; i++) o += `<path d="M${x0 + i * g} ${y0}v${fh * 4}"/>`; for (let i = 0; i < 5; i++) o += `<path d="M${x0} ${y0 + i * fh}h${g * 5}"${i || s.base ? '' : ' stroke-width="4"'}/>`;
  let d = ''; s.f.forEach((f, i) => { const x = x0 + i * g; if (f > 0) d += `<circle cx="${x}" cy="${y0 + (f - s.base - 0.5) * fh}" r="${g * 0.42}" fill="#ffc978"/><text x="${x}" y="${y0 + (f - s.base - 0.5) * fh + g * 0.22}" fill="#2a1700" font-size="${g * 0.64}" font-weight="600" text-anchor="middle">${FING[s.g[i]] || ''}</text>`; else d += `<text x="${x}" y="${y0 - g * 0.4}" fill="#9a9ca6" font-size="${g * 0.8}" text-anchor="middle">${f ? '×' : '○'}</text>`; });
  return `<svg role="img" aria-label="${name.replace(/[<>&"]/g, '')}" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" fill="none" stroke="#6d6f79" stroke-width="1.3">${o}<g stroke="none">${d}${s.base ? `<text x="${x0 + g * 5.55}" y="${y0 + fh * 0.7}" fill="#9a9ca6" font-size="${g * 0.75}">${s.base + 1}</text>` : ''}</g></svg>`;
}

export function guitar(song, close) {
  const P = songPrefs(song.id), M = compile(song), len = M.len, tab = !!M.tab;
  const { pre, ticks } = prep(song.beats, 1, 0, 60 / song.bpm), cnt = counter(); // one empty bar before the first strum
  let t = P.t > 1e-3 ? Math.min(P.t, len - 0.1) : -pre, on = false, raf = 0, last = 0, sp = 100, mode = tab ? 'pick' : P.mode || 'strum', loop = P.loopOn ? P.loop : null, wait = false, hold = null, sched = t - 1e-4, dead = false, lead = 0, flash = 0, passed = -1, lock = null, slide = 0;
  // everything the hands do, for the current mode
  let ev = []; const pat = STRUM[song.st] || (song.beats === 3 ? STRUM.slow3 : STRUM.slow4);
  const sh = (c) => shape(c.name, S.easy) || { name: c.name, f: [-1, -1, -1, -1, -1, -1], g: [0, 0, 0, 0, 0, 0], base: 0, none: 1 };
  function plan() {
    if (tab) ev = M.tab.map((e) => ({ ...e }));
    else if (mode === 'strum') ev = M.bars.flatMap((b) => pat.filter((p) => p[0] < b.d).map(([o, d]) => { const c = chordAt(b.s + o); return { s: b.s + o, d: 0.5, c, dir: d }; })).filter((e) => !sh(e.c).none);
    else ev = M.ch.flatMap((c) => { const s = sh(c); if (s.none) return []; const o = [bassOf(s), 3, 4, 5, 4, 3, 4, 3], out = []; for (let k = 0; k * 0.5 < c.d - 0.01; k++) { const st = o[k % (song.beats === 3 ? 6 : 8)]; if (s.f[st] >= 0) out.push({ s: c.s + k * 0.5, d: 0.5, c, n: [[st, s.f[st]]] }); } return out; });
    ev.forEach((e, i) => { const p = ev[i - 1]; e.chg = !p || p.c !== e.c; });
  }
  const chordAt = (q) => { let r = M.ch[0]; for (const c of M.ch) { if (c.s > q + 1e-3) break; r = c; } return r; }, nextCh = (q) => M.ch.find((c) => c.s > q + 1e-3 && c.name !== chordAt(q).name && (!loop || c.s < loop[1])) || (loop ? M.ch.find((c) => c.s >= loop[0] - 1e-3) : null);
  const cap = song.capo || 0, sounds = (e) => (e.dir ? (() => { const p = pitches(sh(e.c)).map((m, i) => [i, m]).filter((x) => x[1] != null); return e.dir === 'u' ? p.reverse().slice(0, 4) : p; })() : e.n.map(([s, f]) => [s, OPEN[s] + f])).map(([s, m]) => [s, m + cap]);
  plan();

  const b = (cls, label, f, at) => el('button', { cls, type: 'button', onclick: f, ...at }, el('span', {}, label)), ms = tab ? [] : [['strum', 'Strum'], ['pick', 'Fingerstyle']].map(([k, l]) => { const x = b('u', T(l), () => { mode = P.mode = k; if (hold) release(); plan(); save(); ui(); draw(); if (wait) A.openMic(k === 'strum' ? 'chord' : 'note'); }); x.k = k; return x; });
  const doLoop = () => { if (loop) { loop = null; P.loopOn = false; } else { const i = Math.max(0, Math.floor(t / song.beats)); loop = P.loop || [i * song.beats, Math.min(len, (i + 4) * song.beats)]; P.loop = loop; P.loopOn = true; if (t < loop[0] || t >= loop[1]) go(loop[0]); } save(); ui(); draw(); };
  const doWait = async () => { if (wait) { wait = false; A.closeMic(); if (hold) release(); ui(); return; } A.wake(); wait = true; ui(); const ok = await A.openMic(mode === 'strum' ? 'chord' : 'note'); if (dead) { A.closeMic(); return; } if (!ok) toast(T('The microphone is not available here. Tap the strings to go on, or open Compasso in Safari.')); if (!on) toggle(); };
  const nowB = el('b', { cls: 'show' }), nowI = el('i', { cls: 'show' }), map = el('div', { cls: 'map', role: 'slider', tabindex: 0, 'aria-label': T('Position in the song'), 'aria-valuemin': 1, 'aria-valuemax': M.bars.length }, el('canvas')), stage = el('div', { cls: 'gt' }, el('canvas')), say = el('div', { cls: 'say', hidden: true, style: 'top:8px;left:auto;right:16px;transform:none' }, el('i'), el('span')); stage.append(say, cnt.root);
  const words = linesOf(song, M), sing = words && band(words, (c) => sh({ name: c }).name);
  const F = frame({ title: song.t, close, groups: ms.length ? [{ label: 'Style', seg: el('div', { cls: 'seg' }, ms) }] : [], toggles: [...(tab ? [] : [['fingers', 'Finger numbers'], ['easy', 'Easier chord shapes']]), ['mine', 'Play my part too'], ['click', 'Metronome']], changed: (k) => { if (k === 'easy') { if (hold) release(); plan(); A.warm('g', ev.flatMap((e) => sounds(e).map((x) => x[1]))); } draw(); },
    act: { play: () => toggle(), loop: doLoop, wait: doWait, again: () => { go(loop ? loop[0] : 0); P.t = t; save(); }, speed: (v) => { sp = Math.max(20, Math.min(130, v)); ui(); } } }), root = F.root;
  F.body.append(map, el('div', { cls: 'nl' }, tab ? null : el('div', { cls: 'now' }, nowB, nowI), sing?.root), stage);

  function toggle(v = !on) {
    if (v === on) return; on = v;
    if (on) { A.wake(); if (t >= len - 0.05) go(loop ? loop[0] : 0); last = 0; sched = t - 1e-4; if (S.click && !wait && t >= 0) { const sec = 60 / (song.bpm * sp / 100), c = A.ctx().currentTime; for (let i = 0; i < song.beats; i++) A.tick(c + 0.05 + i * sec, !i); lead = song.beats * sec + 0.05; } raf = requestAnimationFrame(step); try { navigator.wakeLock?.request('screen').then((l) => { lock = l; }, () => {}); } catch { /* not offered */ } }
    else { cancelAnimationFrame(raf); A.hush(); if (hold) release(); P.t = t; save(); lock?.release?.().catch(() => {}); lock = null; } ui(); draw();
  }
  function go(q) { seek(q > 1e-3 ? q : -pre); }
  function seek(q) { t = Math.max(-pre, Math.min(len - 0.01, q)); sched = t - 1e-4; passed = -1; A.hush(); if (hold) release(); draw(); }
  function release() { hold = null; say.hidden = true; A.arm([]); }
  function pass() { const h = hold; if (!h) return; flash = performance.now(); passed = h.s; t = h.s + 1e-3; sched = Math.max(sched, t); release(); last = 0; }
  const stops = (e) => e.dir ? e.chg : true;
  function step(now) {
    if (!on) return; raf = requestAnimationFrame(step); const dt = Math.min(0.06, last ? (now - last) / 1000 : 0); last = now;
    if (hold) { if (A.heard()) pass(); else { say.firstChild.style.transform = `scale(${1 + A.level() * 1.6})`; draw(); return; } }
    if (lead > 0) { lead -= dt; draw(); return; }
    const v = song.bpm / 60 * sp / 100, end = loop ? loop[1] : len; let nt = t + dt * v;
    if (wait) { const e = ev.find((x) => x.s > passed + 1e-6 && x.s > t - 0.02 && x.s <= nt + 0.004 && x.s < end - 1e-3 && stops(x)); if (e) { t = e.s; hold = e; A.arm(sounds(e).map((x) => x[1])); say.hidden = false; say.lastChild.textContent = T(A.micOn() ? 'Listening' : 'Tap to go on'); draw(); return; } }
    ring(Math.min(end - 1e-3, nt + 0.09 * v), v);
    if (nt >= end) { if (loop) { t = loop[0]; sched = t - 1e-4; passed = -1; } else { toggle(false); t = -pre; P.t = 0; draw(); return; } } else t = nt; draw();
  }
  function ring(q, v) {
    if (q <= sched) return; const c = A.ctx().currentTime;
    if (S.mine && !wait) ev.forEach((e, i) => { if (e.s <= sched || e.s > q) return; const at = c + Math.max(0, (e.s - t) / v), nx = ev[i + 1]; sounds(e).forEach(([st, m], k) => { let d = 2.2; if (e.n) { const again = ev.find((x) => x.s > e.s && x.n?.some((y) => y[0] === st)); d = Math.min(2.6, ((again ? again.s : len) - e.s) / v); } else d = Math.min(2, ((nx ? nx.s : len) - e.s) / v + 0.05); A.hit('g', m, at + (e.dir ? k * 0.013 : 0), d, e.dir === 'u' ? 0.34 : e.dir ? 0.46 : 0.75); }); });
    if (S.click && !wait) for (let s = Math.ceil(sched + 1e-3); s <= q; s++) A.tick(c + Math.max(0, (s - t) / v), (s % song.beats) === 0); sched = q;
  }
  function ui() { ms.forEach((m) => m.setAttribute('aria-pressed', m.k === mode)); F.ui({ on, looping: loop, waiting: wait, speed: sp, bpm: song.bpm }); }
  // ---- drawing
  function draw() {
    const [x, w, h] = fit(stage.firstChild); if (!w || !h) return; x.clearRect(0, 0, w, h); const nm = w < 620, tiny = h < 270;
    const laneH = Math.min(tiny ? 104 : 190, h * 0.4), fbH = h - laneH - (tiny ? 26 : 50), y0 = tiny ? 16 : 26, gap = (fbH - (tiny ? 8 : 24)) / 5, nut = nm ? 34 : 66, r = Math.min(gap * 0.42, nm ? 17 : 25), Y = (s) => y0 + (5 - s) * gap;
    // which frets to show
    const cc = !tab && chordAt(t), cs = cc && sh(cc), nc = !tab && nextCh(t), ns = nc && sh(nc); let cur = [], nxt = [], base = 0, top = 4;
    if (tab) { const i = ev.findLastIndex((e) => e.s <= t + 1e-3), a = ev[Math.max(0, i)]; for (let k = Math.max(0, i); k >= 0 && ev[k].s > a.s - 0.99; k--) ev[k].n.forEach(([s, f]) => { if (!cur.some((c) => c.s === s)) cur.push({ s, f, new: ev[k] === a }); }); const nb = ev.find((e) => e.s > a.s + 1e-3 && e.s < a.s + 2.1 && e.n.some((n) => n[1] > 0 && !cur.some((c) => c.s === n[0] && c.f === n[1]))); if (nb) nxt = nb.n.map(([s, f]) => ({ s, f })); const near = ev.filter((e) => e.s >= a.s - 0.5 && e.s < a.s + 3).flatMap((e) => e.n.map((n) => n[1])).filter((f) => f > 0); const mn = near.length ? Math.min(...near) : 1, mx = near.length ? Math.max(...near) : 4; base = mx <= 5 ? 0 : mn - 1; top = Math.max(5, mx - base); slide += (base - slide) * (on ? 0.18 : 1); }
    else { cs.f.forEach((f, s) => cur.push({ s, f, g: cs.g[s] })); if (ns) ns.f.forEach((f, s) => { if (f > 0 && !(cs.f[s] === f && cs.g[s] === ns.g[s])) nxt.push({ s, f, g: ns.g[s] }); }); base = Math.min(cs.base, ns ? ns.base : 99); top = Math.max(4, ...cs.f.map((f) => f - base), ...(ns ? ns.f.map((f) => f - base) : [])); }
    const fw = (w - nut - (nm ? 10 : 24)) / top, bs = tab ? slide : base, X = (f) => nut + (f - bs - 0.5) * fw;
    x.fillStyle = bs < 0.5 ? '#e9e4d8' : '#34353b'; x.fillRect(nut - 3, Y(5) - 10, bs < 0.5 ? 5 : 1.5, gap * 5 + 20); x.fillStyle = '#34353b'; for (let i = 1; i <= top; i++) { const fx = nut + (Math.ceil(bs) - bs + i) * fw; if (fx < w - 4) x.fillRect(fx, Y(5) - 10, 1.5, gap * 5 + 20); }
    x.font = `500 ${nm ? 13 : 15}px Grotesk`; x.textAlign = 'center'; x.fillStyle = '#7c7e88'; for (let i = 1; i <= top; i++) { const f = Math.round(bs) + i; if ([3, 5, 7, 9, 12, 15].includes(f)) x.fillText(f, X(f), Y(0) + (tiny ? 22 : 34)); }
    const fl = performance.now() - flash < 260, act = !tab && mode === 'pick' ? ev[ev.findLastIndex((e) => e.s <= t + 1e-3)] : null;
    for (let s = 0; s < 6; s++) { const ringing = fl || (act && act.n.some((n) => n[0] === s)); x.fillStyle = ringing ? '#ffc978' : cs && cs.f[s] < 0 ? '#3a3b42' : '#8b877e'; const th = 1 + (5 - s) * 0.55; x.fillRect(nut, Y(s) - th / 2, w - nut, th); }
    const dot = (px, py, lab, warm, a) => { x.globalAlpha = a; if (warm) { const g = x.createRadialGradient(px, py, r * 0.6, px, py, r * 2.3); g.addColorStop(0, `rgba(${WARM},.6)`); g.addColorStop(1, `rgba(${WARM},0)`); x.fillStyle = g; x.fillRect(px - r * 2.4, py - r * 2.4, r * 4.8, r * 4.8); x.fillStyle = '#ffe2b3'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.fillStyle = '#2a1700'; } else { x.fillStyle = '#000'; x.strokeStyle = '#7fa4ff'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, r - 1, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#a9c1ff'; } if (lab) { x.font = `600 ${Math.round(r * 0.95)}px Grotesk`; x.fillText(lab, px, py + r * 0.34); } x.globalAlpha = 1; };
    nxt.forEach((n) => { if (n.f > 0) { const clash = cur.some((c) => c.s === n.s && c.f === n.f); if (!(tab && clash)) dot(X(n.f) + (clash ? r * 1.5 : 0), Y(n.s), tab ? n.f : S.fingers ? FING[n.g] : '', false, 1); } });
    cur.forEach((n) => { if (n.f > 0) dot(X(n.f), Y(n.s), tab ? n.f : S.fingers ? FING[n.g] : '', true, tab && !n.new ? 0.45 : 1); else if (!tab || n.new) { x.fillStyle = n.f < 0 ? '#6d6f79' : '#ffc978'; x.font = `500 ${nm ? 16 : 20}px Grotesk`; x.fillText(n.f < 0 ? '×' : '○', nut / 2 - 2, Y(n.s) + 7); } });
    // lane: what the picking hand does, moving toward the line
    const ly = h - laneH + (tab ? 6 : tiny ? 24 : 36), lh = laneH - (tab ? 34 : tiny ? 52 : 84), sg = lh / 5, px = nm ? 46 : 110, ex = (nm ? 58 : tiny ? 80 : 96) * (tab ? 1.35 : 1), LX = (q) => px + (q - t) * ex, q1 = t + (w - px) / ex + 1, q0 = t - px / ex - 1;
    if (mode === 'pick') { x.fillStyle = '#34353b'; for (let s = 0; s < 6; s++) x.fillRect(0, ly + (5 - s) * sg, w, 1); }
    M.bars.forEach((q, i) => { if (q.s < q0 || q.s > q1) return; x.fillStyle = '#3f4048'; x.fillRect(LX(q.s) - (nm ? 12 : 20), ly, 1, lh); if (tab) { x.fillStyle = '#7c7e88'; x.font = '500 14px Grotesk'; x.textAlign = 'left'; x.fillText(i + 1, LX(q.s) - (nm ? 12 : 20), ly + lh + 24); x.textAlign = 'center'; } });
    if (!tab) { const cs0 = getComputedStyle(document.documentElement), show0 = cs0.getPropertyValue('--show'), fs0 = +cs0.getPropertyValue('--fs') || 1; x.textAlign = 'left'; for (const c of M.ch) if (c.s + c.d > q0 && c.s < q1) { x.fillStyle = c === cc ? '#ffc978' : '#c3c4cb'; x.font = `${Math.round((tiny ? 22 : 30) * fs0)}px ${show0}`; x.fillText(sh(c).name, LX(c.s) - 6, ly - (tiny ? 7 : 12)); } x.textAlign = 'center'; }
    for (const e of ev) {
      if (e.s < q0 || e.s > q1) continue; const X1 = LX(e.s), past = e.s < t - 0.05, a = past ? 0.25 : loop && (e.s < loop[0] - 0.01 || e.s >= loop[1] - 0.01) ? 0.2 : 1; x.globalAlpha = a;
      if (e.dir) { const s = sh(e.c), dn = e.dir === 'd', lo = dn ? bassOf(s) : 2, wd = dn ? 8 : 3, yt = ly, yb = ly + (5 - lo) * sg; x.shadowColor = dn ? '#ffc978' : '#7fa4ff'; x.shadowBlur = 12; x.fillStyle = dn ? '#ffc978' : '#8fb0ff'; x.beginPath(); x.roundRect(X1 - wd / 2, yt, wd, yb - yt, wd / 2); x.fill(); x.shadowBlur = 0; const ay = ly + lh + (tiny ? 14 : 24), k = tiny ? 6 : 9; x.strokeStyle = '#c3c4cb'; x.lineWidth = 2; x.beginPath(); const d = dn ? 1 : -1; x.moveTo(X1, ay - k * d); x.lineTo(X1, ay + k * d); x.moveTo(X1 - k * 0.65, ay + k * d * 0.35); x.lineTo(X1, ay + k * d); x.lineTo(X1 + k * 0.65, ay + k * d * 0.35); x.stroke(); }
      else for (const [s, f] of e.n) { const y = ly + (5 - s) * sg, fs = Math.min(23, sg * 1.25); x.font = `600 ${fs}px Grotesk`; const tw = x.measureText(f).width + 8; x.fillStyle = '#000'; x.globalAlpha = 1; x.fillRect(X1 - tw / 2, y - 6, tw, 12); x.globalAlpha = a; x.fillStyle = Math.abs(e.s - t) < 0.12 ? '#fff1d6' : '#ffc978'; x.fillText(f, X1, y + fs * 0.35); }
      x.globalAlpha = 1;
    }
    x.fillStyle = hold ? `rgba(255,255,255,${0.6 + 0.4 * Math.sin(performance.now() / 260)})` : '#fff'; x.fillRect(px - 1, ly - 4, 2, lh + 8);
    if (!tab) { if (nowB.textContent !== cs.name) nowB.textContent = cs.name; const n = nc ? sh(nc).name : ''; if (nowI.textContent !== n) nowI.textContent = n; } sing?.at(t); cnt.show(ticks, t, on); cnt.root.style.left = px / 2 - 2 + 'px'; cnt.root.style.top = ly + lh / 2 + 'px'; drawMap();
  }
  function drawMap() { const [x, w, h] = fit(map.firstChild); if (!w) return; x.clearRect(0, 0, w, h); const X = (q) => q / len * w; M.bars.forEach((b2) => { const inL = !loop || (b2.s >= loop[0] - 0.01 && b2.s < loop[1] - 0.01); x.fillStyle = `rgba(${WARM},${inL ? b2.s + b2.d <= t ? 0.95 : 0.4 : 0.14})`; x.fillRect(X(b2.s), h / 2 - 1, Math.max(1, X(b2.d) - 3), 2.5); }); if (loop) { x.fillStyle = '#f4f1ea'; for (const q of loop) { const a = Math.min(w - 2, X(q)); x.fillRect(a, 2, 2, h - 4); x.beginPath(); x.arc(a + 1, h / 2, 5, 0, 7); x.fill(); } } x.fillStyle = '#fff'; x.fillRect(Math.max(0, Math.min(w - 2, X(t))), 1, 2, h - 2); map.setAttribute('aria-valuenow', Math.max(0, Math.floor(t / song.beats)) + 1); }
  let drag = null; stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, t, mv: 0 }; stage.setPointerCapture(e.pointerId); }); stage.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 7) { if (!drag.mv && on) toggle(false); drag.mv = 1; } if (drag.mv) seek(drag.t - d / 90); });
  stage.addEventListener('pointerup', () => { if (drag && !drag.mv) { if (hold) { sounds(hold).forEach(([, m], k) => A.hit('g', m, A.ctx().currentTime + k * 0.013, 1.5, 0.5)); pass(); } else toggle(); } drag = null; P.t = t; save(); });
  let md = null; const qAt = (e) => { const r = map.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * len; };
  map.addEventListener('pointerdown', (e) => { map.setPointerCapture(e.pointerId); const q = qAt(e), tol = 22 / map.clientWidth * len; md = loop && Math.abs(q - loop[0]) < tol && Math.abs(q - loop[0]) <= Math.abs(q - loop[1]) ? 0 : loop && Math.abs(q - loop[1]) < tol ? 1 : 't'; if (md === 't') go(q); });
  map.addEventListener('pointermove', (e) => { if (md == null) return; const q = qAt(e); if (md === 't') go(q); else { const s = Math.round(q / song.beats) * song.beats; if (md ? s > loop[0] : s < loop[1]) { loop[md] = s; P.loop = loop; draw(); } } }); map.addEventListener('pointerup', () => { if (md !== 't' && md != null && (t < loop[0] || t >= loop[1])) go(loop[0]); md = null; P.t = t; save(); });
  const kd = (e) => { if (e.target.closest?.('button') && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowLeft') go((Math.floor(t / song.beats + 0.01) - 1) * song.beats); else if (e.key === 'ArrowRight') seek((Math.floor(t / song.beats + 0.01) + 1) * song.beats); else if (e.key === 'Escape') F.close() || close(); }; addEventListener('keydown', kd);
  const ro = new ResizeObserver(() => { F.lay(); draw(); }); ro.observe(stage); const vz = () => { if (document.hidden) toggle(false); }; document.addEventListener('visibilitychange', vz); document.fonts?.ready.then(() => !dead && draw());
  A.warm('g', ev.flatMap((e) => sounds(e).map((x) => x[1]))); ui();
  return { root, stop() { dead = true; toggle(false); A.closeMic(); ro.disconnect(); removeEventListener('keydown', kd); document.removeEventListener('visibilitychange', vz); P.t = t; save(); }, get t() { return t; }, seek, get hold() { return hold; } };
}
