import { el, I, toast } from './dom.js';
import { T } from './i18n.js';
import { S, save, mySongs, dropSong, songPrefs } from './store.js';
import { asKeys, keysSong, keyShapes } from './keys.js';
import { GUITAR } from './guitar-songs.js';
import { parseMusicXML } from './score.js';
import { drawShape } from './guitar.js';
import { wordsOf } from './lyrics.js';
import { preview, stopPreview, onPreview, previewing } from './preview.js';
import * as A from './audio.js';
let IDX = null; const LV = ['', 'Easy', 'Intermediate', 'Hard'];
export const loadIndex = async () => IDX || (IDX = await (await fetch('scores/index.json')).json());
export async function openPiano(s) { if (s.c || s.tab) return { ...keysSong(s, songPrefs(s.id).mode), id: s.id, t: s.t, bpm: s.bpm }; const xml = s.xml || await (await fetch(`scores/${s.id}.xml`)).text(), p = parseMusicXML(xml); if (!p.notes.length) throw new Error('empty'); return { ...p, id: s.id, t: s.t, xml, bpm: s.bpm }; }
// S.inst is what plays: 'piano' for the pieces, 'guitar' or 'keys' for the chord songs, which are one and the same list
const yours = (k) => k === 'piano' ? mySongs().filter((s) => s.inst === 'piano') : mySongs().filter((s) => s.inst === 'guitar').map(k === 'keys' ? asKeys : (s) => s), base = (k) => k === 'piano' ? IDX : k === 'keys' ? GUITAR.map(asKeys) : GUITAR, raw = (s) => s.src?.id || s.id, slot = (k) => k === 'piano' ? 'piano' : 'guitar', chordInst = () => S.kb === 'keys' ? 'keys' : 'guitar';
// "gnossiene", "c# minor", "fur elise": accents, case and signs do not matter
const flat = (s) => (s || '').replace(/♯/g, '#').replace(/♭/g, 'b').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
function find(q) {
  const w = flat(q).split(' ').filter(Boolean), out = { piano: [], chords: [] }; if (!w.length) return out;
  for (const k of ['piano', 'chords']) { const i = k === 'piano' ? k : chordInst(), L = [...yours(i), ...base(i)]; out[k] = L.map((s) => { const n = flat(s.t + ' ' + (s.by || '')), hit = w.every((x) => n.includes(x)); if (hit) return [flat(s.t).startsWith(w.join(' ')) ? 0 : 1, s]; if (w.every((x) => n.includes(x) || (x.length > 4 && n.split(' ').some((y) => near(x, y.slice(0, Math.max(x.length, y.length > x.length + 1 ? x.length : y.length))))))) return [2, s]; const l = s.c && w.join(' ').length > 2 ? flat(wordsOf(s)) : ''; return l && (' ' + l).includes(' ' + w.join(' ')) ? [3, s] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map((x) => x[1]); } return out;
}
export function home(nav) {
  const root = el('div', { cls: 'scr home' }), cols = el('div', { cls: 'cols' }), list = el('div', { cls: 'list' }), narrow = () => innerWidth <= 760; let pane = null;
  const all = () => { const mine = yours(S.inst), B = base(S.inst); return [...(mine.length ? [['Added by you', mine]] : []), ...(S.inst === 'piano' ? [2, 1, 3].map((l) => [LV[l], B.filter((s) => s.lv === l)]) : [1, 2, 3].map((l) => [LV[l], B.filter((s) => s.lv === l)]))]; };
  const sw = (k, l) => el('button', { cls: 'sw show', type: 'button', 'aria-pressed': (S.inst === 'piano') === (k === 'piano'), onclick: () => { S.inst = k === 'piano' ? k : chordInst(); save(); nav.home(); } }, T(l));
  const on = (k, l) => el('button', { cls: 'u', type: 'button', 'aria-pressed': S.inst === k, onclick: () => { if (S.inst === k) return; stopPreview(); S.inst = S.kb = k; save(); [...tog.children].forEach((b, i) => b.setAttribute('aria-pressed', (i ? 'keys' : 'guitar') === k)); build(true); } }, el('span', {}, T(l))), tog = el('div', { cls: 'seg tog2', role: 'group' }, on('guitar', 'Guitar'), on('keys', 'Keyboard'));
  const head = el('header', { cls: 'top' }, sw('piano', 'Piano'), sw('chords', 'Chords'), el('div', { cls: 'r' }, el('button', { cls: 'ic', type: 'button', 'aria-label': T('Search'), svg: I.find, onclick: search }), el('button', { cls: 'ic', type: 'button', 'aria-label': T('Add a song'), svg: I.plus, onclick: nav.add }), el('button', { cls: 'ic', type: 'button', 'aria-label': T('Settings'), svg: I.gear, onclick: nav.settings }))); root.append(head, ...(S.inst === 'piano' ? [] : [tog]), cols);
  let q = ''; const pick = (k, s) => { S.inst = k === 'piano' ? k : chordInst(); S.sel[slot(k)] = raw(s); save(); nav.home(); };
  function search() {
    const f = el('input', { type: 'search', placeholder: T('Search'), 'aria-label': T('Search'), autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search', oninput: () => { q = f.value; results(); }, onkeydown: (e) => { if (e.key === 'Enter') f.blur(); if (e.key === 'Escape') shut(); } }), bar = el('header', { cls: 'top find' }, el('span', { svg: I.find }), f, el('button', { cls: 'ic', type: 'button', 'aria-label': T('Close search'), svg: I.close, onclick: shut }));
    function shut() { q = ''; bar.replaceWith(head); root.classList.remove('seek'); build(); } head.replaceWith(bar); root.classList.add('seek'); f.focus(); results();
  }
  function results() {
    const R = find(q), n = R.piano.length + R.chords.length, t = q.trim(); list.replaceChildren(); cols.replaceChildren(list); (narrow() ? cols : list).scrollTop = 0; if (!t) return;
    for (const [k, h] of [['piano', 'Piano'], ['chords', 'Chords']]) if (R[k].length) { list.append(el('h2', {}, T(h))); for (const s of R[k]) list.append(el('div', { cls: 'li' }, el('button', { cls: 'song', type: 'button', onclick: () => pick(k, s) }, el('b', {}, s.t), s.by ? el('i', {}, s.by) : null), hear(s))); }
    if (!n) list.append(el('p', { cls: 'none' }, T('No song here matches “{q}”.', { q: t }))); const e = encodeURIComponent(t), web = (l, u) => el('a', { cls: 'song', href: u, target: '_blank', rel: 'noopener' }, el('b', {}, l));
    if (t.length > 1) list.append(el('h2', {}, T('Find it online, then add its link')), web('Ultimate Guitar', `https://www.ultimate-guitar.com/search.php?search_type=title&value=${e}`), web('Cifra Club', `https://www.cifraclub.com.br/?q=${e}`));
  }
  const hear = (s) => { const b = el('button', { cls: 'ic hear', type: 'button', onclick: () => preview(s, openPiano).catch(() => toast(T('The song could not be opened.'))) }); b.mark = () => { const st = previewing(s.id); if (b.st === st) return; b.st = st; b.dataset.on = st; b.innerHTML = st ? I.stop : I.play; b.setAttribute('aria-label', T(st ? 'Stop {t}' : 'Listen to {t}', { t: s.t })); }; b.mark(); return b; };
  onPreview(() => root.querySelectorAll('.hear').forEach((b) => b.mark()));
  function build(keep) {
    if (root.classList.contains('seek')) return results();
    const G = all(), every = G.flatMap((g) => g[1]); let cur = every.find((s) => raw(s) === S.sel[slot(S.inst)]) || (S.inst === 'piano' && every.find((s) => s.id === 'moonlight')) || every[0]; const top = keep ? (narrow() ? cols : list).scrollTop : 0; list.replaceChildren(); pane = make(cur);
    for (const [h, ss] of G) { if (!ss.length) continue; list.append(el('h2', {}, T(h))); for (const s of ss) { const on = s === cur; if (on && narrow()) list.append(pane); else list.append(el('div', { cls: 'li' }, el('button', { cls: 'song', type: 'button', 'aria-current': on, onclick: () => { S.sel[slot(S.inst)] = raw(s); save(); build(true); if (narrow()) pane.scrollIntoView({ block: 'nearest' }); } }, el('b', {}, s.t), s.by ? el('i', {}, s.by) : null), hear(s))); } }
    cols.replaceChildren(list, ...(narrow() ? [] : [pane])); (narrow() ? cols : list).scrollTop = top; if (!keep) requestAnimationFrame(() => { const c = narrow() ? pane : list.querySelector('[aria-current=true]'), b = c?.getBoundingClientRect(), v = cols.getBoundingClientRect(); if (b && b.bottom > v.bottom - 10) c.scrollIntoView({ block: 'center' }); });
  }
  function make(s) {
    const mine = !!s.at, info = [s.by, s.capo && !s.src && T('capo {n}', { n: s.capo })].filter(Boolean).join(', ');
    return el('section', { cls: 'pane' }, el('div', { cls: 'hl' }, el('h1', { cls: 'show', style: s.t.length > 20 && !narrow() ? 'font-size:calc(clamp(52px,7.4vw,110px)*var(--fs))' : null }, s.t), narrow() ? hear(s) : null), info ? el('div', { cls: 'by' }, info) : null, s.src && s.c ? el('div', { cls: 'shapes kb' }, keyShapes(s, narrow() ? 6 : 8, narrow() ? 150 : 190).map((c) => el('div', {}, el('b', { cls: 'show' }, c.name), el('span', { svg: c.svg })))) : S.inst === 'piano' || s.tab ? null : el('div', { cls: 'shapes' }, [...new Set(s.c.split(/[\s:]+/))].slice(0, narrow() ? 6 : 8).map((c) => el('div', {}, el('b', { cls: 'show' }, S.easy && c === 'F' ? 'Fmaj7' : c), el('span', { svg: drawShape(c, narrow() ? 78 : 112) })))),
      el('div', { cls: 'go' }, el('button', { cls: 'pill', type: 'button', onclick: () => { stopPreview(); A.wake(); nav.play(s); } }, T('Practice')), mine ? el('button', { cls: 'txt', type: 'button', onclick: () => { stopPreview(); nav.edit(s.src || s); } }, T('Edit')) : null, mine ? el('button', { cls: 'txt', type: 'button', onclick: async () => { stopPreview(); await dropSong(raw(s)); toast(T('Song removed')); build(); } }, T('Remove')) : null));
  }
  let was = narrow(); const rs = () => { if (narrow() !== was) { was = narrow(); build(true); } }; addEventListener('resize', rs); build();
  return { root, stop() { removeEventListener('resize', rs); stopPreview(); }, refresh: () => build(true) };
}
