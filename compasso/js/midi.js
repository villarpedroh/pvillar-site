// Standard MIDI file -> plain score data (quantized), ready for toMusicXML.
export function readMidi(buf) {
  const d = new DataView(buf), str = (o, n) => String.fromCharCode(...new Uint8Array(buf, o, n)); if (str(0, 4) !== 'MThd') throw new Error('not-midi');
  const nt = d.getUint16(10), div = d.getUint16(12); let o = 8 + d.getUint32(4), bpm = 0, beats = 4, unit = 4, fifths = 0, name = ''; const tr = [];
  for (let k = 0; k < nt && o < buf.byteLength; k++) {
    if (str(o, 4) !== 'MTrk') break; const end = o + 8 + d.getUint32(o + 4); let p = o + 8, t = 0, run = 0; const open = {}, ns = []; const v = () => { let r = 0, b; do { b = d.getUint8(p++); r = r << 7 | b & 127; } while (b & 128); return r; };
    while (p < end) {
      t += v(); let s = d.getUint8(p); if (s & 128) p++; else s = run;
      if (s === 255) { const ty = d.getUint8(p++), n = v(); if (ty === 81 && !bpm) bpm = 6e7 / (d.getUint8(p) << 16 | d.getUint8(p + 1) << 8 | d.getUint8(p + 2)); else if (ty === 88 && !t) { beats = d.getUint8(p); unit = 1 << d.getUint8(p + 1); } else if (ty === 89 && !t) fifths = d.getInt8(p); else if (ty === 3 && !name && k < 2) name = str(p, n).trim(); p += n; }
      else if (s === 240 || s === 247) p += v();
      else { run = s; const c = s >> 4, a = d.getUint8(p++), b = c === 12 || c === 13 ? 0 : d.getUint8(p++); if ((s & 15) === 9) continue; if (c === 9 && b) (open[a] = open[a] || []).push(t); else if (c === 8 || c === 9) { const q = open[a]?.shift(); if (q !== undefined) ns.push({ m: a, s: q / div, d: (t - q) / div }); } }
    } if (ns.length) tr.push(ns); o = end;
  }
  if (!tr.length) throw new Error('empty');
  const avg = (a) => a.reduce((x, n) => x + n.m, 0) / a.length; let R, L;
  if (tr.length === 2) [R, L] = avg(tr[0]) >= avg(tr[1]) ? tr : [tr[1], tr[0]];
  else { R = []; L = []; const all = tr.flat().sort((a, b) => a.s - b.s); let sp = 60; for (const n of all) { const near = all.filter((x) => Math.abs(x.s - n.s) < 1).map((x) => x.m), hi = Math.max(...near), lo = Math.min(...near); sp = sp * 0.6 + (hi - lo > 14 ? (hi + lo) / 2 : 60) * 0.4; (n.m >= sp ? R : L).push(n); } }
  return Object.assign(fromNotes(R, L, { title: name, bpm: Math.round(bpm || 120), beats, unit, fifths }), { said: !!bpm });
}
// two hands of loose notes -> bars of chords on a sensible rhythmic grid
export function fromNotes(R, L, o) {
  const len = o.beats * 4 / o.unit, all = [...R, ...L], end = Math.max(...all.map((n) => n.s + n.d)), n = Math.ceil((end - 0.05) / len), grid = {};
  for (let b = 0; b <= end; b++) { const f = all.filter((x) => Math.floor(x.s + 0.08) === b).map((x) => x.s - b), er = (g) => f.reduce((a, x) => a + Math.abs(x * g - Math.round(x * g)) / g, 0); grid[b] = er(3) + 0.012 * f.length < er(4) ? 3 : 4; }
  const q = (s) => { const b = Math.max(0, Math.floor(s + 0.08)), g = grid[b] || 4; return b + Math.round((s - b) * g) / g; };
  const hand = (H) => {
    const by = {}; for (const x of H) { const s = q(x.s); (by[s.toFixed(4)] = by[s.toFixed(4)] || { s, p: [], d: 0 }).p.push(x.m); const e = by[s.toFixed(4)]; e.d = Math.max(e.d, Math.max(0.25, q(x.s + x.d) - s) || 0.25); } const ev = Object.values(by).sort((a, b) => a.s - b.s), bars = Array.from({ length: n }, () => []); let c = 0;
    const put = (p, d) => { while (d > 0.01) { const i = Math.min(n - 1, Math.floor(c / len + 1e-6)), room = (i + 1) * len - c, k = Math.min(d, room); if (k <= 0.001) break; bars[i].push({ p, d: k }); c += k; d -= k; } };
    ev.forEach((e, i) => { if (e.s > c + 0.01) put([], e.s - c); const nx = ev[i + 1] ? ev[i + 1].s : n * len; let d = nx - e.s; if (e.d < d * 0.55) d = Math.min(d, Math.max(0.25, Math.ceil(e.d * 2 - 0.05) / 2)); put(e.p, d); }); return bars;
  }; const r = hand(R), l = hand(L);
  return { ...o, bars: r.map((x, i) => ({ r: x, l: l[i] })) };
}
