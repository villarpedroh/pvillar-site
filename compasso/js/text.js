// Pasted guitar text: chord sheets ("Am  C  G", "[Am]", "| Am | C G |") and ASCII tab.
import { readChord } from './chords.js';
export function readText(src) {
  const pg = /^\s*Compasso page: (.*)$/m.exec(src); if (pg) { const r = readText(src.replace(pg[0], '')); return r && { ...r, ...pageTitle(pg[1]) }; }
  const lines = src.replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n');
  // a song sheet may hold a short tab for its intro: it is still a chord page when most chords sit over words
  const only = (l) => { const t = l.trim().split(/\s+/); return t[0] && t.every((x) => readChord(x.replace(/^\(|\)$/g, '')) || readChord(x)); };
  const sung = lines.filter((l, i) => only(l) && /\p{Ll}{2}/u.test(lines[i + 1] || '') && !/-{3}/.test(lines[i + 1])).length, tab = sung < 5 && readTab(lines); if (tab) return { inst: 'guitar', beats: 4, bpm: 80, tab };
  const bars = []; let beats = 4, barred = false; const cap = /\bcapo\D{0,14}(\d{1,2})/i.exec(src), capo = cap ? Math.min(11, +cap[1]) : 0;
  // chord pages often open with "Title Chords by Artist"
  const hd = /^\s*(.{1,80}?)\s+(?:chords|tabs?|cifra)\s+by\s+(.{1,60}?)\s*$/im.exec(lines.slice(0, 12).join('\n')); const tm = /\b([2346])\s*\/\s*([48])\b/.exec(src); if (tm) beats = tm[2] === '8' ? +tm[1] / 2 : +tm[1]; if (/\b6\s*\/\s*8\b/.test(src)) beats = 3;
  for (let l of lines) {
    if (/^\s*\S+\s*[:=]?\s+(?:[x\d]{6}|(?:[x\d]{1,2}[- ]){5}[x\d]{1,2})\b/i.test(l) || /^\s*(tuning|key|capo|difficulty|afina|tom\b|tono)/i.test(l)) continue; // chord diagrams and page details
    if (/[[{]/.test(l) && /\[[A-G][^\]]{0,9}\]/.test(l)) { for (const m of l.matchAll(/\[([^\]]{1,10})\]/g)) if (readChord(m[1])) bars.push(m[1]); continue; }
    const tk = l.replace(/^\s*[[(](?![A-G][#b]?[\w/()+#°º-]{0,8}[\])])[^\])]{2,40}[\])]\s*:?/, '').replace(/^\s*(intro|verse|chorus|bridge|solo|outro|refr[aã]o|verso|ponte|final|coda)\b[^:|]*[:|]?/i, '').replace(/\bN\.?C\.?(?=\s|$)/g, ' ').trim().split(/\s+/).map((x) => x.replace(/^\((.+)\)$/, '$1').replace(/^[(*~]+|[*~,.…]+$/g, '').replace(/^([^()]+)\)$/, '$1')).filter(Boolean); if (!tk.length) continue;
    const ch = tk.filter((x) => readChord(x)), noise = tk.filter((x) => !readChord(x) && !/^[|:.\-/%()x\d\s]+$/i.test(x)); if (!ch.length || noise.length) continue; const rp = /(?:^|\s)\(?x\s*(\d)\)?\s*$|(?:^|\s)\(?(\d)\s*x\)?\s*$/i.exec(l), from = bars.length;
    if (l.includes('|')) barred = true, l.split('|').forEach((b) => { const c = b.trim().split(/\s+/).filter((x) => readChord(x)); if (c.length) bars.push(c.slice(0, beats === 3 ? 3 : 4).join(':')); else if (/%/.test(b) && bars.length) bars.push(bars.at(-1)); }); else bars.push(...ch); if (rp) { const part = bars.slice(from); for (let k = 1; k < Math.min(8, +(rp[1] || rp[2])); k++) bars.push(...part); }
  }
  return bars.length ? { inst: 'guitar', beats, bpm: 84, st: beats === 3 ? 'slow3' : 'slow4', c: bars.join(' '), ...(capo ? { capo } : {}), ...(hd ? { t: hd[1].trim(), by: hd[2].trim() } : {}), barred } : null;
}
// "Song - Artist - Site", "Song Chords by Artist", "Song - Site (chords)"
export function pageTitle(s) {
  const p = s.replace(/\s+/g, ' ').trim().slice(0, 160).replace(/\s*[|@].*$/, '').split(/\s+[-–—]\s+/), by = /^(.+?)\s+(?:chords|tabs?|cifra)\s+by\s+(.+)$/i.exec(p[0]); if (by) return { t: by[1], by: by[2] };
  return { t: p[0].replace(/\s+(chords|tabs?|cifra)$/i, ''), by: p[1] && !/cifra|chord|\btabs?\b|letras/i.test(p[1]) ? p[1] : '' };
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
// Chord pages say which chord comes next, not how long it lasts: spread them evenly.
export function spread(chords, n) {
  const beats = n % 3 ? 4 : 3, out = []; if (n === 2) for (let i = 0; i < chords.length; i += 2) out.push(chords.slice(i, i + 2).join(':')); else for (const c of chords) for (let k = 0; k < n / beats; k++) out.push(c);
  return { beats, st: beats === 3 ? 'slow3' : 'slow4', c: out.join(' ') };
}
