import { linesOf, band } from './lyrics.js';
import { el, I, fit, toast } from './dom.js';
import { T, noteName } from './i18n.js';
import { S, save, songPrefs } from './store.js';
import * as A from './audio.js';
import { Sheet } from './sheet.js';
import { frame } from './frame.js';
import { prep, counter } from './prep.js';
const isB = (m) => [1, 3, 6, 8, 10].includes(m % 12), HUE = { R: ['#fff3dc', '#ffc978', '#a86d2a', '255,186,96'], L: ['#e2eaff', '#7fa4ff', '#33508f', '104,146,255'] };

export function piano(song, close, redo) {
  const P = songPrefs(song.id), len = song.bars.at(-1).s + song.bars.at(-1).d, notes = song.notes, main = notes.filter((n) => !n.g);
  let t = Math.min(P.t || 0, len - 1), pre = 0, on = false, raf = 0, last = 0, hand = P.hand || 'B', sp = 100, loop = P.loopOn ? P.loop : null, wait = false, hold = null, vis = '', need = new Set(), passed = -1, sched = 0, flash = {}, dead = false;
  const small = Math.min(innerWidth, innerHeight) < 560; let want = P.view || (small ? 'notes' : 'both'), view = want;
  // a phone held upright has no room for a whole keyboard: it shows the score instead
  const upright = () => small && !song.chords && innerHeight > innerWidth;
  // tempo
  const tp = song.bpm ? [{ s: 0, bpm: song.bpm }] : song.tempos, bpmAt = (q) => { let b = tp[0].bpm; for (const x of tp) { if (x.s > q + 1e-6) break; b = x.bpm; } return Math.min(240, Math.max(24, b)); };
  const med = [...tp].sort((a, b) => a.bpm - b.bpm)[tp.length >> 1].bpm;
  // one empty bar before the first note; an upbeat keeps its place in the count
  const B0 = song.bars[0], beat0 = 4 / B0.u, { pre: pre0, ticks } = prep(B0.b, beat0, B0.d < B0.b * beat0 - 0.01 ? B0.d : 0, 60 / bpmAt(0)); pre = pre0; if (t <= 1e-3) t = -pre;
  // the part of the keyboard this piece needs, always starting and ending on white keys
  let lo = Math.min(...notes.map((n) => n.m)) - 2, hi = Math.max(...notes.map((n) => n.m)) + 2; while (hi - lo < (song.chords ? 30 : 35)) { lo--; hi++; } lo = Math.max(21, lo); hi = Math.min(108, hi); while (isB(lo)) lo--; while (isB(hi)) hi++;
  const W0 = []; for (let m = lo; m <= hi; m++) if (!isB(m)) W0.push(m); const wi = {}; W0.forEach((m, i) => { wi[m] = i; });
  const kx = (m, kw) => isB(m) ? [(wi[m - 1] + 1) * kw - kw * 0.31, kw * 0.62] : [wi[m] * kw, kw];
  // moments to wait at
  const steps = []; for (const n of main) { const l = steps.at(-1); if (l && n.s - l.s < 0.06) l.n.push(n); else steps.push({ s: n.s, n: [n] }); }
  const mine = (n) => hand === 'B' || n.h === hand;

  const b = (cls, label, f, at) => el('button', { cls, type: 'button', onclick: f, ...at }, el('span', {}, label));
  const views = ['notes', 'both', 'score'].filter((v) => !(small && v === 'both')).map((v) => b('u', T({ notes: 'Notes', both: 'Both', score: 'Score' }[v]), () => { want = P.view = v; save(); lay(); }));
  const vk = ['notes', 'both', 'score'].filter((v) => !(small && v === 'both'));
  const hl = b('hand l', T('Left hand')[0] === 'M' ? 'E' : 'L', () => setHand('L'), { 'aria-label': T('Left hand') }), hr = b('hand', T('Right hand')[0] === 'M' ? 'D' : 'R', () => setHand('R'), { 'aria-label': T('Right hand') });
  const doLoop = () => { if (loop) { loop = null; P.loopOn = false; } else { loop = P.loop || defLoop(); P.loop = loop; P.loopOn = true; if (t < loop[0] || t >= loop[1]) go(loop[0]); } save(); ui(); drawMap(); };
  const map = el('div', { cls: 'map', role: 'slider', tabindex: 0, 'aria-label': T('Position in the song'), 'aria-valuemin': 1, 'aria-valuemax': song.bars.length }, el('canvas')), sheetBox = el('div', { cls: 'sheet' }), busy = el('div', { cls: 'busy' }, T('Drawing the score')), fall = el('div', { cls: 'fall' }, el('canvas')), keys = el('div', { cls: 'keys' }, el('canvas'));
  const say = el('div', { cls: 'say', hidden: true }, el('i'), el('span'));
  const words = song.lines || linesOf(song), sing = words && band(words), C = song.chords, nowB = el('b', { cls: 'show' }), nowI = el('i', { cls: 'show' });
  const ms = C ? [['held', 'Chords'], ['broken', 'Broken']].map(([k, l]) => b('u', T(l), () => { if (k === (P.mode || 'held')) return; P.mode = k; save(); redo(); }, { 'aria-pressed': k === (P.mode || 'held') })) : null;
  const vseg = el('div', { cls: 'seg' }, views), hint = el('p', { cls: 'uphint' }, T('Turn your phone sideways for the falling notes.'));
  const F = frame({ title: song.t, close, groups: [{ label: 'View', seg: vseg, hide: upright }, ...(ms ? [{ label: 'Style', seg: el('div', { cls: 'seg' }, ms) }] : []), { label: 'Hands', seg: el('div', { cls: 'seg', style: 'gap:2px' }, hl, hr) }], toggles: [['fingers', 'Finger numbers'], ['names', 'Note names'], ['mine', 'Play my part too'], ['click', 'Metronome']], changed: () => draw(),
    act: { play: () => toggle(), loop: doLoop, wait: toggleWait, again: () => { go(loop ? loop[0] : 0); P.t = t; save(); }, speed: (v) => { sp = Math.max(20, Math.min(130, v)); ui(); } } }), root = F.root, body = F.body;
  body.append(...[map, hint, C ? el('div', { cls: 'nl kb' }, el('div', { cls: 'now' }, nowB, nowI), sing?.root) : sing?.root, sheetBox, fall, keys].filter(Boolean));
  const cnt = counter(); body.append(say, cnt.root); const sheet = new Sheet(sheetBox);

  const defLoop = () => { const i = song.bars.findLastIndex((x) => x.s <= t + 0.01), j = Math.min(song.bars.length, Math.max(0, i) + 4), z = song.bars[j]; return [song.bars[Math.max(0, i)].s, z ? z.s : len]; };
  function setHand(h) { hand = P.hand = hand === 'B' ? (h === 'L' ? 'R' : 'L') : hand === h ? hand : 'B'; if (hold) release(); save(); ui(); draw(); }
  async function toggleWait() {
    if (wait) { wait = false; A.closeMic(); if (hold) release(); ui(); return; }
    A.wake(); wait = true; ui(); const ok = await A.openMic('note'); if (dead) { A.closeMic(); return; } if (!ok) toast(T('The microphone is not available here. Tap the keys instead, or open Compasso in Safari.'));
    if (!on) toggle();
  }
  function toggle(v = !on) {
    if (v === on) return; on = v; if (on) { A.wake(); if (t >= len - 0.05) go(loop ? loop[0] : 0); last = 0; sched = t - 1e-4; if (S.click && !wait && t >= 0) countIn(); raf = requestAnimationFrame(step); try { navigator.wakeLock?.request('screen').then((l) => { lock = l; }, () => {}); } catch { /* not offered */ } }
    else { cancelAnimationFrame(raf); A.hush(); if (hold) release(); P.t = t; save(); lock?.release?.().catch(() => {}); lock = null; } ui(); draw();
  }
  let lock = null, lead = 0;
  function countIn() { const bar = song.bars.find((x) => t < x.s + x.d) || song.bars[0], beat = 4 / bar.u, sec = beat / (bpmAt(t) / 60 * sp / 100), n = bar.b > 6 ? 3 : bar.b, c = A.ctx().currentTime; for (let i = 0; i < n; i++) A.tick(c + 0.05 + i * sec, !i); lead = n * sec + 0.05; }
  function go(q) { seek(q > 1e-3 ? q : -pre); }
  function seek(q) { t = Math.max(-pre, Math.min(len - 0.01, q)); sched = t - 1e-4; passed = -1; A.hush(); if (hold) release(); sheet.follow(t, true); draw(); drawMap(); }
  function release() { hold = null; need = new Set(); say.hidden = true; A.arm([]); }
  function pass() { const h = hold; if (!h) return; h.n.filter(mine).forEach((n) => { flash[n.m] = [performance.now(), n.h]; }); passed = h.s; t = h.s + 1e-3; sched = Math.max(sched, t); release(); last = 0; }
  function step(now) {
    if (!on) return; raf = requestAnimationFrame(step); let dt = Math.min(0.06, last ? (now - last) / 1000 : 0); last = now;
    if (hold) { if (A.heard()) pass(); else { say.firstChild.style.transform = `scale(${1 + A.level() * 1.6})`; draw(); return; } }
    if (lead > 0) { lead -= dt; draw(); return; }
    const v = bpmAt(t) / 60 * sp / 100; let nt = t + dt * v; const end = loop ? loop[1] : len;
    if (wait) { const s = steps.find((x) => x.s > passed + 1e-6 && x.s > t - 0.02 && x.s <= nt + 0.004 && x.s < end - 1e-3 && x.n.some(mine)); if (s) { others(s.s + 0.01, v); t = s.s; hold = s; const ms = [...new Set(s.n.filter(mine).map((n) => n.m))]; need = new Set(ms); A.arm(ms); say.hidden = false; say.lastChild.textContent = T(A.micOn() ? 'Listening' : view === 'score' ? 'Tap to go on' : 'Tap the keys to go on'); sheet.follow(t); draw(); return; } }
    others(Math.min(end - 1e-3, nt + 0.09 * v), v);
    if (nt >= end) { if (loop) { t = loop[0]; sched = t - 1e-4; passed = -1; } else { t = len - 0.01; toggle(false); t = -pre; P.t = 0; sheet.follow(t, true); draw(); drawMap(); return; } } else t = nt;
    sheet.follow(t); draw(); drawMap();
  }
  // sound everything that starts before q, slightly ahead of time so rhythm stays tight
  function others(q, v) {
    if (q <= sched) return; const c = A.ctx().currentTime;
    for (const n of notes) { if (n.s <= sched) continue; if (n.s > q) break; if (mine(n) && (wait || !S.mine)) continue; A.hit('p', n.m, c + Math.max(0, (n.s - t) / v), Math.max(0.12, n.d / v), (n.h === 'R' ? 0.72 : 0.5) * (n.g ? 0.7 : 1)); }
    if (S.click && !wait) for (const x of ticks) if (x.s > sched && x.s <= q) A.tick(c + Math.max(0, (x.s - t) / v), x.n === 1);
    if (S.click && !wait) for (const x of song.bars) { if (x.s > q) break; const u = 4 / x.u; for (let k = 0; k * u < x.d - 0.01; k++) { const s = x.s + k * u; if (s > sched && s <= q) A.tick(c + Math.max(0, (s - t) / v), !k); } }
    sched = q;
  }
  // ---- drawing
  const glow = {};
  const sprite = (h, w, H) => { const k = h + Math.round(w) + '/' + H; if (glow[k]) return glow[k]; const c = document.createElement('canvas'), p = 26; c.width = Math.ceil(w) + p * 2; c.height = H + p * 2; const x = c.getContext('2d'); x.shadowColor = `rgba(${HUE[h][3]},.85)`; x.shadowBlur = 22; x.fillStyle = `rgba(${HUE[h][3]},1)`; x.fillRect(p, p, w, H); return (glow[k] = c); };
  function chordNow() { const i = Math.max(0, C.findLastIndex((c) => c.s <= t + 1e-3)), a = C[i].name, n = C.slice(i + 1).find((c) => c.name !== a && (!loop || c.s < loop[1]))?.name || ''; if (nowB.textContent !== a) nowB.textContent = a; if (nowI.textContent !== n) nowI.textContent = n; }
  function draw() { if (C) chordNow(); sing?.at(t); cnt.show(ticks, t, on); if (view !== 'score') { drawFall(); drawKeys(); } }
  // the note's name sits on the note, with the finger number small and faint above it
  const wide = {}, wd = (x, s) => { if (wide[s]) return wide[s]; x.font = '600 100px Grotesk'; return (wide[s] = x.measureText(s).width / 100); };
  function label(x, n, cx, nw, yb, H, seen) {
    if (nw < 9) return; const nm = S.names && n.n ? noteName(n.n) : '', fg = S.fingers && !n.g && n.f ? String(n.f) : '', big = nm || fg; if (!big) return;
    const fs = Math.max(8, Math.min(18, Math.max(11, nw * 0.56), (nw - 2) / wd(x, big), nm ? Math.max(9, H * 1.05) : 18)), small = Math.max(9, Math.min(12, fs * 0.72)), both = nm && fg, room = fs * 0.74 + small * 0.74 + 5, tall = H >= Math.max(40, room + 12), base = tall ? yb - H + seen - 8 : both && H >= room + 5 ? yb - (H - room) / 2 : yb - H / 2 + fs * 0.36;
    const free = (n.nx - n.s - n.d) * pyNow, ink = H > 90 && yb - base > H * 0.55 ? '255,255,255' : n.h === 'R' ? '42,23,0' : '4,18,58'; // the far end of a long note is dark
    if (H <= fs * 0.8) { // too short to write on: the name goes beside it, away from where the run is heading, or above it in a chord
      const z = n.side; if (!z && free <= 14) return; x.font = `600 ${z ? 10 : Math.min(12, (nw + 4) / wd(x, big))}px Grotesk`; x.fillStyle = HUE[n.h][1];
      if (z) { x.textAlign = z < 0 ? 'right' : 'left'; x.fillText(big, cx + z * (nw / 2 + 4), yb - H / 2 + 3.6); x.textAlign = 'center'; } else x.fillText(big, cx, yb - H - 3); return;
    }
    if ((!tall || seen > fs + 6)) { x.fillStyle = `rgb(${ink})`; x.font = `600 ${fs}px Grotesk`; x.fillText(big, cx, base); }
    if (!both) return; x.font = `500 ${small}px Grotesk`; if (H >= room + 5) { if (!tall || seen > room + 10) { x.fillStyle = `rgba(${ink},.6)`; x.fillText(fg, cx, base - fs * 0.74 - 5); } } else if (free > small + 3) { x.fillStyle = `rgba(${HUE[n.h][3]},.62)`; x.fillText(fg, cx, yb - H - 4); }
  }
  // pixels per beat: 4.4 seconds of music fill the screen, less when short notes would be too thin to carry a name
  const quick = main.map((n) => n.d).sort((a, b) => a - b)[Math.floor(main.length * 0.12)] || 1, scale = (h) => h / (Math.max(2.4, Math.min(4.4, h * quick * 60 / med / 13)) * med / 60);
  // a long empty bar would hide the first notes: they start closer and gather speed until the song begins
  const ease = (t, room) => { if (t >= 0) return t; const D = Math.max(pre / 2, Math.min(pre, room * 0.82)); return t + (pre - D) / (pre * pre) * t * t; };
  let pyNow = 0; { const next = {}; for (let i = notes.length - 1; i >= 0; i--) { const n = notes[i]; n.nx = next[n.m] ?? 1e9; next[n.m] = n.s; }
    for (const hd of ['L', 'R']) { const a = main.filter((n) => n.h === hd); a.forEach((n, i) => { const near = (d) => a.slice(Math.max(0, i - 6), i + 7).some((o) => o !== n && Math.abs(o.s - n.s) < 0.02 && (o.m - n.m) * d > 0 && Math.abs(o.m - n.m) < 6), to = a.slice(i + 1).find((o) => o.s > n.s + 0.02 && o.m !== n.m), z = to && to.m > n.m ? -1 : 1; n.side = !near(z) ? z : !near(-z) ? -z : 0; }); } }
  function drawFall() {
    const [x, w, h] = fit(fall.firstChild); if (!w || !h) return; const real = t; t = ease(t, h / scale(h)); try { paintFall(x, w, h); } finally { t = real; }
  }
  function paintFall(x, w, h) {
    x.clearRect(0, 0, w, h); const kw = w / W0.length, py = pyNow = scale(h), now = performance.now();
    x.fillStyle = '#121318'; for (const m of W0) if (m % 12 === 0 || m % 12 === 5) x.fillRect(Math.round(kx(m, kw)[0]), 0, 1, h);
    x.font = '500 13px Grotesk'; x.textAlign = 'left'; for (let i = 0; i < song.bars.length; i++) { const y = h - (song.bars[i].s - t) * py; if (y < -2) break; if (y > h) continue; x.fillStyle = '#25262d'; x.fillRect(0, Math.round(y), w, 1); x.fillStyle = '#74767f'; if (y < h - 6) x.fillText(i + 1, 10, y - 6); }
    if (loop) { x.fillStyle = 'rgba(0,0,0,.6)'; const y1 = h - (loop[1] - t) * py; if (y1 > 0) x.fillRect(0, 0, w, y1); }
    const top = t + h / py; x.textAlign = 'center';
    for (let pass2 = 0; pass2 < 2; pass2++) for (const n of notes) {
      if (n.s > top) break; if (n.s + n.d < t) continue; const [nx, nw0] = kx(n.m, kw), blk = isB(n.m), nw = blk ? nw0 : nw0 * 0.74, X = nx + (nw0 - nw) / 2, yb = h - (n.s - t) * py, H = Math.max(6, n.d * py - 3), y = yb - H, dim = !mine(n), c = HUE[n.h];
      if (!pass2) { if (dim) continue; const p = 26, by = Math.min(yb, h), hh = Math.max(4, by - y), W2 = nw + p * 2; x.globalAlpha = n.s <= t ? 0.95 : 0.6; if (hh > 68) { const s = sprite(n.h, nw, 68); x.drawImage(s, 0, 0, s.width, 46, X - p, y - p, W2, 46); x.drawImage(s, 0, 46, s.width, 28, X - p, y + 20, W2, hh - 40); x.drawImage(s, 0, 74, s.width, 46, X - p, by - 20, W2, 46); } else x.drawImage(sprite(n.h, nw, Math.max(4, Math.round(hh / 4) * 4)), X - p, y - p, W2, hh + p * 2); x.globalAlpha = 1; continue; }
      const g = x.createLinearGradient(0, yb, 0, y); g.addColorStop(0, c[0]); g.addColorStop(Math.min(1, 46 / H), c[1]); if (H > 90) g.addColorStop(1, c[2]); else g.addColorStop(1, c[1]);
      x.globalAlpha = dim ? 0.16 : n.g ? 0.75 : 1; x.fillStyle = g; x.beginPath(); x.roundRect(X, y, nw, H, Math.min(3, H / 2)); x.fill();
      if (!dim) label(x, n, X + nw / 2, nw, yb, H, Math.min(yb, h) - y);
      x.globalAlpha = 1;
    }
    if (hold) for (const n of hold.n) if (need.has(n.m) && mine(n)) { const [nx, nw] = kx(n.m, kw), g = x.createLinearGradient(0, h, 0, h - 90); g.addColorStop(0, `rgba(${HUE[n.h][3]},${0.4 + 0.2 * Math.sin(now / 260)})`); g.addColorStop(1, `rgba(${HUE[n.h][3]},0)`); x.fillStyle = g; x.fillRect(nx, h - 90, nw, 90); }
  }
  function drawKeys() {
    const [x, w, h] = fit(keys.firstChild); if (!w || !h) return; const kw = w / W0.length, bh = h * 0.62, lit = {}, now = performance.now();
    for (const n of notes) { if (n.s > t + 0.001) break; if (n.s + n.d - 0.03 > t && (mine(n) || S.mine || true)) lit[n.m] = [n.h, mine(n) ? 1 : 0.35, n.n]; }
    if (hold) for (const n of hold.n) if (need.has(n.m)) lit[n.m] = [n.h, 1, n.n];
    for (const m in flash) { if (now - flash[m][0] > 240) delete flash[m]; else lit[m] = [flash[m][1], 1]; }
    x.clearRect(0, 0, w, h); x.textAlign = 'center';
    for (const m of W0) {
      const [X] = kx(m, kw), l = lit[m]; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9dade'); g.addColorStop(0.07, '#ffffff'); g.addColorStop(0.93, '#ffffff'); g.addColorStop(1, '#dfe0e4'); x.fillStyle = g; x.beginPath(); x.roundRect(X + 0.6, 0, kw - 1.2, h - 1, [0, 0, Math.min(5, kw / 6), Math.min(5, kw / 6)]); x.fill();
      if (l) { const q = x.createLinearGradient(0, 0, 0, h), c = HUE[l[0]]; q.addColorStop(0, c[1]); q.addColorStop(1, l[0] === 'R' ? '#ffdca6' : '#a9c1ff'); x.globalAlpha = l[1]; x.fillStyle = q; x.fill(); x.globalAlpha = 1; }
      if (S.names && kw > 13) { x.font = `${l ? 600 : 500} ${Math.min(16, Math.max(10, kw * 0.36))}px Grotesk`; x.fillStyle = l ? '#0b0b0d' : m % 12 === 0 ? '#4a4c55' : '#9a9ca6'; const nm = noteName(l && l[2] ? l[2] : 'CCDDEFFGGAAB'[m % 12]); x.fillText(nm + (m % 12 === 0 && kw > 26 && !(l && l[2] && l[2] !== 'C') ? Math.floor(m / 12) - 1 : ''), X + kw / 2, h - 12); }
    }
    for (let m = lo; m <= hi; m++) if (isB(m)) {
      const [X, bw] = kx(m, kw), l = lit[m]; x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.roundRect(X - 1, 0, bw + 3.5, bh + 3, [0, 0, 4, 4]); x.fill(); x.fillStyle = '#0c0c0f'; x.beginPath(); x.roundRect(X, 0, bw, bh, [0, 0, 3, 3]); x.fill();
      if (l) { const c = HUE[l[0]], q = x.createLinearGradient(0, 0, 0, bh); q.addColorStop(0, c[1]); q.addColorStop(1, c[0]); x.globalAlpha = l[1]; x.fillStyle = q; x.fill(); x.globalAlpha = 1; } else { x.fillStyle = '#2b2c33'; x.fillRect(X + bw * 0.16, 0, bw * 0.68, bh - 9); }
      if (S.names && l && bw > 12 && l[2]) { x.fillStyle = '#0b0b0d'; x.font = `600 ${Math.min(14, bw * 0.5)}px Grotesk`; x.fillText(noteName(l[2]), X + bw / 2, bh - 9); }
    }
  }
  const dens = song.bars.map((q) => ({ R: 0, L: 0 })); { let i = 0; for (const n of main) { while (i < song.bars.length - 1 && n.s >= song.bars[i + 1].s - 1e-3) i++; dens[i][n.h] = Math.max(dens[i][n.h], n.h === 'R' ? n.m : 0); if (n.h === 'L' && (!dens[i].L || n.m < dens[i].L)) dens[i].L = n.m; } }
  function drawMap() {
    const [x, w, h] = fit(map.firstChild); if (!w) return; x.clearRect(0, 0, w, h); const X = (q) => q / len * w, y = (m) => h - 5 - (m - lo) / (hi - lo) * (h - 10);
    song.bars.forEach((q, i) => { const a = X(q.s), ww = Math.max(1, X(q.d) - 1.5), past = q.s + q.d <= t, inL = !loop || (q.s >= loop[0] - 0.01 && q.s < loop[1] - 0.01); for (const hd of ['L', 'R']) if (dens[i][hd]) { x.fillStyle = `rgba(${HUE[hd][3]},${inL ? past ? 0.95 : 0.42 : 0.14})`; x.fillRect(a, y(dens[i][hd]) - 1, ww, 2); } });
    if (loop) { x.fillStyle = '#f4f1ea'; for (const q of loop) { const a = Math.min(w - 2, X(q)); x.fillRect(a, 0, 2, h); x.beginPath(); x.arc(a + 1, h / 2, 5, 0, 7); x.fill(); } }
    x.fillStyle = '#fff'; x.fillRect(Math.max(0, Math.min(w - 2, X(t))), 0, 2, h); map.setAttribute('aria-valuenow', Math.max(1, song.bars.findLastIndex((q) => q.s <= t + 0.01) + 1));
  }
  function ui() {
    vk.forEach((v, i) => views[i].setAttribute('aria-pressed', v === view)); hl.setAttribute('aria-pressed', hand !== 'R'); hr.setAttribute('aria-pressed', hand !== 'L'); F.ui({ on, looping: loop, waiting: wait, speed: sp, bpm: med });
  }
  function lay() {
    view = upright() ? 'score' : want; hint.hidden = !upright(); F.lay(); const H = body.clientHeight, W = body.clientWidth; if (!H) return; const full = view === 'score', strip = view === 'both'; sheetBox.hidden = !full && !strip; sheetBox.classList.toggle('full', full); if (sing && !C) sing.root.hidden = full || strip; fall.hidden = keys.hidden = full; say.style.top = cnt.root.style.top = 'auto'; say.style.bottom = cnt.root.style.bottom = full ? '26px' : keys.clientHeight + 14 + 'px'; sheetBox.style.height = strip ? Math.round(Math.min(270, H * 0.31)) + 'px' : '';
    keys.style.height = Math.round(Math.min(small ? 110 : 176, Math.max(84, Math.min(H * 0.24, W / W0.length * 4.6)))) + 'px'; ui(); if (!full) say.style.bottom = cnt.root.style.bottom = keys.offsetHeight + 14 + 'px';
    if (full || strip) { if (!sheet.an) sheetBox.append(busy); const k = small ? 34 : W > 1000 ? 46 : 40; sheet.in.style.transform = ''; if (sheet.an) sheet.sys = -1; sheet.load(song, k).then(() => { busy.remove(); sheet.follow(t, true); }, () => { busy.textContent = T('The score could not be drawn.'); }); if (sheet.an) sheet.follow(t, true); }
    draw(); drawMap();
  }
  // ---- touch
  const keyAt = (e) => { const r = keys.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, kw = r.width / W0.length; if (y < r.height * 0.62) for (let m = lo; m <= hi; m++) if (isB(m)) { const [X, bw] = kx(m, kw); if (x >= X && x <= X + bw) return m; } return W0[Math.max(0, Math.min(W0.length - 1, Math.floor(x / kw)))]; };
  keys.addEventListener('pointerdown', (e) => { A.wake(); const m = keyAt(e); A.hit('p', m, 0, 0.7, 0.75); flash[m] = [performance.now(), hold?.n.find((n) => n.m === m)?.h || 'R']; if (hold && need.has(m)) { need.delete(m); if (!need.size) pass(); } draw(); setTimeout(draw, 260); });
  let drag = null; fall.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, t, mv: 0 }; fall.setPointerCapture(e.pointerId); });
  fall.addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientY - drag.y; if (Math.abs(d) > 7) { if (!drag.mv && on) toggle(false); drag.mv = 1; } if (drag.mv) seek(drag.t + d / scale(fall.clientHeight)); });
  const up = () => { if (drag && !drag.mv) { if (hold) pass(); else toggle(); } else if (drag) { P.t = t; save(); } drag = null; }; fall.addEventListener('pointerup', up); fall.addEventListener('pointercancel', () => { drag = null; });
  sheetBox.addEventListener('click', (e) => { if (hold) return pass(); const q = sheet.timeAt(e.clientX, e.clientY); if (q != null) go(q > notes[0].s + 1e-3 ? q : 0); });
  let md = null; const qAt = (e) => { const r = map.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * len; }, snap = (q) => { let bst = 0; for (const x of [...song.bars.map((z) => z.s), len]) if (Math.abs(x - q) < Math.abs(bst - q)) bst = x; return bst; };
  map.addEventListener('pointerdown', (e) => { map.setPointerCapture(e.pointerId); const q = qAt(e), tol = 22 / map.clientWidth * len; md = loop ? Math.abs(q - loop[0]) < tol && Math.abs(q - loop[0]) <= Math.abs(q - loop[1]) ? 0 : Math.abs(q - loop[1]) < tol ? 1 : 't' : 't'; if (md === 't') go(q); });
  map.addEventListener('pointermove', (e) => { if (md == null) return; const q = qAt(e); if (md === 't') go(q); else { const s = snap(q); if (md ? s > loop[0] : s < loop[1]) { loop[md] = s; P.loop = loop; drawMap(); draw(); } } });
  map.addEventListener('pointerup', () => { if (md !== 't' && md != null && (t < loop[0] || t >= loop[1])) go(loop[0]); md = null; P.t = t; save(); });
  const hop = (d) => { const i = song.bars.findLastIndex((q) => q.s <= t + 0.01); i + d < 0 ? go(0) : seek(song.bars[Math.min(song.bars.length - 1, i + d)].s); };
  const kd = (e) => { if (e.target.closest?.('button') && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowLeft') hop(-1); else if (e.key === 'ArrowRight') hop(1); else if (e.key === 'Escape') F.close() || close(); }; addEventListener('keydown', kd);
  const ro = new ResizeObserver(lay); ro.observe(body); const vz = () => { if (document.hidden) toggle(false); }; document.addEventListener('visibilitychange', vz);
  A.warm('p', notes.map((n) => n.m)); ui();
  return { root, stop() { dead = true; toggle(false); A.closeMic(); ro.disconnect(); removeEventListener('keydown', kd); document.removeEventListener('visibilitychange', vz); P.t = t; save(); }, get t() { return t; }, seek, get hold() { return hold; }, sheet };
}
