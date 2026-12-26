// "Copy for Compasso": a Safari bookmark that copies the chords of the page being read,
// for sites that do not let apps open their pages. It runs only when tapped and sends nothing anywhere.
import { el, I, toast } from './dom.js';
import { T } from './i18n.js';
function grab(ask, done) {
  var d = document, p = [].map.call(d.querySelectorAll('pre'), function (e) { return e.innerText; }).filter(function (x) { return x.length > 30; }).join('\n\n'), b = d.body.innerText, c = /capo[a-z]*\D{0,14}\d{1,2}/i.exec(b);
  var t = 'Compasso page: ' + d.title.replace(/\s+/g, ' ') + '\n' + (c && !/capo/i.test(p) ? c[0].replace(/\s+/g, ' ') + '\n' : '') + '\n' + (p || b), n = navigator.clipboard;
  var old = d.getElementById('compasso-copy'); if (old) old.remove();
  var q = d.createElement('button'); q.id = 'compasso-copy'; q.textContent = ask;
  q.style.cssText = 'position:fixed;left:16px;right:16px;bottom:90px;z-index:2147483647;height:60px;border:0;border-radius:30px;background:#f4f1ea;color:#000;font:600 18px -apple-system,sans-serif;box-shadow:0 6px 30px rgba(0,0,0,.5)';
  function ok() { q.textContent = done; setTimeout(function () { q.remove(); }, 3000); }
  function old2() { var a = d.createElement('textarea'); a.value = t; d.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); var r = d.execCommand('copy'); a.remove(); if (r) ok(); }
  q.onclick = function () { if (n && n.writeText) n.writeText(t).then(ok, old2); else old2(); };
  d.body.appendChild(q); if (n && n.writeText) n.writeText(t).then(ok, function () {});
}
export const code = () => 'javascript:' + encodeURIComponent(`(${grab.toString().replace(/\n\s*/g, ' ')})(${JSON.stringify(T('Tap to copy for Compasso'))},${JSON.stringify(T('Copied. Open Compasso and tap Paste.'))})`);
export function setup(back) {
  const box = el('div', { cls: 'in1' }), f = el('textarea', { cls: 'codebox', readonly: '', 'aria-label': T('Code'), hidden: '' });
  const go = el('button', { cls: 'pill wide', type: 'button', onclick: async () => { const c = code(); try { await navigator.clipboard.writeText(c); go.textContent = T('Code copied'); } catch { f.hidden = false; f.value = c; f.select(); toast(T('Copy the selected code.')); } } }, T('Copy the code'));
  const li = (t) => el('li', {}, T(t));
  box.append(el('button', { cls: 'ic bk', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: back }), el('h1', { cls: 'show' }, T('Copy from any site')),
    el('p', { cls: 's' }, T('Some sites, like Cifra Club, do not let apps open their pages. This adds a bookmark to Safari that copies the chords for you. You set it up once.')), go, f,
    el('ol', { cls: 'steps' }, li('Tap Copy the code.'), li('In Safari, open any page, tap Share, then Add Bookmark. Name it Compasso and save it in Favorites.'), li('Open your bookmarks, press and hold Compasso, and tap Edit.'), li('Clear the address, paste the code in its place, and save.')),
    el('h2', {}, T('When you find a song')), el('p', { cls: 's' }, T('On its page in Safari, tap the address bar and choose Compasso. Then open Compasso, tap + and tap Paste.')));
  return box;
}
