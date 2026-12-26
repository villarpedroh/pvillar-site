// Pasted guitar text: chord sheets ("Am  C  G", "[Am]", "| Am | C G |") and ASCII tab.
import { readChord } from './chords.js';
export function readText(src) {
  const lines = src.replace(/\r/g, '').split('\n'); const tab = readTab(lines); if (tab) return { inst: 'guitar', beats: 4, bpm: 80, tab };
  const bars = []; let beats = 4; const tm = /\b([2346])\s*\/\s*([48])\b/.exec(src); if (tm) beats = tm[2] === '8' ? +tm[1] / 2 : +tm[1]; if (/\b6\s*\/\s*8\b/.test(src)) beats = 3;
  for (const l of lines) {
    if (/[[{]/.test(l) && /\[[A-G][^\]]{0,9}\]/.test(l)) { for (const m of l.matchAll(/\[([^\]]{1,10})\]/g)) if (readChord(m[1])) bars.push(m[1]); continue; }
    const tk = l.replace(/^\s*(intro|verse|chorus|bridge|solo|outro|refr[aã]o|verso|ponte|final|coda)\b[^:|]*[:|]?/i, '').trim().split(/\s+/).filter(Boolean); if (!tk.length) continue;
    const ch = tk.filter((x) => readChord(x)), noise = tk.filter((x) => !readChord(x) && !/^[|:.\-/%()x\d\s]+$/i.test(x)); if (!ch.length || noise.length) continue;
    if (l.includes('|')) l.split('|').forEach((b) => { const c = b.trim().split(/\s+/).filter((x) => readChord(x)); if (c.length) bars.push(c.slice(0, beats === 3 ? 3 : 4).join(':')); else if (/%/.test(b) && bars.length) bars.push(bars.at(-1)); }); else bars.push(...ch);
  }
  return bars.length ? { inst: 'guitar', beats, bpm: 84, st: beats === 3 ? 'slow3' : 'slow4', c: bars.join(' ') } : null;
}
function readTab(lines) {
  const row = /^\s*([eEBbGgDdAa]?)[#b]?\s*[|:‖](.*[-–—].*)$/, blocks = []; let cur = [];
  for (const l of [...lines, '']) { const m = row.exec(l) || (/^[-|\dhpbx~/\\().\s]{12,}$/.test(l) && /-{3}/.test(l) ? [0, '', l] : null); if (m) { cur.push(m[2].replace(/[–—]/g, '-')); if (cur.length === 6) { blocks.push(cur); cur = []; } } else cur = []; }
  if (!blocks.length) return null; const ev = []; let base = 0;
  for (const b of blocks) {
    const W = Math.max(...b.map((r) => r.length)), cols = []; const barAt = []; for (let c = 0; c < W; c++) if (b.filter((r) => r[c] === '|').length >= 4) barAt.push(c); if (!barAt.length || barAt.at(-1) < W - 3) barAt.push(W);
    b.forEach((r, i) => { for (const m of r.matchAll(/\d+/g)) { let v = m[0]; if (+v > 24) { [...v].forEach((c, k) => cols.push([m.index + k, 5 - i, +c])); continue; } cols.push([m.index, 5 - i, +v]); } }); cols.sort((x, y) => x[0] - y[0]);
    let from = 0; for (const e of barAt) { const inb = cols.filter((c) => c[0] >= from && c[0] < e); if (inb.length) { const w = Math.max(4, e - from), g = []; for (const c of inb) { const l = g.at(-1); if (l && c[0] - l.x <= 1 && !l.n.some((y) => y[0] === c[1])) l.n.push([c[1], c[2]]); else g.push({ x: c[0], n: [[c[1], c[2]]] }); } const x0 = g[0].x; let prev = -1; g.forEach((q) => { let s = Math.round((q.x - x0) / (w - (x0 - from)) * 16) / 4; if (s <= prev) s = prev + 0.25; prev = s; ev.push({ s: base + Math.min(3.99, s), d: 0.5, n: q.n }); }); base += 4; } from = e + 1; }
  }
  return ev.length ? { ev, len: base } : null;
}
