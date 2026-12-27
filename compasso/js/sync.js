// The same songs on every device that has the code. Each device keeps its own full copy and
// works offline; when there is internet, what changed here goes up and what changed elsewhere comes down.
import { S, save, mySongs, songsIn, onTouch } from './store.js';
import { API } from './link.js';
const KEY = 'compasso-sync', AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; let st = null; try { st = JSON.parse(localStorage.getItem(KEY)); } catch { /* none */ }
const keep = () => { try { st ? localStorage.setItem(KEY, JSON.stringify(st)) : localStorage.removeItem(KEY); } catch { /* private mode */ } };
export const canSync = !!API, syncing = () => !!st, code = () => st ? st.code.match(/.{4}/g).join(' ') : '';
let tell = () => {}, changed = () => {}, state = ''; export const onSync = (f) => { tell = f; }, onArrive = (f) => { changed = f; }, syncState = () => state;
const say = (s) => { state = s; tell(); };
async function call(body) { const r = await fetch(API + 'sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('sync'), { why: d.error }); return d; }
const loops = () => S.improv?.kept || [], when = (k) => k.u || parseInt(k.id.slice(1), 36) || 1;
const here = () => new Map([...mySongs().map((s) => ['s:' + s.id, s.u || s.at || 1, s]), ...loops().map((k) => ['k:' + k.id, when(k), k])].map(([id, u, x]) => [id, { u, x }]));
export async function start() { const c = [...crypto.getRandomValues(new Uint8Array(12))].map((n) => AB[n % 31]).join(''); await call({ sync: c, open: true, make: true }); st = { code: c, after: 0, sent: {}, gone: {} }; keep(); await run(true); }
export async function join(text) { const c = text.toUpperCase().replace(/[^A-Z0-9]/g, ''); await call({ sync: c, open: true }); st = { code: c, after: 0, sent: {}, gone: {} }; keep(); await run(true); }
export function leave() { st = null; keep(); say(''); }
let busy = null, again = false, soon = 0, last = 0;
export function run(now) { if (!st || (!now && (Date.now() - last < 8000 || document.hidden))) return Promise.resolve(); if (busy) { again = true; return busy; } last = Date.now(); return (busy = go().finally(() => { busy = null; if (again) { again = false; run(true); } })); }
async function go() {
  const me = st; try {
    say('on'); const mine = here(), out = [];
    for (const [id, { u, x }] of mine) if (me.sent[id] !== u) out.push({ id, u, data: JSON.stringify(x) });
    for (const id in me.gone) out.push({ id, u: me.gone[id], gone: true });
    for (let i = 0; i < out.length;) { const lot = []; let n = 0; while (i < out.length && lot.length < 100 && (!n || n + (out[i].data?.length || 0) < 1200000)) { n += out[i].data?.length || 0; lot.push(out[i++]); } await call({ sync: me.code, rows: lot }); if (st !== me) return; for (const r of lot) if (r.gone) { if (me.gone[r.id] === r.u) delete me.gone[r.id]; delete me.sent[r.id]; } else me.sent[r.id] = r.u; keep(); }
    let any = false; for (;;) { const { rows } = await call({ sync: me.code, after: me.after }); if (st !== me) return; if (!rows.length) break; if (await take(rows, me)) any = true; me.after = rows.at(-1).seq; keep(); }
    say('ok'); if (any) changed();
  } catch (e) { if (st === me) say(e.why === 'nocode' ? 'nocode' : e.why === 'full' ? 'full' : 'off'); }
}
async function take(rows, me) {
  const mine = here(), put = [], drop = []; let any = false;
  for (const r of rows) { const h = mine.get(r.id), g = me.gone[r.id]; if ((h && h.u >= r.u) || (g && g >= r.u)) continue; const k = r.id[0], id = r.id.slice(2);
    if (r.gone) { if (!h) continue; any = true; delete me.sent[r.id]; if (k === 's') drop.push(id); else S.improv.kept = loops().filter((x) => x.id !== id); continue; }
    let x; try { x = JSON.parse(r.data); } catch { continue; } any = true; me.sent[r.id] = r.u; delete me.gone[r.id]; if (k === 's') put.push(x); else { S.improv = S.improv || { at: {}, kept: [] }; S.improv.kept = [x, ...loops().filter((q) => q.id !== id)].sort((a, b) => b.id < a.id ? -1 : 1); } }
  await songsIn(put, drop); save(); return any;
}
onTouch((id, gone) => { if (!st) return; if (gone) { st.gone[id] = Date.now(); keep(); } clearTimeout(soon); soon = setTimeout(() => run(true), 900); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); }); addEventListener('online', () => run(true)); setInterval(() => { if (document.querySelector('.home,.imp')) run(); }, 30000);
