// Chord shapes. f: fret per string, low E first (-1 = not played). g: finger.
const D = {
  C: ['x32010', '032010'], C7: ['x32310', '032410'], Cmaj7: ['x32000', '032000'], Cadd9: ['x32030', '021030'],
  D: ['xx0232', '000132'], Dm: ['xx0231', '000231'], D7: ['xx0212', '000213'], Dm7: ['xx0211', '000211'], Dsus4: ['xx0233', '000134'], Dsus2: ['xx0230', '000120'],
  E: ['022100', '023100'], Em: ['022000', '023000'], E7: ['020100', '020100'], Em7: ['020000', '020000'], Esus4: ['022200', '023400'],
  F: ['xx3211', '003211'], Fmaj7: ['xx3210', '003210'],
  G: ['320003', '210003'], G7: ['320001', '320001'], Gsus4: ['330013', '230014'],
  A: ['x02220', '001230'], Am: ['x02210', '002310'], A7: ['x02020', '002030'], Am7: ['x02010', '002010'], Asus4: ['x02230', '001240'], Asus2: ['x02200', '001200'], Amaj7: ['x02120', '002130'],
  B7: ['x21202', '021304'], Bm: ['x24432', '013421'],
};
const Q = { // movable shapes from the E string and from the A string
  '': ['022100|134211', 'x02220|012341'], m: ['022000|134111', 'x02210|013421'], 7: ['020100|131211', 'x02020|013141'], m7: ['020000|131111', 'x02010|013121'],
  maj7: ['x|', 'x02120|013241'], sus4: ['022200|123411', 'x02230|012341'], sus2: ['x|', 'x02200|013411'], dim: ['x|', 'x0121x|012430'], 6: ['x|', 'x02222|013333'], m6: ['x|', 'x02212|013214'], add9: ['x|', 'x02420|012431'], 9: ['x|', 'x02423|012131'], 5: ['022xxx|134000', 'x022xx|013400'],
};
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const RX = /^([A-G][#b♯♭]?)((?:maj7|maj9|M7|7M|7\+|m7M|m7b5|m7|min7|m6|m9|m11|min|mi|m|dim7?|°7?|º7?|ø7?|aug|\+|sus2|sus4|sus|add9|add2|69|6\/9|7sus4|7\/4|4\/7|7\/9|[245679]|11|13)(?![\d]))?(?:(?:\/[#b]?|[#b])\d+[+-]?)*\+?(?:\(.*\))?(?:\/([A-G][#b♯♭]?))?$/;
export const OPEN = [40, 45, 50, 55, 59, 64];
export function readChord(t) {
  const m = RX.exec(t.trim()); if (!m) return null;
  const q = { M7: 'maj7', '7M': 'maj7', '7+': 'maj7', maj9: 'maj7', m7M: 'm', m9: 'm7', m11: 'm7', 'º': 'dim', '°7': 'dim', 'º7': 'dim', 'ø': 'dim', 'ø7': 'dim', '6/9': '6', '7/4': 'sus4', '4/7': 'sus4', '7/9': '9', 4: 'sus4', 2: 'sus2', min7: 'm7', min: 'm', mi: 'm', dim7: 'dim', '°': 'dim', m7b5: 'dim', aug: '', '+': '', sus: 'sus4', add2: 'add9', 69: '6', '7sus4': 'sus4', 11: '7', 13: '7' }[m[2]] ?? m[2] ?? '';
  return { root: m[1].replace('♯', '#').replace('♭', 'b'), q, name: t.trim() };
}
const dig = (s) => [...s].map((c) => c === 'x' ? -1 : +c);
const cache = {};
export function shape(name, easy) {
  if (easy && name === 'F') name = 'Fmaj7'; if (easy && name === 'Bm') return { name: 'Bm', f: [-1, -1, 4, 4, 3, 2], g: [0, 0, 3, 4, 2, 1], base: 0 };
  if (cache[name]) return cache[name];
  const c = readChord(name); if (!c) return null; const k = c.root + c.q;
  if (D[k]) return (cache[name] = { name, f: dig(D[k][0]), g: dig(D[k][1]), base: 0 });
  const pc = PC[c.root], fE = (pc - 4 + 12) % 12, fA = (pc - 9 + 12) % 12, sh = Q[c.q] || Q[''], useE = !sh[0].startsWith('x|') && (fE || 12) <= (fA || 12), fr = (useE ? fE : fA) || 12, [f, g] = sh[useE ? 0 : 1].split('|');
  return (cache[name] = { name, f: dig(f).map((x) => x < 0 ? -1 : x + fr), g: dig(g), base: fr > 2 ? fr - 1 : 0 });
}
export const pitches = (s) => s.f.map((f, i) => f < 0 ? null : OPEN[i] + f);
// fingerstyle: bass string, then the four treble strings used by thumb, index, middle, ring
export const bassOf = (s) => s.f.findIndex((f) => f >= 0);
