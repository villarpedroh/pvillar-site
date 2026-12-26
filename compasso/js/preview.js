// The opening of a song, from the list: tap to hear about 30 seconds, tap again to stop.
import * as A from './audio.js';
import { S } from './store.js';
import { compile } from './guitar.js';
import { STRUM } from './guitar-songs.js';
import { shape, pitches, OPEN } from './chords.js';
const MAX = 30; let id = null, timer = 0, run = 0, tell = () => {}, state = '';
const set = (i, s) => { id = i; state = s; tell(); };
export const previewing = (i) => i === id ? state : '';
export const onPreview = (f) => { tell = f; };
// [sound, note, second, length, loudness, in time order]
function pianoNotes(p) {
  const tp = p.bpm ? [{ s: 0, bpm: p.bpm }] : p.tempos, out = []; let q = 0, sec = 0, k = 0; const bpm = () => Math.min(240, Math.max(24, tp[k].bpm)), at = (s) => { while (k + 1 < tp.length && tp[k + 1].s <= s) { sec += (tp[k + 1].s - q) * 60 / bpm(); q = tp[++k].s; } return sec + (s - q) * 60 / bpm(); };
  for (const n of [...p.notes].sort((a, b) => a.s - b.s)) { const t = at(n.s); if (t > MAX) break; out.push(['p', n.m, t, Math.max(0.12, n.d * 60 / bpm()), (n.h === 'R' ? 0.72 : 0.5) * (n.g ? 0.7 : 1)]); } return out;
}
function guitarNotes(song) {
  const M = compile(song), b = 60 / song.bpm, cap = song.capo || 0; if (M.tab) return M.tab.flatMap((e) => e.n.map(([s, f]) => ['g', OPEN[s] + f + cap, e.s * b, Math.min(2.4, Math.max(e.d * b, 1)), 0.75])).filter((n) => n[2] <= MAX);
  const pat = STRUM[song.st] || (song.beats === 3 ? STRUM.slow3 : STRUM.slow4), out = [];
  for (const bar of M.bars) for (const [o, d] of pat) { const q = bar.s + o; if (o >= bar.d || q * b > MAX) continue; let c = M.ch[0]; for (const x of M.ch) { if (x.s > q + 1e-3) break; c = x; } const s = shape(c.name, S.easy); if (!s) continue; let p = pitches(s).filter((m) => m != null); if (d === 'u') p = p.reverse().slice(0, 4); p.forEach((m, i) => out.push(['g', m + cap, q * b + i * 0.013, b * 1.1, d === 'u' ? 0.34 : 0.46])); } return out;
}
export function stopPreview() { run++; clearInterval(timer); timer = 0; if (id != null) { A.hush(); set(null, ''); } }
export async function preview(song, open) {
  const same = id === song.id; stopPreview(); if (same) return; A.wake(); const me = run; set(song.id, 'wait');
  try {
    const N = song.inst !== 'piano' && (song.tab || song.c) ? guitarNotes(song) : pianoNotes(await open(song)); if (me !== run) return; await A.warm(N[0][0], N.map((n) => n[1])); if (me !== run) return;
    const lead = N[0][2], end = Math.min(MAX, N.at(-1)[2] - lead + N.at(-1)[3]), t0 = A.ctx().currentTime + 0.06; let i = 0; set(song.id, 'on');
    const feed = () => { const now = A.ctx().currentTime - t0; for (; i < N.length && N[i][2] - lead < now + 1.5; i++) { const [k, m, t, d, v] = N[i], u = t - lead; if (u < end) A.hit(k, m, t0 + u, d, v * (u > MAX - 4 ? Math.max(0.05, (MAX - u) / 4) : 1)); } if (now > end + 0.4) stopPreview(); };
    feed(); timer = setInterval(feed, 300);
  } catch (e) { if (me === run) stopPreview(); throw e; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopPreview(); });
