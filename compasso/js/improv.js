// A place to start a song: three chord loops in one style, every chord drawn, and one keyboard
// or fretboard with the notes that fit. Nothing plays and nothing moves unless you tap.
import { el, I, toast } from './dom.js';
import { T, noteName } from './i18n.js';
import { S, save, touched } from './store.js';
import * as A from './audio.js';
import { shape, OPEN } from './chords.js';
import { drawShape } from './guitar.js';
import { draw } from './keys.js';
import { stopPreview } from './preview.js';
import { STYLES, KIND, chordAt, fitting, hands, guitarShape, keysFor, isMinor, pcOf } from './styles.js';
const BLACK = [1, 3, 6, 8, 10], bl = (m) => BLACK.includes(m % 12), HOT = '#ffc978', DEEP = '#e59a3a';
const store = () => (S.improv = S.improv || { at: {}, kept: [] });
export const kept = () => store().kept;
export const styleOf = (id) => kept().find((k) => k.id === id) || STYLES.find((s) => s.id === id) || STYLES[0];
const base = (x) => x.style ? STYLES.find((s) => s.id === x.style) : x;
const keyName = (loop, key) => noteName(key) + (isMinor(loop) ? 'm' : '');
// what the list and the listen button need: a chord song like any other
export function asSong(x, i = x.loop ?? 0, key) {
  const st = base(x), loop = st.loops[i], k = key || x.key || loop.key; return { id: `im-${x.id}-${i}-${k}`, inst: S.kb === 'keys' ? 'piano' : 'guitar', t: x.t, by: '', beats: 4, st: 'slow4', bpm: st.bpm, c: loop.ch.flatMap((c) => Array(c.bars).fill(chordAt(k, c.n).name)).join(' ') };
}
export function improv(x, { back, hear, changed }) {
  const st = base(x), own = !!x.style, at = own ? x : (store().at[x.id] = store().at[x.id] || {}); let i = own ? x.loop : at.i || 0, on = 0, five = store().all !== true, keys = S.kb === 'keys';
  const loop = () => st.loops[i], key = () => own ? x.key : at.k?.[i] || loop().key;
  const root = el('section', { cls: 'im' }), rows = el('div', { cls: 'loops', role: 'group', 'aria-label': T('Chords') }), cards = el('div', { cls: 'cards' }), fitBox = el('div', { cls: 'fitb' }), label = el('span', {}), kb = el('button', { cls: 'kc', type: 'button', 'aria-expanded': 'false', onclick: () => shut(pick) || open(pick) }), pick = el('div', { cls: 'pop', hidden: '', role: 'group', 'aria-label': T('Key') }), sheet = el('form', { cls: 'pop', hidden: '', onsubmit: (e) => { e.preventDefault(); keep(); } });
  const mark = el('button', { cls: 'ic', type: 'button', onclick: () => { if (own) return drop(); if (shut(sheet)) return; const f = el('input', { cls: 'fld', id: 'im-name', value: `${T(st.t)}, ${keyName(loop(), key())}`, 'aria-label': T('Name'), autocomplete: 'off' }); sheet.replaceChildren(f, el('button', { cls: 'pill', type: 'submit' }, T('Save'))); open(sheet); f.focus(); f.select(); } });
  const seg = [['Fewer notes', true], ['All notes', false]].map(([l, v]) => el('button', { cls: 'u', type: 'button', onclick: () => { five = v; store().all = !v; save(); fit(); } }, el('span', {}, T(l))));
  const shut = (p) => { if (p.hidden) return false; p.hidden = true; kb.setAttribute('aria-expanded', 'false'); return true; }, open = (p) => { shut(p === pick ? sheet : pick); p.hidden = false; if (p === pick) kb.setAttribute('aria-expanded', 'true'); };
  root.addEventListener('pointerdown', (e) => { for (const p of [pick, sheet]) if (!p.hidden && !p.contains(e.target) && !kb.contains(e.target) && !mark.contains(e.target)) shut(p); });
  function keep() { const n = sheet.querySelector('input').value.trim() || T(st.t), k = { id: 'k' + Date.now().toString(36), t: n, style: st.id, loop: i, key: key() }; kept().unshift(k); save(); touched('k:' + k.id); shut(sheet); toast(T('Saved')); changed(); mark.innerHTML = I.kept; }
  function drop() { const L = kept(), n = L.findIndex((k) => k.id === x.id); if (n >= 0) { L.splice(n, 1); touched('k:' + x.id, true); } if (S.sel.improv === x.id) S.sel.improv = x.style; save(); toast(T('Removed')); back ? back() : changed(true); }
  const bars = (n = i) => { const l = st.loops[n], k = own ? x.key : at.k?.[n] || l.key; return l.ch.flatMap((c) => Array(c.bars).fill(chordAt(k, c.n))); }, chords = () => bars().filter((c, n, L) => L.findIndex((q) => q.name === c.name) === n); // every bar in the row, every chord once below
  function all() { const w = root.clientWidth; if (w) {
    rows.replaceChildren(...(st.loops.map((_, n) => n).filter((n) => !own || n === i).map((n) => el('div', { cls: 'li' }, el('button', { cls: 'lp', type: 'button', 'aria-pressed': n === i, onclick: () => { i = at.i = n; on = 0; save(); stopPreview(); all(); } }, bars(n).map((c) => el('span', {}, noteName(c.name)))), hear(asSong(x, n, own ? x.key : at.k?.[n]))))));
    const C = chords(), H = hands(C), cw = cards.clientWidth || w - 44, cols = cw >= 640 ? 4 : innerHeight <= 480 ? Math.min(C.length, 6) : 2, one = Math.floor((cw - (cols - 1) * 18) / cols); cards.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    cards.replaceChildren(...C.map((c, n) => { const names = Object.fromEntries(c.notes.map((q) => [q.pc, '']).concat(Object.entries(fitting(loop(), key(), c, true).names))); return el('button', { cls: 'cd', type: 'button', 'aria-pressed': n === on, onclick: () => { on = n; [...cards.children].forEach((b, j) => b.setAttribute('aria-pressed', j === n)); fit(); } }, el('div', { cls: 'cn' }, el('b', { cls: 'show' }, noteName(c.name))), el('div', { svg: keys ? draw({ name: c.name, v: H[n], names }, Math.min(one, 230)) : drawShape(c.name, Math.min(one, innerHeight <= 480 ? 72 : 122), guitarShape(c, (z) => shape(z, S.easy))) })); }));
    kb.replaceChildren(el('small', {}, T('Key')), el('b', {}, keyName(loop(), key()))); kb.disabled = own; mark.innerHTML = own ? I.kept : kept().some((k) => k.style === st.id && k.loop === i && k.key === key()) ? I.kept : I.keep; mark.setAttribute('aria-label', T(own ? 'Remove' : 'Save'));
    pick.replaceChildren(el('div', { cls: 'chips k12' }, keysFor(loop()).map((k) => el('button', { type: 'button', 'aria-pressed': pcOf(k) === pcOf(key()), onclick: () => { at.k = at.k || {}; at.k[i] = k; if (k === loop().key) delete at.k[i]; save(); shut(pick); all(); } }, keyName(loop(), k)))));
    fit(); } }
  function fit() {
    const w = fitBox.clientWidth, c = chords()[on], F = fitting(loop(), key(), c, five), K = KIND[loop().kind]; if (!w) return; seg.forEach((b, n) => b.setAttribute('aria-pressed', five === !n));
    label.textContent = `${noteName(key())} ${T(five ? K.p : K.n)}${F.extra.length ? ' + ' + F.extra.map((p) => noteName(F.names[p])).join(' ') : ''}`; fitBox.innerHTML = keys ? keyboard(F, w) : neck(F, w); fitBox.firstChild.setAttribute('aria-label', T('Notes that fit over {c}: {n}', { c: noteName(c.name), n: [...F.set].sort((a, b) => (a - c.root + 12) % 12 - (b - c.root + 12) % 12).map((p) => noteName(F.names[p])).join(' ') }));
  }
  const short = () => innerHeight <= 480, txt = (cx, y, size, s, col) => `<text x="${cx}" y="${y}" font-size="${size}" fill="${col}">${noteName(s)}</text>`;
  function keyboard({ set, tone, names }, w) {
    const n = w > 560 ? 21 : 14, k = w / n, H = short() ? 104 : Math.min(190, Math.max(140, w * 0.24)), bh = H * 0.6, from = n > 14 ? 48 : 60; let a = '', b = '', m = from;
    for (let j = 0; j < n; m++) { if (bl(m)) continue; const p = m % 12, inn = set.includes(p), t = tone.has(p), cx = j * k + k / 2; a += `<g data-m="${m}"><rect x="${j * k + 0.6}" y="0" width="${k - 1.2}" height="${H}" rx="3" fill="${t ? HOT : '#fff'}"/>${inn && !t ? `<circle cx="${cx}" cy="${H - k * 0.62}" r="${Math.min(13, k * 0.4)}" fill="#f7d9a8"/>` : ''}${inn ? txt(cx, H - k * 0.62 + Math.min(14, k * 0.5) * 0.35, Math.min(16, k * 0.54), names[p], '#2a1700') : ''}</g>`;
      if (bl(m + 1) && j < n - 1) { const q = (m + 1) % 12, bi = set.includes(q), bt = tone.has(q), bw = k * 0.64, bx = (j + 1) * k; b += `<g data-m="${m + 1}"><rect x="${bx - bw / 2}" y="0" width="${bw}" height="${bh}" rx="2.500" fill="${bt ? DEEP : '#0c0c0f'}"/>${bi && !bt ? `<circle cx="${bx}" cy="${bh - bw * 0.7}" r="${bw * 0.46}" fill="#f7d9a8"/>` : ''}${bi ? txt(bx, bh - bw * 0.7 + Math.min(13, bw * 0.55) * 0.35, Math.min(14, bw * 0.6), names[q], '#1b0f00') : ''}</g>`; } j++; }
    return `<svg role="img" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" font-weight="600" text-anchor="middle">${a}${b}</svg>`;
  }
  function neck({ set, tone, names }, w) { // high string on top, as on the practice screen
    const N = w > 560 ? 15 : 12, g = short() ? 17 : Math.min(32, Math.max(23, w / 24)), r = Math.min(g * 0.44, w / N * 0.38), o = r * 2 + 6, f = (w - o - 4) / N, y0 = g * 0.6, H = y0 + g * 5 + g * 0.6 + 20; let a = `<path d="M${o} ${y0}V${y0 + g * 5}" stroke="#ece8dd" stroke-width="4"/>`, d = '';
    for (let j = 1; j <= N; j++) a += `<path d="M${o + j * f} ${y0}V${y0 + g * 5}" stroke="#33353d" stroke-width="1.300"/>${[3, 5, 7, 9, 12, 15].includes(j) ? `<text x="${o + (j - 0.5) * f}" y="${H - 3}" font-size="12" fill="#9a9ca6" stroke="none">${j}</text>` : ''}`;
    for (let s = 0; s < 6; s++) { const y = y0 + (5 - s) * g; a += `<path d="M${o} ${y}H${w}" stroke="#777a85" stroke-width="${2.2 - s * 0.28}"/>`; for (let j = 0; j <= N; j++) { const p = (OPEN[s] + j) % 12; if (!set.includes(p)) continue; const t = tone.has(p), cx = j ? o + (j - 0.5) * f : r + 1; d += `<g data-g="${OPEN[s] + j}"><circle cx="${cx}" cy="${y}" r="${r}" fill="${t ? HOT : '#17181c'}" stroke="${t ? HOT : '#8d7347'}" stroke-width="1.500"/>${txt(cx, y + r * 0.42, r * 1.18, names[p], t ? '#2a1700' : '#f0cf9a')}</g>`; } }
    return `<svg role="img" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" fill="none" font-weight="600" text-anchor="middle">${a}${d}</svg>`;
  }
  fitBox.addEventListener('pointerdown', (e) => { const q = e.target.closest('[data-m],[data-g]'); if (!q) return; const k = q.dataset.m ? 'p' : 'g', m = +(q.dataset.m || q.dataset.g); A.wake(); A.warm(k, [m]).then(() => A.hit(k, m, 0, 1.2, 0.7)); });
  root.append(el('header', { cls: 'ih' }, back ? el('button', { cls: 'ic', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: back }) : null, el('h1', { cls: 'show' }, own ? x.t : T(st.t)), kb, mark, pick, sheet), el('div', { cls: 'ib' }, rows, cards), el('div', { cls: 'if' }, el('div', { cls: 'il' }, label, el('div', { cls: 'seg' }, seg)), fitBox));
  let was = 0; const ro = new ResizeObserver(() => { const z = root.clientWidth + ':' + innerHeight; if (z !== was) { was = z; all(); } }); ro.observe(root);
  return { root, stop() { ro.disconnect(); }, redo() { keys = S.kb === 'keys'; all(); }, esc: () => shut(pick) || shut(sheet) };
}
