import { el, I, toast } from './dom.js';
import { T } from './i18n.js';
import { S, save, mySongs, dropSong } from './store.js';
import { GUITAR } from './guitar-songs.js';
import { parseMusicXML } from './score.js';
import { drawShape } from './guitar.js';
import { preview, stopPreview, onPreview, previewing } from './preview.js';
import * as A from './audio.js';
let IDX = null; const LV = ['', 'Easy', 'Intermediate', 'Hard'];
export const loadIndex = async () => IDX || (IDX = await (await fetch('scores/index.json')).json());
export async function openPiano(s) { const xml = s.xml || await (await fetch(`scores/${s.id}.xml`)).text(), p = parseMusicXML(xml); if (!p.notes.length) throw new Error('empty'); return { ...p, id: s.id, t: s.t, xml, bpm: s.bpm }; }
export function home(nav) {
  const root = el('div', { cls: 'scr home' }), cols = el('div', { cls: 'cols' }), list = el('div', { cls: 'list' }), narrow = () => innerWidth <= 760; let pane = null;
  const all = () => { const mine = mySongs().filter((s) => s.inst === S.inst), base = S.inst === 'piano' ? IDX : GUITAR; return [...(mine.length ? [['Added by you', mine]] : []), ...(S.inst === 'piano' ? [[LV[2], base.filter((s) => s.lv === 2)], [LV[1], base.filter((s) => s.lv === 1)], [LV[3], base.filter((s) => s.lv === 3)]] : [1, 2, 3].map((l) => [LV[l], base.filter((s) => s.lv === l)]))]; };
  const sw = (k, l) => el('button', { cls: 'sw show', type: 'button', 'aria-pressed': S.inst === k, onclick: () => { S.inst = k; save(); nav.home(); } }, T(l));
  root.append(el('header', { cls: 'top' }, sw('piano', 'Piano'), sw('guitar', 'Guitar'), el('div', { cls: 'r' }, el('button', { cls: 'ic', type: 'button', 'aria-label': T('Add a song'), svg: I.plus, onclick: nav.add }), el('button', { cls: 'ic', type: 'button', 'aria-label': T('Settings'), svg: I.gear, onclick: nav.settings }))), cols);
  const hear = (s) => { const b = el('button', { cls: 'ic hear', type: 'button', onclick: () => preview(s, openPiano).catch(() => toast(T('The song could not be opened.'))) }); b.mark = () => { const st = previewing(s.id); if (b.st === st) return; b.st = st; b.dataset.on = st; b.innerHTML = st ? I.stop : I.play; b.setAttribute('aria-label', T(st ? 'Stop {t}' : 'Listen to {t}', { t: s.t })); }; b.mark(); return b; };
  onPreview(() => root.querySelectorAll('.hear').forEach((b) => b.mark()));
  function build(keep) {
    const G = all(), flat = G.flatMap((g) => g[1]); let cur = flat.find((s) => s.id === S.sel[S.inst]) || (S.inst === 'piano' && flat.find((s) => s.id === 'moonlight')) || flat[0]; const top = keep ? (narrow() ? cols : list).scrollTop : 0; list.replaceChildren(); pane = make(cur);
    for (const [h, ss] of G) { if (!ss.length) continue; list.append(el('h2', {}, T(h))); for (const s of ss) { const on = s === cur; if (on && narrow()) list.append(pane); else list.append(el('div', { cls: 'li' }, el('button', { cls: 'song', type: 'button', 'aria-current': on, onclick: () => { S.sel[S.inst] = s.id; save(); build(true); if (narrow()) pane.scrollIntoView({ block: 'nearest' }); } }, el('b', {}, s.t), s.by ? el('i', {}, s.by) : null), hear(s))); } }
    cols.replaceChildren(list, ...(narrow() ? [] : [pane])); (narrow() ? cols : list).scrollTop = top;
  }
  function make(s) {
    const mine = !!s.at, info = [s.by, s.capo && T('capo {n}', { n: s.capo })].filter(Boolean).join(', ');
    return el('section', { cls: 'pane' }, el('div', { cls: 'hl' }, el('h1', { cls: 'show', style: s.t.length > 20 && !narrow() ? 'font-size:calc(clamp(52px,7.4vw,110px)*var(--fs))' : null }, s.t), narrow() ? hear(s) : null), info ? el('div', { cls: 'by' }, info) : null, S.inst === 'piano' || s.tab ? null : el('div', { cls: 'shapes' }, [...new Set(s.c.split(/[\s:]+/))].slice(0, narrow() ? 6 : 8).map((c) => el('div', {}, el('b', { cls: 'show' }, S.easy && c === 'F' ? 'Fmaj7' : c), el('span', { svg: drawShape(c, narrow() ? 78 : 112) })))),
      el('div', { cls: 'go' }, el('button', { cls: 'pill', type: 'button', onclick: () => { stopPreview(); A.wake(); nav.play(s); } }, T('Practice')), mine ? el('button', { cls: 'txt', type: 'button', onclick: async () => { stopPreview(); await dropSong(s.id); toast(T('Song removed')); build(); } }, T('Remove')) : null));
  }
  let was = narrow(); const rs = () => { if (narrow() !== was) { was = narrow(); build(true); } }; addEventListener('resize', rs); build();
  return { root, stop() { removeEventListener('resize', rs); stopPreview(); onPreview(() => {}); }, refresh: () => build(true) };
}
