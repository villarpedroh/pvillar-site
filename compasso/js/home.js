import { el, I, fit, toast } from './dom.js';
import { T } from './i18n.js';
import { S, save, mySongs, dropSong } from './store.js';
import { GUITAR } from './guitar-songs.js';
import { parseMusicXML } from './score.js';
import { drawShape } from './guitar.js';
import * as A from './audio.js';
let IDX = null; const LV = ['', 'Easy', 'Intermediate', 'Hard'];
export const loadIndex = async () => IDX || (IDX = await (await fetch('scores/index.json')).json());
export async function openPiano(s) { const xml = s.xml || await (await fetch(`scores/${s.id}.xml`)).text(), p = parseMusicXML(xml); if (!p.notes.length) throw new Error('empty'); return { ...p, id: s.id, t: s.t, xml, bpm: s.bpm }; }
export function home(nav) {
  const root = el('div', { cls: 'scr home' }), cols = el('div', { cls: 'cols' }), list = el('div', { cls: 'list' }), narrow = () => innerWidth <= 760; let pane = null, raf = 0, ro = null;
  const all = () => { const mine = mySongs().filter((s) => s.inst === S.inst), base = S.inst === 'piano' ? IDX : GUITAR; return [...(mine.length ? [['Added by you', mine]] : []), ...(S.inst === 'piano' ? [[LV[2], base.filter((s) => s.lv === 2)], [LV[1], base.filter((s) => s.lv === 1)], [LV[3], base.filter((s) => s.lv === 3)]] : [1, 2, 3].map((l) => [LV[l], base.filter((s) => s.lv === l)]))]; };
  const sw = (k, l) => el('button', { cls: 'sw show', type: 'button', 'aria-pressed': S.inst === k, onclick: () => { S.inst = k; save(); nav.home(); } }, T(l));
  root.append(el('header', { cls: 'top' }, sw('piano', 'Piano'), sw('guitar', 'Guitar'), el('div', { cls: 'r' }, el('button', { cls: 'ic', type: 'button', 'aria-label': T('Add a song'), svg: I.plus, onclick: nav.add }), el('button', { cls: 'ic', type: 'button', 'aria-label': T('Settings'), svg: I.gear, onclick: nav.settings }))), cols);
  function build(keep) {
    const G = all(), flat = G.flatMap((g) => g[1]); let cur = flat.find((s) => s.id === S.sel[S.inst]) || (S.inst === 'piano' && flat.find((s) => s.id === 'moonlight')) || flat[0]; const top = keep ? (narrow() ? cols : list).scrollTop : 0; list.replaceChildren(); pane = make(cur);
    for (const [h, ss] of G) { if (!ss.length) continue; list.append(el('h2', {}, T(h))); for (const s of ss) { const on = s === cur; if (on && narrow()) list.append(pane); else list.append(el('button', { cls: 'song', type: 'button', 'aria-current': on, onclick: () => { S.sel[S.inst] = s.id; save(); build(true); if (narrow()) pane.scrollIntoView({ block: 'nearest' }); } }, el('b', {}, s.t), s.by ? el('i', {}, s.by) : null)); } }
    cols.replaceChildren(list, ...(narrow() ? [] : [pane])); (narrow() ? cols : list).scrollTop = top; preview(cur);
  }
  function make(s) {
    const mine = !!s.at, info = [s.by, S.inst === 'piano' ? s.bars && `${s.bars} ${T('bars')}` : s.capo && T('capo {n}', { n: s.capo })].filter(Boolean).join(', ');
    return el('section', { cls: 'pane' }, el('h1', { cls: 'show', style: s.t.length > 20 && !narrow() ? 'font-size:calc(clamp(52px,7.4vw,110px)*var(--fs))' : null }, s.t), info ? el('div', { cls: 'by' }, info) : null, S.inst === 'piano' || s.tab ? el('canvas', { 'aria-hidden': 'true' }) : el('div', { cls: 'shapes' }, [...new Set(s.c.split(/[\s:]+/))].slice(0, narrow() ? 6 : 8).map((c) => el('div', {}, el('b', { cls: 'show' }, S.easy && c === 'F' ? 'Fmaj7' : c), el('span', { svg: drawShape(c, narrow() ? 78 : 112) })))),
      el('div', { cls: 'go' }, el('button', { cls: 'pill', type: 'button', onclick: () => { A.wake(); nav.play(s); } }, T('Practice')), mine ? el('button', { cls: 'txt', type: 'button', onclick: async () => { await dropSong(s.id); toast(T('Song removed')); build(); } }, T('Remove')) : null));
  }
  async function preview(s) {
    cancelAnimationFrame(raf); ro?.disconnect(); const cv = pane.querySelector('canvas'); if (!cv) return; let N = s.pre, end = s.end;
    if (s.tab) { const O = [40, 45, 50, 55, 59, 64]; end = Math.min(24, s.tab.len); N = s.tab.ev.filter((e) => e.s < end).flatMap((e) => e.n.map(([st, f]) => [O[st] + f, e.s, e.d, st < 3 ? 1 : 0])); }
    if (!N) { try { const p = await openPiano(s); end = (p.bars[Math.min(6, p.bars.length - 1)] || {}).s || p.bars[0].d; N = p.notes.filter((n) => n.s < end && !n.g).map((n) => [n.m, n.s, Math.min(n.d, end - n.s), n.h === 'L' ? 1 : 0]); } catch { return; } }
    const lo = Math.min(...N.map((n) => n[0])), hi = Math.max(...N.map((n) => n[0])), draw = () => { const [x, w, h] = fit(cv); if (!w || h < 20) return; x.clearRect(0, 0, w, h); const bh = Math.max(4, Math.min(11, (h - 40) / (hi - lo + 1))), P = 18; for (const [m, st, d, l] of N) { const X = st / end * (w - 24) + 4, y = P + (hi - m) / Math.max(1, hi - lo) * (h - P * 2 - bh), ww = Math.max(3, d / end * (w - 24) - 3); x.shadowBlur = 16; x.shadowColor = l ? 'rgba(104,146,255,.75)' : 'rgba(255,186,96,.8)'; x.fillStyle = l ? '#8fb0ff' : '#ffe2b3'; x.beginPath(); x.roundRect(X, y, ww, bh, 2); x.fill(); } x.shadowBlur = 0; };
    ro = new ResizeObserver(draw); ro.observe(cv); draw();
  }
  let was = narrow(); const rs = () => { if (narrow() !== was) { was = narrow(); build(true); } }; addEventListener('resize', rs); build();
  return { root, stop() { removeEventListener('resize', rs); ro?.disconnect(); }, refresh: () => build(true) };
}
