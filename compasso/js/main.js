import { toast } from './dom.js';
import { setLang, T } from './i18n.js';
import { S, loadSongs, connect, onSongs } from './store.js';
import { home, hearer, loadIndex, openPiano } from './home.js';
import { piano } from './piano.js';
import { guitar } from './guitar.js';
import { add } from './add.js';
import { edit } from './edit.js';
import { improv } from './improv.js';
import { stopPreview } from './preview.js';
import { settings, applyType } from './settings.js';
import { run as sync, onArrive } from './sync.js';
const app = document.getElementById('app'); let scr = null;
const show = (s) => { scr?.stop?.(); app.replaceChildren(s.root); scr = s; window.__scr = s; };
const nav = {
  home: () => { show(home(nav)); sync(); }, add: () => show(add(nav.home, nav.play)), edit: (s) => show(edit(s, nav.home)), improv(x) { const back = () => { stopPreview(); nav.home(); }, t = improv(x, { back, hear: hearer, changed() {} }), root = document.createElement('div'); root.className = 'scr imp'; root.append(t.root); show({ root, stop: t.stop }); }, settings: () => show(settings(nav.home, nav.settings)),
  async play(s) { try { show(s.inst !== 'piano' && (s.tab || s.c) ? guitar(s, nav.home) : piano(await openPiano(s), nav.home, () => nav.play(s))); } catch (e) { console.error(e); toast(T('The song could not be opened.')); } },
};
setLang(S.lang); await applyType();
// canvases can only use a typeface that has already arrived
await Promise.race([Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 16px Grotesk`)).concat(document.fonts.load(`30px ${{ deco: 'Deco', wide: 'Wide', own: 'Own' }[S.type] || 'Boldonse'}`))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}); await Promise.all([loadIndex(), loadSongs()]); nav.home(); onSongs(() => scr?.refresh?.()); connect(); onArrive(() => scr?.refresh?.());
if (location.protocol === 'https:' && 'serviceWorker' in navigator && !globalThis.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
