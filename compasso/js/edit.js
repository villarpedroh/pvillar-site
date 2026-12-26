// What a song is called and how it runs: the same form when it is added and when it is changed later.
import { el, I, toast } from './dom.js';
import { T } from './i18n.js';
import { S, save, putSong } from './store.js';
import { spread, lasts } from './text.js';
import { API, findTempo } from './link.js';
import { parseMusicXML } from './score.js';
const stepper = (label, value, show, move, sub) => { const out = el('output', {}, show(value())), draw = () => { out.textContent = show(value()); }, go = (d) => () => { move(d); draw(); }, r = el('div', { cls: 'row' }, el('span', {}, T(label), sub), el('div', { cls: 'spd ctl' }, el('button', { type: 'button', 'aria-label': `${T(label)} −`, onclick: go(-1) }, '−'), out, el('button', { type: 'button', 'aria-label': `${T(label)} +`, onclick: go(1) }, '+'))); r.draw = draw; return r; };
// o: t, by, bpm, capo, chords (list, or null), n (beats each chord lasts, or null when the page says)
// said: the page gave the tempo. look: 'auto' finds the original tempo by itself, 'tap' when asked
export function songForm(o, { title, note, look, done }) {
  let mine = false, mineN = false, job = null, last = '';
  const f = el('input', { cls: 'fld', id: 'nm', value: o.t, placeholder: T('New song'), autocomplete: 'off', 'aria-label': T('Name') }), by = el('input', { cls: 'fld', id: 'by', value: o.by || '', placeholder: T('Artist or composer'), autocomplete: 'off', 'aria-label': T('Artist or composer'), style: 'margin-top:10px' });
  const row = el('div', { cls: 'seg beats' }), pick = () => row.replaceChildren(...[2, 3, 4, 6, 8, 12].map((k) => el('button', { cls: 'u', type: 'button', 'aria-pressed': k === o.n, onclick: () => { o.n = k; mineN = true; pick(); } }, el('span', {}, String(k))))); if (o.n) pick();
  const line = el('small', { role: 'status' }), ask = el('button', { cls: 'u lk', type: 'button', onclick: () => find(true) }, el('span', {}, T('Look up the original tempo')));
  const bpm = o.bpm ? stepper('Tempo', () => o.bpm, String, (d) => { mine = true; o.bpm = Math.max(30, Math.min(220, o.bpm + d * 2)); }, line) : null; if (o.said) line.textContent = T('From the page');
  async function find(force) {
    const t = f.value.trim(), a = by.value.trim(), key = t + '|' + a; if (!t || !API || (key === last && !force)) return; last = key; if (force) mine = mineN = false; if (!o.said || force) line.textContent = T('Looking up the original');
    const me = job = findTempo(t, a, !o.said || force), r = await me; if (job !== me) return; job = null; if (!r) { if (!o.said || force) line.textContent = T('Original not found'); return; }
    if (!mine && (!o.said || force)) { o.bpm = r.bpm; bpm.draw(); } if (!o.said || force) line.textContent = o.bpm === r.bpm ? T('Original by {name}', { name: r.by }) : T('Original by {name}: {n} BPM', { name: r.by, n: r.bpm });
    if (o.n && !mineN && r.dur) { const n = lasts(o.chords.length, o.bpm, r.dur, o.n % 3 === 0); if (n) { o.n = n; pick(); } }
  }
  if (look === 'auto') { find(); for (const x of [f, by]) x.addEventListener('change', () => find()); }
  const ok = el('button', { cls: 'pill wide', type: 'button', onclick: async () => { ok.disabled = true; if (look === 'auto') find(); if (job) { ok.textContent = T('Looking up the original'); await Promise.race([job, new Promise((r) => setTimeout(r, 9000))]); await 0; await 0; } o.t = f.value.trim() || T('New song'); o.by = by.value.trim(); done(o); } }, T('Save song'));
  return [el('h1', { cls: 'show' }, T(title)), f, by, el('p', { cls: 's', style: 'padding:14px 0 20px' }, o.chords ? [...new Set(o.chords)].join('  ') : ''), bpm, look === 'tap' && API && bpm ? ask : null,
    o.n ? el('div', { cls: 'row bt' }, el('span', {}, T('Beats per chord')), row) : null,
    o.capo != null ? stepper('Capo', () => o.capo, (v) => v ? String(v) : T('None'), (d) => { o.capo = Math.max(0, Math.min(11, o.capo + d)); }) : null,
    note && o.n ? el('p', { cls: 's', style: 'padding-top:12px' }, T(note)) : null, ok].filter(Boolean);
}
// the chord list and beats a saved song was spread from; null for charts whose bars were written out
function unspread(s) {
  if (!s.c) return null; const bars = s.c.split(' '), pairs = bars.map((b) => b.split(':').length); const twos = pairs.slice(0, -1).every((k) => k === 2) && pairs.length > 1 && s.beats !== 3; if (twos) return { list: bars.flatMap((b) => b.split(':')), n: 2 }; if (pairs.some((k) => k > 1)) return null;
  const b = s.beats === 3 ? 3 : 4; if (s.n > b * 2 && s.n % b === 0) return { list: bars.filter((_, i) => i % (s.n / b) === 0), n: s.n }; const long = s.n ? s.n === b * 2 : bars.length % 2 === 0 && bars.every((x, i) => x === bars[i - i % 2]) && !!s.ly && s.ly.flat().every(([q]) => q < 0 || q % 1 || q % (b * 2) === 0); return long ? { list: bars.filter((_, i) => i % 2 === 0), n: b * 2 } : { list: bars, n: b };
}
export function edit(s, close) {
  const root = el('div', { cls: 'scr over' }), box = el('div', { cls: 'in1' }), U = unspread(s), tp = s.xml ? parseMusicXML(s.xml).tempos.map((x) => x.bpm).sort((a, b) => a - b) : null, was = Math.round(s.bpm || tp?.[tp.length >> 1] || 84); root.append(box);
  box.append(el('button', { cls: 'ic bk', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: close }), ...songForm({ t: s.t, by: s.by, bpm: was, capo: s.c || s.tab ? s.capo || 0 : null, chords: U?.list || (s.c ? s.c.split(/[\s:]+/) : null), n: U?.n }, { title: 'Edit song', look: 'tap', done: async (o) => {
    const x = { ...s, t: o.t, by: o.by }; if (o.bpm !== was) x.bpm = o.bpm; if (o.capo) x.capo = o.capo; else delete x.capo;
    if (U && o.n !== U.n) { Object.assign(x, spread(U.list, o.n)); x.n = o.n; if (s.ly) x.ly = s.ly.map((l) => l.map(([q, ...r]) => [q * o.n / U.n, ...r])); for (const id of [s.id, 'k-' + s.id]) if (S.song[id]) { delete S.song[id].t; delete S.song[id].loop; delete S.song[id].loopOn; } save(); }
    await putSong(x); toast(T('Song saved')); close();
  } }));
  return { root, stop() {} };
}
