// The empty space before a song: one full bar to get the hands ready, two when a bar goes by too quickly.
import { el } from './dom.js';
// b beats of `beat` quarters each; the first full bar starts at `first` (later than 0 when the song opens with an upbeat); q is the length of a quarter in seconds
export function prep(b, beat, first, q) {
  const bar = b * beat, pre = bar * (bar * q < 1.55 ? 2 : 1), ticks = [];
  for (let k = Math.ceil((-pre - first) / beat - 1e-6); first + k * beat < -1e-3; k++) ticks.push({ s: first + k * beat, n: ((k % b) + b) % b + 1 });
  return { pre, ticks };
}
// the beat being counted, shown while the empty bar runs
export function counter() {
  const n = el('span'), root = el('div', { cls: 'say cnt', hidden: true, 'aria-hidden': 'true' }, n);
  return { root, show(ticks, t, on) { const k = on && t < 0 ? ticks.findLast((x) => x.s <= t + 0.02) : null; root.hidden = !k; if (k && n.textContent !== String(k.n)) n.textContent = k.n; } };
}
