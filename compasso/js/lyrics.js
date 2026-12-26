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
// a line too wide for the screen becomes two, broken between words
function split(lines, width, size, nameOf) {
  const x = document.createElement('canvas').getContext('2d'), big = `500 ${size}px Grotesk`, small = `600 ${Math.max(13, size * 0.6)}px Grotesk`, tw = (t, f) => { x.font = f; return x.measureText(t).width; };
  const w1 = ([, t, c]) => Math.max(tw(t, big), c ? tw(nameOf(c), small) + 8 : 0), wide = (w) => w.reduce((a, p) => a + w1(p), 0), out = [];
  lines.forEach((l, i) => {
    const end = lines[i + 1]?.s ?? l.w.at(-1)[0] + 4, parts = l.w.flatMap(([s, t, c], k) => { const e = l.w[k + 1]?.[0] ?? Math.max(end, s + 1), ws = t.match(/\s*\S+\s*/g) || [t]; let n = 0; return ws.map((q, j) => { const r = [s + (e - s) * n / Math.max(1, t.length), q, j ? '' : c, k]; n += q.length; return r; }); });
    const n = Math.ceil(wide(l.w) / width); if (n < 2) return out.push(l); const goal = wide(l.w) / n; let row = [], sum = 0; const rows = [row];
    parts.forEach((p, k) => { const w = w1(p), fresh = !k || /\s$/.test(parts[k - 1][1]) || /^\s/.test(p[1]); let word = w; for (let j = k + 1; j < parts.length && !/\s$/.test(parts[j - 1][1]) && !/^\s/.test(parts[j][1]); j++) word += w1(parts[j]); if (row.length && fresh && (sum + word > width || (sum >= goal * 0.92 && rows.length < n))) { rows.push(row = []); sum = 0; } row.push(p); sum += w; });
    for (const r of rows) { const w = []; let last = -1; for (const [s, t, c, k] of r) { if (k === last) w.at(-1)[1] += t; else w.push([s, w.length ? t : t.replace(/^\s+/, ''), c]); last = k; } out.push({ s: w[0][0], w }); }
  }); return out;
}
export function band(all, nameOf = (c) => c) {
  const a = el('div', { cls: 'l1' }), b = el('div', { cls: 'l2' }), root = el('div', { cls: 'ly' }, a, b); let lines = all, li = -1, wi = -1, W = 0;
  const has = all.some((l) => l.w.some((x) => x[2])), fill = (box, l) => { box.replaceChildren(...(l ? l.w.map(([, t, c]) => el('span', {}, has ? el('i', {}, c ? nameOf(c) : '') : null, el('b', {}, t || ' '))) : [])); box.style.fontSize = ''; for (let n = 0; n < 5 && box.clientWidth && box.scrollWidth > box.clientWidth; n++) box.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(box).fontSize) * Math.min(0.97, box.clientWidth / box.scrollWidth) * 10) / 10}px`; };
  return { root, at(t) {
    if (!root.clientWidth) return; if (W !== root.clientWidth) { W = root.clientWidth; li = -1; lines = split(all, a.clientWidth, parseFloat(getComputedStyle(root).getPropertyValue('--fit')) || 17, nameOf); }
    let i = 0; while (i + 1 < lines.length && lines[i + 1].s <= t + 0.02) i++;
    if (i !== li) { li = i; wi = -1; fill(a, lines[i]); fill(b, lines[i + 1]); }
    let k = -1; lines[i].w.forEach((x, n) => { if (x[0] <= t + 0.02) k = n; }); if (k !== wi) { wi = k; [...a.children].forEach((e, n) => { e.className = n === k ? 'on' : n < k ? 'was' : ''; }); }
  } };
}
