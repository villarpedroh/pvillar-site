// Reads MusicXML into the plain note list the falling notes use, and writes
// MusicXML from simple data so every import ends up as real sheet music.
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const kids = (e, n) => [...e.children].filter((c) => c.tagName === n);
const kid = (e, n) => { for (const c of e.children) if (c.tagName === n) return c; return null; };
const txt = (e, n) => { const k = kid(e, n); return k ? k.textContent.trim() : ''; };
const num = (e, n, d = 0) => { const t = txt(e, n); return t === '' ? d : +t; };

export function parseMusicXML(xml, Parser = globalThis.DOMParser) {
  const doc = new Parser().parseFromString(xml.replace(/<!DOCTYPE[^>]*>/, ''), 'text/xml');
  const root = doc.documentElement;
  if (!root || root.tagName !== 'score-partwise') throw new Error('not-musicxml');
  const parts = kids(root, 'part'); if (!parts.length) throw new Error('no-part');
  const notes = [], bars = [], tempos = [], sung = [];
  let fifths = 0;
  parts.slice(0, 2).forEach((part, pi) => {
    let div = 1, t = 0, beats = 4, type = 4, transpose = 0; const open = {};
    kids(part, 'measure').forEach((ms, mi) => {
      if (pi && bars[mi]) t = bars[mi].s;
      const start = t; let cur = t, end = t, prev = t, graces = [];
      for (const e of ms.children) {
        if (e.tagName === 'attributes') {
          div = num(e, 'divisions', div); const tm = kid(e, 'time'); if (tm) { beats = num(tm, 'beats', 4); type = num(tm, 'beat-type', 4); }
          const k = kid(e, 'key'); if (k && !mi && !pi) fifths = num(k, 'fifths');
          const tr = kid(e, 'transpose'); if (tr) transpose = num(tr, 'chromatic') + 12 * num(tr, 'octave-change');
        } else if (e.tagName === 'backup') cur -= num(e, 'duration') / div;
        else if (e.tagName === 'forward') { cur += num(e, 'duration') / div; end = Math.max(end, cur); }
        else if (e.tagName === 'direction' || e.tagName === 'sound') {
          const s = e.tagName === 'sound' ? e : kid(e, 'sound'); if (!pi && s && s.getAttribute('tempo')) tempos.push({ s: cur, bpm: +s.getAttribute('tempo') });
        } else if (e.tagName === 'note') {
          const grace = !!kid(e, 'grace'), chord = !!kid(e, 'chord'), rest = !!kid(e, 'rest');
          const d = grace ? 0 : num(e, 'duration') / div, s = chord ? prev : cur;
          if (!chord && !grace) { prev = cur; cur += d; end = Math.max(end, cur); }
          if (rest || kid(e, 'cue') || kid(e, 'unpitched')) { if (!chord) graces = []; continue; }
          const p = kid(e, 'pitch'); if (!p) continue;
          const al = Math.round(num(p, 'alter')), m = 12 * (num(p, 'octave') + 1) + STEP[txt(p, 'step')] + al + transpose;
          const h = parts.length > 1 ? (pi ? 'L' : 'R') : num(e, 'staff', 1) === 2 ? 'L' : 'R';
          const nt = kids(e, 'notations'), fg = nt.map((x) => kid(x, 'technical')).filter(Boolean).map((x) => txt(x, 'fingering')).find(Boolean);
          const ties = kids(e, 'tie').map((x) => x.getAttribute('type')), key = h + m;
          const o = { m, s, d, h, v: txt(e, 'voice'), n: txt(p, 'step') + ({ 1: '♯', '-1': '♭', 2: '𝄪', '-2': '𝄫' }[al] || '') };
          if (fg && /^[1-5]$/.test(fg)) { o.f = +fg; o.e = 1; }
          if (grace) { o.g = 1; o.d = 0.12; graces.push(o); continue; }
          if (graces.length && !chord) { graces.forEach((g, i) => { g.s = Math.max(0, s - 0.12 * (graces.length - i)); notes.push(g); }); graces = []; }
          if (ties.includes('stop') && open[key] && Math.abs(open[key].s + open[key].d - s) < 0.02) { open[key].d = s + d - open[key].s; if (!ties.includes('start')) delete open[key]; continue; }
          const ly = kids(e, 'lyric').find((x) => (x.getAttribute('number') || '1') === '1') || kid(e, 'lyric'), wd = ly && kids(ly, 'text').map((x) => x.textContent).join(' ').trim(); if (wd) sung.push([s, wd + (/^(begin|middle)$/.test(txt(ly, 'syllabic')) ? '' : ' ')]);
          notes.push(o); if (ties.includes('start')) open[key] = o;
        }
      }
      if (!pi) { bars.push({ s: start, d: end - start || beats * 4 / type, b: beats, u: type }); t = start + bars[bars.length - 1].d; } else t = end;
    });
  });
  // one key can only sound once at a time: merge doubled notes, trim overlaps
  notes.sort((a, b) => a.s - b.s || a.m - b.m);
  const last = {}, out = [];
  for (const n of notes) {
    if (!n.g && n.d < 0.02) continue;
    const l = last[n.m];
    if (l && Math.abs(l.s - n.s) < 0.01) { if (n.d > l.d) l.d = n.d; if (n.f && !l.f) l.f = n.f; continue; }
    if (l && l.s + l.d > n.s) l.d = Math.max(0.05, n.s - l.s);
    last[n.m] = n; out.push(n);
  }
  const w = kid(root, 'work'), id = kid(root, 'identification');
  return {
    title: (w && txt(w, 'work-title')) || txt(root, 'movement-title'), by: id ? (kids(id, 'creator')[0]?.textContent || '').trim() : '',
    fifths, bars, tempos: tempos.length ? tempos : [{ s: 0, bpm: 90 }], notes: finger(hands(out, bars)), ...(sung.length > 3 ? { ly: phrases(sung) } : {}),
  };
}

