// Twenty places to start a song from, three loops each. Chords are written as steps of the key
// ("2m7", "b6"), so any of them can move to any key and still be spelled correctly.
import { readChord } from './chords.js';
// kind: every note, then five that always work. `free` kinds have no seven-letter spelling.
export const KIND = {
  major: { all: [0, 2, 4, 5, 7, 9, 11], five: [0, 2, 4, 7, 9], n: 'major', p: 'major pentatonic' }, minor: { all: [0, 2, 3, 5, 7, 8, 10], five: [0, 3, 5, 7, 10], n: 'minor', p: 'minor pentatonic', m: 1 },
  dorian: { all: [0, 2, 3, 5, 7, 9, 10], five: [0, 2, 3, 7, 9], n: 'Dorian', p: 'minor with a bright 6th', m: 1 }, lydian: { all: [0, 2, 4, 6, 7, 9, 11], five: [0, 2, 4, 6, 7], n: 'Lydian', p: 'major with a raised 4th' },
  mixo: { all: [0, 2, 4, 5, 7, 9, 10], five: [0, 2, 4, 7, 10], n: 'Mixolydian', p: 'major with a flat 7th' }, phryg: { all: [0, 1, 3, 5, 7, 8, 10], five: [0, 1, 3, 5, 7], n: 'Phrygian', p: 'minor with a flat 2nd', m: 1 },
  harm: { all: [0, 2, 3, 5, 7, 8, 11], five: [0, 2, 3, 7, 8], n: 'harmonic minor', p: 'Hirajoshi', m: 1 }, blues: { all: [0, 3, 5, 6, 7, 10], five: [0, 3, 5, 7, 10], n: 'blues scale', p: 'minor pentatonic', free: 1, let: [0, 2, 3, 4, 4, 6] },
  dim: { all: [0, 1, 3, 4, 6, 7, 9, 10], five: [0, 4, 6, 7, 10], n: 'diminished scale', p: 'major with a raised 4th and flat 7th', free: 1 }, whole: { all: [0, 2, 4, 6, 8, 10], five: [0, 2, 4, 6, 8], n: 'whole tone scale', p: 'whole tones', free: 1 },
  hexa: { all: [0, 3, 4, 7, 8, 11], five: [0, 3, 4, 7, 8], n: 'hexatonic scale', p: 'hexatonic', free: 1, m: 1 },
};
// id, name, beats per minute for the preview, then three loops: home key, kind, chords (":2" lasts two bars)
const L = [
  ['happy', 'Happy', 112, 'C major 1 4 1 5', 'G major 1 4 6m 5', 'D major 1 3m 4 5'],
  ['sad', 'Sad', 68, 'A minor 1m b6 b3 5m', 'D minor 1m 4m b6 5', 'C major 1 3m 4 4m'],
  ['romantic', 'Romantic', 72, 'D major 1 6m 4 5', 'G major 1add9 5 6m7 4maj7', 'C major 1maj7 4maj7 3m7 6m7'],
  ['nostalgic', 'Nostalgic', 78, 'C major 4maj7 3m7 2m7 1maj7', 'G major 1 1maj7 17 4', 'C major 4maj7 4m6 1maj7 6m7'],
  ['dreamy', 'Dreamy', 70, 'C major 1maj9 4maj7 6m7 4maj7', 'D major 4maj7 1maj7 4maj7 2m7', 'C mixo 1maj7 b7maj7 4maj7 1maj7'],
  ['wonder', 'Wonder', 76, 'C lydian 1 2 3m 2', 'F lydian 1 2 6m 2', 'D major 1 b6 b3 4'],
  ['epic', 'Epic', 88, 'A minor 1m b6 b3 b7', 'D minor 1m b7 b6 b7', 'E dorian 1m b3 b7 4'],
  ['dark', 'Dark', 74, 'E harm 1m b6 4m 5', 'D phryg 1m b2 1m b7m', 'A minor 1m 5m b6 4m'],
  ['mystery', 'Mystery', 80, 'E phryg 1m b2 b3 b2', 'A dorian 1m 4 1m b7', 'A harm 1m 2m7b5 5 1m'],
  ['scifi', 'Sci-fi', 60, 'C dim 1 #4 1 b3', 'C whole 1aug 2aug 1aug b7aug', 'A hexa 1m b6m 1m 3m'],
  ['pop', 'Pop', 104, 'C major 1 5 6m 4', 'G major 6m 4 1 5', 'D major 4 5 3m 6m'],
  ['rock', 'Rock', 120, 'A mixo 1 b7 4 1', 'E blues 15 b35 45 15', 'D mixo 1:2 b7 4'],
  ['soul', 'Soul', 76, 'C major 1maj7 3m7 4maj7 57', 'A dorian 1m7 2m7 b3maj7 2m7', 'F major 2m9 57sus4 1maj7 6m7'],
  ['jazz', 'Jazz', 126, 'C major 2m7 57 1maj7 67', 'A minor 2m7b5 57b9 1m7 4m7', 'F major 1maj7 6m7 2m7 57'],
  ['blues', 'Blues', 96, 'C blues 17:4 47:2 17:2 57 47 17 57', 'A blues 17 47 17 57', 'A blues 1m7:4 4m7:2 1m7:2 b67 57 1m7:2'],
  ['bossa', 'Bossa nova', 124, 'F major 1maj7:2 27:2 2m7 57 1maj7:2', 'A minor 1m7 4m7 2m7b5 57b9', 'C major 1maj7 #1dim7 2m7 57'],
  ['latin', 'Latin', 104, 'A minor 1m b7 b6 5', 'D minor 1m 4m 57 4m', 'C major 1 4 57 4'],
  ['lofi', 'Lo-fi', 78, 'C major 2m9 513 1maj9 6m7', 'A minor 1m9 4m7 b3maj7 b6maj7', 'F major 4maj7 37 6m7 17'],
  ['house', 'House', 122, 'A minor 1m7 4m7 b6maj7 5m7', 'C minor 1m7 b6maj7 b3maj7 b7', 'F minor 1m7 4m7 b7 b3maj7'],
  ['classical', 'Classical', 84, 'D major 1 5 6m 3m 4 1 4 5', 'A minor 1m 4m b7 b3 b6 2dim 5 1m', 'C major 1 4 2m 57'],
];
export const STYLES = L.map(([id, t, bpm, ...o], i) => ({ id, t, bpm, mood: i < 10, loops: o.map((x) => { const [key, kind, ...ch] = x.split(' '); return { key, kind, ch: ch.map((c) => { const [n, b] = c.split(':'); return { n, bars: +b || 1 }; }) }; }) }));

