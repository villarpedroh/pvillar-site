// Chord songs on the piano: the same bars, played as real piano chords.
// Left hand holds the bass, right hand takes the closest inversion so it moves as little as possible.
import { readChord, OPEN } from './chords.js';
import { parseMusicXML, toMusicXML } from './score.js';
import { compile } from './guitar.js';
import { linesOf } from './lyrics.js';
import { S } from './store.js';
import { noteName } from './i18n.js';
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = (s) => (PC[s[0]] + (/[#♯]/.test(s) ? 1 : /[b♭]/.test(s) ? 11 : 0)) % 12;
const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], FIFTHS = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
// chord name -> root, bass and the distances of its notes from the root
export function tones(name) {
  if (!readChord(name)) return null; const m = /^([A-G][#b♯♭]?)(.*?)(?:\/([A-G][#b♯♭]?))?$/.exec(name.trim()), root = pcOf(m[1]), q = m[2].replace(/♯/g, '#').replace(/♭/g, 'b'), core = q.replace(/\(.*\)/, ''), num = (n) => new RegExp(`(?:^|[^\\d#b])${n}(?![\\d])(?![+-](?:$|[)/]))`).test(q);
  const maj7 = /maj|M7|7M|(?:^|[^\d])7\+/.test(core) || /7M/.test(q), full = /°|º/.test(core) && !/ø/.test(core), dim = full || /dim|ø/.test(core), minor = !dim && /^m(?!aj)/.test(core), sus4 = /sus4|sus$|sus\(|^4|7\/4|4\/7/.test(core) || (/\(4/.test(q)), sus2 = /sus2|^2$/.test(core), five = core === '5';
  const s = new Set([0]); if (sus4) s.add(5); else if (sus2) s.add(2); else if (!five) s.add(minor || dim ? 3 : 4);
  s.add(dim || /b5|5-|5b/.test(q) ? 6 : /aug|^\+|#5|5\+/.test(q) ? 8 : 7);
  if (full || /dim7/.test(core)) s.add(9); else if (maj7) s.add(11); else if (/ø/.test(core) || (/7|9|11|13/.test(core) && !/add|6\/9|69/.test(core))) s.add(10);
  if (/^m?6|6\/9|69/.test(core)) s.add(9); if (/b9|9-/.test(q)) s.add(1); else if (/#9|9\+/.test(q)) s.add(3); else if (/9/.test(q) || /add2/.test(q)) s.add(2);
  if (/#11|11\+/.test(q)) s.add(6); else if (/11|add4/.test(q)) s.add(5); if (/b13|13-/.test(q)) s.add(8); else if (/13/.test(q)) s.add(9);
  return { root, bass: m[3] ? pcOf(m[3]) : root, iv: [...s].sort((a, b) => a - b) };
}
function keyOf(ch, up) { // the major key (or its relative minor) that holds most of the chords
  let best = 0, top = -1; const C = ch.map((c) => { const t = tones(c.name); return t && [(t.root + up) % 12, t.iv.includes(3) && !t.iv.includes(4)]; }).filter(Boolean);
  for (let k = 0; k < 12; k++) { let n = 0; C.forEach(([r, mi], i) => { const d = (r - k + 12) % 12, fits = mi ? [2, 4, 9].includes(d) : [0, 5, 7].includes(d), home = mi ? d === 9 : d === 0; n += (fits ? 1 : 0) + (home ? 0.3 : 0) + (home && i === C.length - 1 ? 2 : 0) + (home && !i ? 1 : 0); }); if (n > top) { top = n; best = k; } } return FIFTHS[best];
}
function rename(name, up, fifths) { return up ? name.replace(/^[A-G][#b♯♭]?|(?<=\/)[A-G][#b♯♭]?$/g, (r) => (fifths < 0 ? FL : SH)[(pcOf(r) + up) % 12]) : name; }
// the right hand: up to four notes, close to where it was
function voice(t, up, prev) {
  let iv = [...t.iv]; if (iv.length > 4) iv = iv.filter((x) => x !== 0); if (iv.length > 4) iv = iv.filter((x) => x !== 7); iv = iv.slice(-4); const pcs = [...new Set(iv.map((x) => (t.root + up + x) % 12))]; let best = null, cost = 1e9;
  for (let lo = 57; lo <= 68; lo++) { if (!pcs.includes(lo % 12)) continue; const v = []; for (let m = lo; v.length < pcs.length; m++) if (pcs.includes(m % 12)) v.push(m); const mid = (v[0] + v.at(-1)) / 2, move = prev ? v.reduce((a, m) => a + Math.min(...prev.map((p) => Math.abs(p - m))), 0) : v[0] % 12 === (t.root + up) % 12 ? -4 : 0, c = move + Math.abs(mid - 65) * 0.5; if (c < cost) { cost = c; best = v; } } return best;
}
function arrange(song) {
  const M = compile(song), up = song.capo || 0, fifths = keyOf(M.ch, up), map = {}; let prev = null;
  const ch = M.ch.map((c) => { const t = tones(c.name); if (!t) return { ...c, v: [], b: null }; const v = prev?.name === c.name ? prev.v : voice(t, up, prev?.v); prev = { name: c.name, v }; const b = 41 + ((t.bass + up) % 12 - 5 + 12) % 12, name = rename(c.name, up, fifths); map[c.name] = map[c.name] || { name, v, b }; return { ...c, name, v, b }; });
  return { M, ch, up, fifths, map };
}
// the usual hand for each shape: 1 3 5, or 1 2 5 when the top gap is the wide one
const fingers = (v) => v.length > 3 ? [1, 2, 3, 5] : v.length < 3 ? [1, 5] : [1, v[1] - v[0] <= 2 || v[2] - v[1] >= 5 ? 2 : v[2] - v[1] <= 2 ? 4 : 3, 5];
export const asKeys = (s) => ({ ...s, id: 'k-' + s.id, inst: 'piano', src: s });
// a tab has notes, not chords: low strings go to the left hand, the rest to the right
function fromTab(s) {
  const B = s.beats, bars = Array.from({ length: Math.ceil(s.tab.len / B - 1e-3) }, () => ({ r: [], l: [] })), count = Array(12).fill(0);
  bars.forEach((bar, i) => { const from = i * B; for (const h of ['r', 'l']) { const at = new Map(); for (const e of s.tab.ev) if (e.s >= from - 1e-3 && e.s < from + B - 1e-3) for (const [st, f] of e.n) if ((st < 3) === (h === 'l')) { const k = Math.round((e.s - from) * 12) / 12, m = OPEN[st] + f + (s.capo || 0); if (!at.has(k)) at.set(k, new Set()); at.get(k).add(m); count[m % 12]++; }
    const ks = [...at.keys()].sort((a, b) => a - b); if (ks.length && ks[0] > 0.01) bar[h].push({ p: [], d: ks[0] }); ks.forEach((k, j) => bar[h].push({ p: [...at.get(k)], d: (ks[j + 1] ?? B) - k })); } });
  let key = 0, top = -1; for (let k = 0; k < 12; k++) { const n = [0, 2, 4, 5, 7, 9, 11].reduce((a, x) => a + count[(k + x) % 12], 0) - Math.abs(FIFTHS[k]) * 0.01; if (n > top) { top = n; key = k; } }
  const xml = toMusicXML({ title: s.t, by: s.by, bpm: s.bpm, fifths: FIFTHS[key], beats: B, unit: 4, bars }); return { ...parseMusicXML(xml), xml };
}
export function keysSong(s, mode) {
  if (!s.c) return fromTab(s);
  const { M, ch, fifths } = arrange(s), B = s.beats, half = (x) => Math.round(x * 2) / 2;
  const bars = M.bars.map((bar) => { const r = [], l = [], cs = ch.filter((c) => c.s >= bar.s - 1e-3 && c.s < bar.s + bar.d - 1e-3), st = cs.map((c) => half(c.s - bar.s)); cs.forEach((c, i) => {
    const d = (st[i + 1] ?? B) - st[i]; if (d <= 0) return; l.push({ p: c.b == null ? [] : [c.b], d }); if (mode === 'broken' && c.v.length) { const o = c.v.length > 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 1]; for (let k = 0; k * 0.5 < d - 0.01; k++) r.push({ p: [c.v[o[k % (B === 3 ? 6 : 4) % o.length]]], d: 0.5 }); } else if (d >= 4 && d % 2 === 0) for (let k = 0; k < d; k += 2) r.push({ p: c.v, d: 2 }); else r.push({ p: c.v, d });
  }); return { r, l }; });
  const xml = toMusicXML({ title: s.t, by: s.by, bpm: s.bpm, fifths, beats: B, unit: 4, bars }), p = parseMusicXML(xml), map = {}; let k = 0; p.notes.filter((n) => n.h === 'R').sort((a, b) => a.s - b.s).forEach((n) => { while (k + 1 < ch.length && half(ch[k + 1].s) <= n.s + 1e-3) k++; const i = ch[k].v.indexOf(n.m); if (i >= 0) { n.f = fingers(ch[k].v)[i]; delete n.e; } }); M.ch.forEach((c, i) => { map[c.name] = ch[i].name; });
  return { ...p, xml, chords: ch, lines: linesOf(s, M)?.map((l) => ({ ...l, w: l.w.map(([q, t, c]) => [q, t, map[c] || c]) })), mode };
}
// small keyboards for the song's page
export function keyShapes(s, max, w) { return Object.values(arrange(s).map).slice(0, max).map((c) => ({ name: c.name, svg: draw(c, w) })); }
export function draw(c, w) {
  const bl = (m) => [1, 3, 6, 8, 10].includes(m % 12), v = c.v; if (!v.length) return ''; let lo = v[0] - 1; if (bl(lo)) lo--; const W = []; for (let m = lo; W.length < 10; m++) if (!bl(m)) W.push(m); const k = w / 10, H = Math.round(w * 0.46), bh = H * 0.6; let a = '', b = '', t = '';
  const flat = /^[A-G]b|\/[A-G]b/.test(c.name);
  W.forEach((m, i) => { const on = v.includes(m); a += `<rect x="${i * k + 0.5}" y="0" width="${k - 1}" height="${H}" rx="2" fill="${on ? '#ffc978' : '#fff'}"/>`; if (on && S.names) t += `<text x="${i * k + k / 2}" y="${H - k * 0.38}" font-size="${k * 0.72}" fill="#2a1700">${noteName(c.names?.[m % 12] || SH[m % 12])}</text>`; const s = m + 1; if (bl(s) && i < 9) b += `<rect x="${(i + 1) * k - k * 0.31}" y="0" width="${k * 0.62}" height="${bh}" rx="1.5" fill="${v.includes(s) ? '#e59a3a' : '#0c0c0f'}"/>`; });
  return `<svg role="img" aria-label="${[...v].map((m) => (flat ? FL : SH)[m % 12]).join(' ')}" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" font-weight="600" text-anchor="middle">${a}${b}${t}</svg>`;
}
