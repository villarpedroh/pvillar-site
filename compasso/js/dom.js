export const el = (tag, at, ...kids) => {
  const e = document.createElement(tag);
  for (const k in at || {}) { const v = at[k]; if (v == null || (v === false && !k.startsWith('aria-'))) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'cls') e.className = v; else if (k === 'svg') e.innerHTML = v; else e.setAttribute(k, v === true && !k.startsWith('aria-') ? '' : v); }
  e.append(...kids.flat().filter((x) => x != null && x !== false)); return e;
};
const s = (w, h, p, f) => `<svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="${f ? 'currentColor' : 'none'}" stroke="${f ? 'none' : 'currentColor'}" stroke-width="2">${p}</svg>`;
export const I = {
  back: s(12, 20, '<path d="M10.5 1.500L2 10l8.500 8.500"/>'), play: s(18, 20, '<path d="M2 0l16 10L2 20z"/>', 1), pause: s(16, 18, '<path d="M1 0h5v18H1zM10 0h5v18h-5z"/>', 1), stop: s(16, 16, '<path d="M0 0h16v16H0z"/>', 1), again: s(22, 22, '<path d="M4 3v16M19 4L8 11l11 7z"/>'), loop: s(24, 22, '<path d="M7 4h9a6 6 0 010 12H8a6 6 0 01-5-9M10 1L7 4l3 3"/>'), mic: s(20, 24, '<rect x="6" y="1.500" width="8" height="13" rx="4"/><path d="M2 11a8 8 0 0016 0M10 19v4"/>'), out: s(16, 16, '<path d="M3 13L13 3M5 3h8v8"/>'), find: s(22, 22, '<circle cx="9" cy="9" r="7.500"/><path d="M14.500 14.500l6.500 6.500"/>'), close: s(20, 20, '<path d="M2 2l16 16M18 2L2 18"/>'), plus: s(22, 22, '<path d="M11 1v20M1 11h20"/>'),
  gear: s(24, 22, '<path d="M0 5h13M20 5h4M0 17h4M11 17h13"/><circle cx="16.5" cy="5" r="3.500"/><circle cx="7.5" cy="17" r="3.500"/>'), cam: s(24, 22, '<path d="M1.500 6h5L9 3h6l2.500 3h5v14h-21z"/><circle cx="12" cy="12.500" r="4"/>'), pic: s(24, 22, '<path d="M1.500 2.500h21v17h-21zM1.500 16l6-6 5 5 3.500-3 6.500 5.500"/>'), file: s(20, 22, '<path d="M2.500 1.500h10l5 5v14h-15zM12.500 1.500v5h5"/>'),
};
let tt; export const toast = (m) => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4200); };
export const fit = (c) => { const r = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); return [x, w, h]; };
