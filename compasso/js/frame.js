// The practice screen's furniture, shared by piano and guitar: a title with one options button,
// and the transport where a thumb already is (below the stage, or beside it on a phone held sideways).
import { el, I } from './dom.js';
import { T } from './i18n.js';
import { S, save } from './store.js';
export function frame({ title, close, groups, toggles, changed, act }) {
  const btn = (icon, label, f) => { const s = el('span', {}, T(label)), b = el('button', { cls: 'tb', type: 'button', onclick: f }, el('i', { svg: I[icon] }), s); return b; };
  const again = btn('again', 'Restart', act.again), loop = btn('loop', 'Loop', act.loop), wait = btn('mic', 'Wait for me', act.wait), play = el('button', { cls: 'play', type: 'button', onclick: act.play }), num = el('output', {}), bp = el('span', {}), big2 = el('small', {});
  const speed = el('button', { cls: 'tb', type: 'button', 'aria-expanded': 'false', onclick: () => shut(pop) || open(pop, speed) }, num, bp);
  const big = el('output', {}), chips = [50, 75, 100].map((n) => el('button', { type: 'button', onclick: () => act.speed(n) }, `${n}%`)), pop = el('div', { cls: 'pop', role: 'group', 'aria-label': T('Speed'), hidden: '' }, el('div', { cls: 'pm' }, el('button', { type: 'button', 'aria-label': T('Slower'), onclick: () => act.speed(sp - 5) }, '−'), el('div', {}, big, big2), el('button', { type: 'button', 'aria-label': T('Faster'), onclick: () => act.speed(sp + 5) }, '+')), el('div', { cls: 'chips' }, chips)); let sp = 100;
  const slot = el('div', { cls: 'ctl' }), rows = el('div', {}), opt = el('button', { cls: 'ic', type: 'button', 'aria-label': T('Options'), 'aria-expanded': 'false', svg: I.gear, onclick: () => shut(panel) || open(panel, opt) });
  const tog = toggles.map(([k, l]) => el('label', { cls: 'row' }, el('span', {}, T(l)), el('button', { cls: 'tog', type: 'button', role: 'switch', 'aria-checked': !!S[k], 'aria-label': T(l), onclick: (e) => { S[k] = !S[k]; save(); e.currentTarget.setAttribute('aria-checked', S[k]); changed(k); } })));
  const panel = el('div', { cls: 'panel', role: 'group', 'aria-label': T('Options'), hidden: '' }, rows, tog);
  const head = el('header', { cls: 'hd' }, el('button', { cls: 'ic', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: close }), el('h1', { cls: 'show' }, title), slot, opt), body = el('div', { cls: 'body' }, head), bar = el('div', { cls: 'bar' }, el('div', {}, again, loop, play, wait, speed)), root = el('div', { cls: 'scr pr' }, body, bar, pop, panel);
  // one thing open at a time; a tap anywhere else closes it
  const owner = new Map([[pop, speed], [panel, opt]]);
  function shut(p) { if (p.hidden) return false; p.hidden = true; owner.get(p).setAttribute('aria-expanded', 'false'); return true; }
  function open(p) { shut(p === pop ? panel : pop); p.hidden = false; owner.get(p).setAttribute('aria-expanded', 'true'); }
  root.addEventListener('pointerdown', (e) => { for (const p of [pop, panel]) if (!p.hidden && !p.contains(e.target) && !owner.get(p).contains(e.target)) { shut(p); if (body.contains(e.target) && !head.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } } }, true);
  // the choices sit in the title bar when there is room, otherwise in the options panel
  function lay() { const wide = innerWidth >= 700, L = groups.filter((g) => !g.hide?.()); slot.replaceChildren(...(wide ? L.map((g) => g.seg) : [])); rows.replaceChildren(...(wide ? [] : L.map((g) => el('div', { cls: 'row' }, el('span', {}, T(g.label)), g.seg)))); }
  lay();
  return { root, body, lay, close: () => shut(pop) || shut(panel), ui({ on, looping, waiting, speed: v, bpm }) { sp = v; num.textContent = big.textContent = `${v}%`; bp.textContent = big2.textContent = `${Math.round(bpm * v / 100)} BPM`; speed.setAttribute('aria-label', `${T('Speed')}, ${v}%, ${bp.textContent}`); chips.forEach((c, i) => c.setAttribute('aria-pressed', [50, 75, 100][i] === v)); loop.setAttribute('aria-pressed', !!looping); wait.setAttribute('aria-pressed', !!waiting); play.innerHTML = on ? I.pause : I.play; play.setAttribute('aria-label', T(on ? 'Pause' : 'Play')); } };
}
