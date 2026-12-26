// Words under the chords. A line is { s, w: [[beat, text, chord name or ''], ...] }.
import { el } from './dom.js';
// Built-in songs write one piece per bar: "pickup|bar 1|bar 2/ next line|...". A trailing "-" joins two pieces of a word.
function fromBars(v, M) {
  const out = []; let line = []; const push = (s, t) => { if (t.trim()) line.push([s, t.replace(/\s+/g, ' ')]); }, cut = () => { if (line.length) out.push(line); line = []; };
  v.split('|').forEach((seg, i) => { const b = M.bars[i - 1], d = M.bars[0].d; seg.split('/').forEach((t, k) => { if (k) cut(); push(b ? b.s + (k ? d * 0.6 : 0) : -d * 0.4, t); }); }); cut();
  return out.map((l) => l.map(([s, t], i) => [s, /-$/.test(t.trim()) ? t.trim().slice(0, -1) : i < l.length - 1 ? t.trim() + ' ' : t.trim()]));
}
export function linesOf(song, M) {
  let L = song.ly || (song.v && M ? fromBars(song.v, M) : null); if (!L?.length) return null;
  if (!song.ly) L = L.map((l) => { let last = ''; return l.map(([s, t]) => { const c = s < 0 ? null : M.ch.find((x) => Math.abs(x.s - s) < 0.01), n = c && c.name !== last ? c.name : ''; if (n) last = n; return [s, t, n]; }); });
  return L.map((w) => ({ s: w[0][0], w }));
}
export const wordsOf = (song) => song.ly ? song.ly.map((l) => l.map((x) => x[1]).join('')).join(' ') : (song.v || '').replace(/-\|/g, '').replace(/[|/]/g, ' ');
// chord sheet positions -> beats, once the length of each chord is known
export function timed(lw, starts, names) {
  const S = (i) => i < 0 ? -1 : i >= starts.length ? starts.at(-1) + (i - starts.length + 1) * 0.5 : starts[Math.floor(i)] + (i % 1) * ((starts[Math.floor(i) + 1] ?? starts[Math.floor(i)] + 4) - starts[Math.floor(i)]);
  return lw.map((l) => l.map(([i, t]) => [S(i), t, i % 1 || i < 0 ? '' : names[i] || '']));
}
export function band(lines, nameOf = (c) => c) {
  const a = el('div', { cls: 'l1' }), b = el('div', { cls: 'l2' }), root = el('div', { cls: 'ly' }, a, b); let li = -1, wi = -1, W = 0;
  const has = lines.some((l) => l.w.some((x) => x[2])), fill = (box, l) => { box.replaceChildren(...(l ? l.w.map(([, t, c]) => el('span', {}, has ? el('i', {}, c ? nameOf(c) : '') : null, el('b', {}, t || ' '))) : [])); box.style.fontSize = ''; const k = box.clientWidth / Math.max(1, box.scrollWidth); if (k < 1) box.style.fontSize = `${Math.max(12, Math.floor(parseFloat(getComputedStyle(box).fontSize) * k * 10) / 10)}px`; };
  return { root, at(t) {
    if (!root.clientWidth) return; let i = 0; while (i + 1 < lines.length && lines[i + 1].s <= t + 0.02) i++;
    if (i !== li || W !== root.clientWidth) { li = i; W = root.clientWidth; wi = -1; fill(a, lines[i]); fill(b, lines[i + 1]); }
    let k = -1; lines[i].w.forEach((x, n) => { if (x[0] <= t + 0.02) k = n; }); if (k !== wi) { wi = k; [...a.children].forEach((e, n) => { e.className = n === k ? 'on' : n < k ? 'was' : ''; }); }
  } };
}