// syllables -> lines: a new one at a long gap, a capital letter or once it is full
function phrases(w) {
  const out = [[]]; let n = 0; w.sort((a, b) => a[0] - b[0]).filter((x, i) => !i || x[0] > w[i - 1][0] + 1e-3).forEach((x, i, a) => { const p = a[i - 1], whole = p && / $/.test(p[1]); if (p && whole && (n > 38 || (n > 14 && (/^[\p{Lu}¡¿"“]/u.test(x[1]) && !/^I\b/.test(x[1]))) || (x[0] - p[0] > 4 && n > 10))) { out.push([]); n = 0; } out.at(-1).push([x[0], x[1], '']); n += x[1].length; });
  return out;
}

// Editions often print right-hand figures on the lower staff. If the left hand is
// already holding a bass octave and a second voice moves out of its reach, that
// voice belongs to the right hand.
export function hands(notes, bars) {
  let i = 0; const by = bars.map(() => ({})); for (const n of notes) { while (i < bars.length - 1 && n.s >= bars[i + 1].s - 1e-3) i++; if (n.h === 'L' && !n.g) (by[i][n.v] = by[i][n.v] || []).push(n); }
  const was = {};
  by.forEach((V) => {
    const vs = Object.keys(V); for (const v of vs) {
      const A = V[v]; let far = 0, free = 0;
      for (const n of A) { const held = notes.filter((x) => x.h === 'L' && x.v !== n.v && x.s <= n.s + 1e-3 && x.s + x.d > n.s + 0.05 && x.m < n.m), lo = Math.min(...held.map((x) => x.m)), top = Math.max(0, ...notes.filter((x) => x.h === 'R' && x.s <= n.s + 1e-3 && x.s + x.d > n.s + 0.05).map((x) => x.m)); if (held.length >= (was[v] ? 1 : 2) && n.m - lo > 13) far++; if (!top || top - n.m <= 19) free++; }
      const mv = vs.length > 1 && far > A.length * 0.5 && free > A.length * 0.7; was[v] = mv; if (mv) A.forEach((n) => { n.st = 1; });
    }
  });
  notes.forEach((n) => { if (n.st) n.h = 'R'; }); return notes;
}

// ---- suggested fingering -------------------------------------------------
// Shortest path over hand shapes. Costs: comfortable span between fingers,
// thumb on black keys, weak fingers, moves between consecutive shapes.
const isB = (m) => [1, 3, 6, 8, 10].includes(m % 12);
const SPAN = { 12: [1, 5, 8], 13: [2, 7, 10], 14: [4, 9, 12], 15: [6, 12, 14], 23: [1, 2, 4], 24: [3, 4, 7], 25: [5, 7, 10], 34: [1, 2, 3], 35: [2, 4, 7], 45: [1, 2, 4] };
const pair = (a, b, gap) => { if (a === b) return gap ? 30 : 0; const lo = Math.min(a, b), hi = Math.max(a, b), g = a < b ? gap : -gap, [mn, ok, mx] = SPAN[lo * 10 + hi]; return g < mn ? (mn - g) * 4 + 2 : g > mx ? (g - mx) * 7 + 6 : g > ok ? (g - ok) * 1.4 : 0; };
const COMB = { 1: [[1], [2], [3], [4], [5]] };
for (let k = 2; k <= 5; k++) { COMB[k] = []; const go = (a, f) => { if (a.length === k) return COMB[k].push(a); for (let i = f; i <= 5; i++) go([...a, i], i + 1); }; go([], 1); }
export function finger(notes) {
  for (const h of ['R', 'L']) {
    const ns = notes.filter((n) => n.h === h && !n.g), ev = [];
    for (const n of ns) { const l = ev[ev.length - 1]; if (l && Math.abs(l[0].s - n.s) < 0.02) l.push(n); else ev.push([n]); }
    let prev = null; const back = [];
    for (const e of ev) {
      e.sort((a, b) => h === 'R' ? a.m - b.m : b.m - a.m); // thumb side first
      const c = e.slice(0, 5), opts = COMB[c.length].map((f) => {
        let q = 0; f.forEach((x, i) => { if (c[i].e && c[i].f !== x) q += 60; if (x === 1 && isB(c[i].m)) q += 2.5; if (x === 5 && isB(c[i].m)) q += 0.8; if (x === 4) q += 0.5; if (x === 5 && c.length === 1) q += 0.5; if (i) q += pair(f[i - 1], x, Math.abs(c[i].m - c[i - 1].m)); });
        return { f, q, c };
      });
      const row = opts.map((o) => {
        if (!prev) return { ...o, t: o.q, p: -1 };
        const rest = e[0].s - (prev[0].c[0].s + prev[0].c[0].d) > 0.45; let best = 1e9, bi = 0;
        prev.forEach((p, i) => {
          let q = p.t; if (q >= best) return;
          const a = p.c.length === 1 ? [0] : [0, p.c.length - 1], b = o.c.length === 1 ? [0] : [0, o.c.length - 1]; let mv = 0;
          for (const x of a) for (const y of b) {
            const fa = p.f[x], fb = o.f[y], g = (o.c[y].m - p.c[x].m) * (h === 'R' ? 1 : -1);
            if (fa === fb) mv += g ? Math.min(9, 3 + Math.abs(g) * 0.5) : 0;
            else if ((fb - fa) * g > 0) mv += Math.min(11, pair(fa, fb, fa < fb ? g : g));
            else if (g === 0) mv += 3;
            else if (fb === 1 && g > 0 && fa < 5) mv += 2.4 + (fa === 4 ? 0.9 : 0) + (g > 2 ? (g - 2) * 0.9 : 0) + (isB(o.c[y].m) ? 4 : 0);
            else if (fa === 1 && g < 0 && fb < 5) mv += 2.4 + (fb === 4 ? 0.9 : 0) + (g < -2 ? (-2 - g) * 0.9 : 0) + (isB(p.c[x].m) ? 4 : 0);
            else mv += 11;
          }
          q += mv / (a.length * b.length) * 2 * (rest ? 0.3 : 1); if (q < best) { best = q; bi = i; }
        });
        return { ...o, t: best + o.q, p: bi };
      });
      back.push(row); prev = row;
    }
    if (!prev) continue;
    let i = prev.reduce((b, r, k) => r.t < prev[b].t ? k : b, 0);
    for (let k = back.length - 1; k >= 0; k--) { const r = back[k][i]; r.c.forEach((n, j) => { if (!n.f) n.f = r.f[j]; }); i = r.p; }
  }
  return notes;
}

// ---- writing MusicXML ----------------------------------------------------
// data: { title, by, bpm, fifths, beats, unit, bars: [{ r: [ev], l: [ev] }] }
// ev: { p: [midi], d: quarters }   (p empty = rest)
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const DUR = [[4, 'whole', 0], [3, 'half', 1], [2, 'half', 0], [1.5, 'quarter', 1], [1, 'quarter', 0], [0.75, 'eighth', 1], [2 / 3, 'quarter', 0, 1], [0.5, 'eighth', 0], [0.375, '16th', 1], [1 / 3, 'eighth', 0, 1], [0.25, '16th', 0], [1 / 6, '16th', 0, 1], [0.125, '32nd', 0]];
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function split(d) { const o = []; let g = 0; while (d > 0.06 && g++ < 12) { const x = DUR.find((q) => q[0] <= d + 0.011) || DUR[DUR.length - 1]; o.push(x); d -= x[0]; } return o; }
export function toMusicXML(D) {
  const names = D.fifths < 0 ? FLAT : SHARP, Q = 48, len = D.beats * 4 / D.unit;
  const note = (p, q, staff, ch, a, b) => {
    const s = p == null ? '' : names[p % 12];
    return `<note>${ch ? '<chord/>' : ''}${p == null ? '<rest/>' : `<pitch><step>${s[0]}</step>${s[1] ? `<alter>${s[1] === '#' ? 1 : -1}</alter>` : ''}<octave>${Math.floor(p / 12) - 1}</octave></pitch>`}<duration>${Math.round(q[0] * Q)}</duration>${a ? '<tie type="stop"/>' : ''}${b ? '<tie type="start"/>' : ''}<voice>${staff === 1 ? 1 : 5}</voice><type>${q[1]}</type>${q[2] ? '<dot/>' : ''}${q[3] ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>' : ''}<staff>${staff}</staff>${a || b ? `<notations>${a ? '<tied type="stop"/>' : ''}${b ? '<tied type="start"/>' : ''}</notations>` : ''}</note>`;
  };
  const hand = (evs, staff) => {
    let s = '', left = len;
    for (const e of evs || []) {
      let d = Math.min(e.d, left); if (d < 0.06) continue; left -= d; const qs = split(d), ps = [...new Set(e.p || [])].sort((a, b) => a - b);
      qs.forEach((q, i) => { if (!ps.length) s += note(null, q, staff); else ps.forEach((p, j) => { s += note(p, q, staff, j > 0, i > 0, i < qs.length - 1); }); });
    }
    if (left > 0.06) split(left).forEach((q) => { s += note(null, q, staff); });
    return s;
  };
  return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><work><work-title>${esc(D.title)}</work-title></work><identification><creator type="composer">${esc(D.by)}</creator></identification><part-list><score-part id="P1"><part-name></part-name></score-part></part-list><part id="P1">${D.bars.map((b, i) => `<measure number="${i + 1}">${i ? '' : `<attributes><divisions>${Q}</divisions><key><fifths>${D.fifths || 0}</fifths></key><time><beats>${D.beats}</beats><beat-type>${D.unit}</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes><direction><direction-type><words></words></direction-type><sound tempo="${D.bpm || 90}"/></direction>`}${hand(b.r, 1)}<backup><duration>${Math.round(len * Q)}</duration></backup>${hand(b.l, 2)}</measure>`).join('')}</part></score-partwise>`;
}