// ---- spelling
const LET = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11], acc = (a) => a > 0 ? '#'.repeat(a) : 'b'.repeat(-a), wrap = (x) => ((x % 12) + 18) % 12 - 6;
const parse = (s) => { const l = LET.indexOf(s[0]), a = (s.match(/#/g) || []).length - (s.match(/b/g) || []).length; return { l, a, pc: (NAT[l] + a + 24) % 12 }; };
const spell = (l, pc) => { l = (l + 7) % 7; const a = wrap(pc - NAT[l]); return { l, a, pc: (pc + 12) % 12 }; };
// no double sharps, no C flat: the name a player would look for
const plain = (n) => Math.abs(n.a) < 2 && !['Cb', 'Fb', 'E#', 'B#'].includes(LET[n.l] + acc(n.a)) ? LET[n.l] + acc(n.a) : ['C', n.a > 0 ? 'C#' : 'Db', 'D', n.a > 0 ? 'D#' : 'Eb', 'E', 'F', n.a > 0 ? 'F#' : 'Gb', 'G', n.a > 0 ? 'G#' : 'Ab', 'A', n.a > 0 ? 'A#' : 'Bb', 'B'][n.pc];
export const KEYS = { 0: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], 1: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'] };
export const isMinor = (l) => !!KIND[l.kind].m || l.ch[0].n.startsWith('1m') && !l.ch[0].n.startsWith('1maj');
export const keysFor = (loop) => KEYS[isMinor(loop) ? 1 : 0];
export const pcOf = (k) => parse(k).pc;
// what each chord is made of: [semitones, letters up from the root]
const Q = { '': '0 4 7', m: '0 3 7', 5: '0 7', dim: '0 3 6', aug: '0 4 8', sus4: '0 5 7', sus2: '0 2 7', 6: '0 4 7 9', m6: '0 3 7 9', add9: '0 2 4 7', 7: '0 4 7 10', maj7: '0 4 7 11', m7: '0 3 7 10', '7sus4': '0 5 7 10', m7b5: '0 3 6 10', dim7: '0 3 6 9', '7b9': '0 1 4 7 10', 9: '0 2 4 7 10', maj9: '0 2 4 7 11', m9: '0 2 3 7 10', 13: '0 4 7 9 10' };
const step = (q, i) => i === 0 ? 0 : i <= 2 && !(q === 'dim7' && i === 3) ? 1 : i <= 4 ? 2 : i === 5 ? 3 : i <= 8 && !(i === 8 && q !== 'aug') ? 4 : i === 9 ? (q === 'dim7' ? 6 : 5) : 6;
export function chordAt(key, n) { // "b6maj7" in A -> Fmaj7, with its notes spelled
  const [, a, d, q] = /^([b#]?)([1-7])(.*)$/.exec(n), k = parse(key), r = spell(k.l + +d - 1, k.pc + NAT[d - 1] + (a === 'b' ? -1 : a === '#' ? 1 : 0)), name = plain(r), iv = Q[q].split(' ').map(Number);
  return { name: name + q, root: r.pc, q, iv, notes: iv.map((i) => spell(r.l + step(q, i), r.pc + i)) };
}
// the notes that fit over one chord: the scale, with any note the chord bends bent the same way
export function fitting(loop, key, ch, five) {
  const K = KIND[loop.kind], k = parse(key), tone = new Set(ch.notes.map((n) => n.pc)), names = {}; let set;
  if (K.free) { set = (five ? K.five : K.all).map((i) => (k.pc + i) % 12); const sharp = /#/.test(key) || (!K.m && 'GDAEB'.includes(key)); if (K.let) K.all.forEach((i, j) => { names[(k.pc + i) % 12] = plain(spell(k.l + K.let[j], k.pc + i)); }); else set.forEach((p) => { names[p] = (sharp ? ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] : ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'])[p]; }); }
  else { const full = K.all.map((i, j) => spell(k.l + j, k.pc + i)), bent = full.map((n) => ch.notes.find((x) => x.l === n.l && x.pc !== n.pc) || n), keep = five ? K.five.map((i) => K.all.indexOf(i)) : bent.map((_, j) => j); set = keep.map((j) => bent[j].pc); keep.forEach((j) => { names[bent[j].pc] = plain(bent[j]); }); }
  const base = new Set((five ? K.five : K.all).map((i) => (k.pc + i) % 12)); ch.notes.forEach((n) => { names[n.pc] = plain(n); if (!set.includes(n.pc)) set.push(n.pc); });
  return { set, tone, names, extra: set.filter((p) => !base.has(p)) }; // extra: what this chord adds to the scale
}
// ---- the left hand: close to where it was, the root always there
export function hands(chords) {
  let prev = null; return chords.map((c) => { let iv = c.iv; if (iv.length > 4) iv = iv.filter((x) => x !== 7); const pcs = iv.map((i) => (c.root + i) % 12); let best = null, cost = 1e9;
    for (let lo = 48; lo < 62; lo++) { if (!pcs.includes(lo % 12)) continue; const v = []; for (let m = lo; v.length < pcs.length; m++) if (pcs.includes(m % 12)) v.push(m); let tight = 0; v.forEach((m, i) => { if (i && m - v[i - 1] === 1) tight += 3; }); const x = (prev ? v.reduce((a, m) => a + Math.min(...prev.map((p) => Math.abs(p - m))), 0) : v[0] % 12 === c.root ? -6 : 0) + Math.abs((v[0] + v.at(-1)) / 2 - 57) * 0.5 + tight; if (x < cost) { cost = x; best = v; } } prev = best; return best; });
}
// ---- guitar shapes for the richer chords: frets counted from the root, then fingers
const x = null, G = {
  E: { maj7: [[0, x, 1, 1, 0, x], '103420'], 13: [[0, x, 0, 1, 2, x], '102340'], '7sus4': [[0, 2, 0, 2, 0, 0], '131411'], aug: [[0, x, 2, 1, 1, 0], '104231'], 6: [[0, x, -1, 1, 0, x], '201430'], dim7: [[0, x, -1, 0, -1, x], '201310'] },
  A: { maj9: [[x, 0, -1, 1, 0, x], '021430'], m9: [[x, 0, -2, 0, 0, x], '021340'], 9: [[x, 0, -1, 0, 0, 0], '021333'], add9: [[x, 0, -1, -3, 0, x], '032140'], '7b9': [[x, 0, -1, 0, -1, x], '021310'], m7b5: [[x, 0, 1, 0, 1, x], '013240'], dim7: [[x, 0, 1, -1, 1, x], '023140'], '7sus4': [[x, 0, 2, 0, 3, 0], '013141'], aug: [[x, 0, -1, -2, -2, x], '043120'], dim: [[x, 0, 1, 2, 1, x], '012430'] },
};
export function guitarShape(c, usual) {
  const has = G.E[c.q] || G.A[c.q]; if (!has || (c.q === 'maj7' && 'CDFA'.includes(c.name[0]) && c.name[1] === 'm')) return usual(c.name);
  const o = []; for (const [s, base] of [['E', 4], ['A', 9]]) { const h = G[s][c.q]; if (!h) continue; let fr = (c.root - base + 12) % 12; const low = Math.min(...h[0].filter((v) => v != null)); if (fr + low < 0 || (fr === 0 && c.q !== '7sus4')) fr += 12; o.push({ fr, h }); }
  if (c.name === 'Cadd9') return usual(c.name); const { fr, h } = o.sort((a, b) => a.fr - b.fr)[0], f = h[0].map((v) => v == null ? -1 : v + fr), on = f.filter((v) => v > 0), mx = Math.max(...on); return { name: c.name, f, g: [...h[1]].map(Number), base: mx > 4 ? Math.min(...on) - 1 : 0 };
}
