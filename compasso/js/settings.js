import { el, I, toast } from './dom.js';
import { T, setLang } from './i18n.js';
import { S, save, putFont, getFont } from './store.js';
import { API } from './link.js';
export async function applyType() {
  if (S.type === 'own') { try { const f = await getFont(); if (!f) throw 0; const ff = new FontFace('Own', await f.b.arrayBuffer()); await ff.load(); document.fonts.forEach((x) => { if (x.family === 'Own') document.fonts.delete(x); }); document.fonts.add(ff); } catch { S.type = 'bold'; save(); } }
  document.documentElement.dataset.type = S.type;
}
export function settings(close, redo) {
  const root = el('div', { cls: 'scr over' }), box = el('div', { cls: 'in1' }); root.append(box);
  const tog = (k, l) => el('label', { cls: 'row' }, el('span', {}, T(l)), el('button', { cls: 'tog', type: 'button', role: 'switch', 'aria-checked': !!S[k], 'aria-label': T(l), onclick: (e) => { S[k] = !S[k]; save(); e.currentTarget.setAttribute('aria-checked', S[k]); } }));
  const face = (k, l, fam, size) => el('button', { type: 'button', 'aria-pressed': S.type === k, onclick: async () => { S.type = k; save(); await applyType(); redo(); } }, el('em', { style: `font-family:${fam};font-size:${size}px` }, 'Moonlight'), el('small', {}, T(l)));
  const own = el('label', { 'aria-pressed': S.type === 'own' }, el('em', { style: `font-family:Own,Grotesk;font-size:${S.type === 'own' ? 24 : 18}px` }, S.type === 'own' ? 'Moonlight' : T('Add a font file')), el('small', {}, T('Your font')), el('input', { type: 'file', accept: '.woff2,.woff,.ttf,.otf,font/*', 'aria-label': T('Add a font file'), onchange: async (e) => { const f = e.target.files[0]; if (!f) return; try { const b = new Blob([await f.arrayBuffer()]); await new FontFace('Try', await b.arrayBuffer()).load(); await putFont(b, f.name); S.type = 'own'; save(); await applyType(); redo(); } catch { toast(T('That font could not be loaded.')); } } }));
  box.append(el('button', { cls: 'ic bk', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: close }), el('h1', { cls: 'show' }, T('Settings')),
    el('div', { cls: 'row' }, el('span', {}, T('Language')), el('div', { cls: 'seg' }, [['en', 'English'], ['pt', 'Português']].map(([k, l]) => el('button', { cls: 'u', type: 'button', 'aria-pressed': S.lang === k, onclick: () => { S.lang = k; setLang(k); save(); redo(); } }, el('span', {}, l))))),
    tog('fingers', 'Finger numbers'), tog('names', 'Note names'), tog('mine', 'Play my part too'), tog('click', 'Metronome'), tog('easy', 'Easier chord shapes'),
    API && !globalThis.claude?.use ? el('label', { cls: 'row' }, el('span', {}, T('Access code for photos and PDFs')), el('input', { cls: 'code', id: 'code', value: S.code || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', oninput: (e) => { S.code = e.target.value.trim(); save(); } })) : null,
    el('h2', {}, T('Free sheet music')), el('a', { cls: 'row out', href: 'https://www.mutopiaproject.org/cgibin/make-table.cgi?Instrument=Piano', target: '_blank', rel: 'noopener' }, el('span', {}, 'Mutopia'), el('span', { svg: I.out })), el('p', { cls: 's' }, T('Copy the link of a piece’s .mid file, then tap + and Paste.')),
    el('h2', {}, T('Lettering')), el('div', { cls: 'fonts' }, face('bold', 'Bold', 'Boldonse', 18), face('deco', 'Deco', 'Deco', 29), face('wide', 'Wide', 'Wide', 19), own),
    el('h2', {}, T('Credits')), el('p', { cls: 's' }, T('Finger numbers are suggestions unless the score has its own.')), el('p', { cls: 's', style: 'padding-top:8px' }, 'Scores: MuseTrainer public domain library. Piano: Salamander Grand by Alexander Holm, CC BY 3.0. Guitar: tonejs-instruments, CC BY 3.0. Engraving: Verovio, LGPL 3.0.'));
  return { root, stop() {} };
}
