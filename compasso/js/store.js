// Settings live on this device. Songs you add live on this device too, and are
// mirrored to your private space when the page offers one, so iPad and iPhone match.
const DEF = { lang: 'en', type: 'bold', fingers: true, names: true, click: false, mine: true, easy: true, inst: 'piano', view: '', sel: {}, song: {} };
export const S = { ...DEF };
try { Object.assign(S, JSON.parse(localStorage.getItem('compasso') || '{}')); } catch { /* first run */ }
if (S.type === 'stencil') S.type = 'bold'; // the first version's lettering
export const save = () => { try { localStorage.setItem('compasso', JSON.stringify(S)); } catch { /* private mode */ } };
export const songPrefs = (id) => (S.song[id] = S.song[id] || {});
let dbp;
const idb = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('compasso', 1); r.onupgradeneeded = () => { r.result.createObjectStore('songs', { keyPath: 'id' }); r.result.createObjectStore('misc'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const tx = async (s, m, f) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction(s, m), r = f(t.objectStore(s)); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
let mem = [], cloud = null, changed = () => {};
export const onSongs = (f) => { changed = f; };
export const mySongs = () => mem;
export async function loadSongs() { try { mem = (await tx('songs', 'readonly', (s) => s.getAll())) || []; } catch { mem = []; } mem.sort((a, b) => b.at - a.at); }
const CH = 180000; // documents are capped, so long scores travel in pieces
async function push(s) {
  if (!cloud) return; const j = JSON.stringify(s), n = Math.ceil(j.length / CH);
  try { for (let i = 0; i < n; i++) await cloud.doc(`${s.id}-${i}`).set({ id: s.id, i, n, at: s.at, j: j.slice(i * CH, (i + 1) * CH) }); } catch { /* stays on this device */ }
}
let touch = () => {}; export const onTouch = (f) => { touch = f; }, touched = (id, gone) => touch(id, gone);
// songs that came from another device
export async function songsIn(put, drop) { const ids = new Set([...put.map((s) => s.id), ...drop]); mem = [...put, ...mem.filter((s) => !ids.has(s.id))].sort((a, b) => b.at - a.at); for (const s of put) await tx('songs', 'readwrite', (o) => o.put(s)).catch(() => {}); for (const id of drop) await tx('songs', 'readwrite', (o) => o.delete(id)).catch(() => {}); }
export async function putSong(s) { s.u = Date.now(); mem = [s, ...mem.filter((x) => x.id !== s.id)].sort((a, b) => b.at - a.at); try { await tx('songs', 'readwrite', (o) => o.put(s)); } catch { /* memory only */ } push(s); touch('s:' + s.id); }
export async function dropSong(id) {
  touch('s:' + id, true);
  const s = mem.find((x) => x.id === id); mem = mem.filter((x) => x.id !== id); try { await tx('songs', 'readwrite', (o) => o.delete(id)); } catch { /* memory only */ }
  if (cloud && s) { const n = Math.ceil(JSON.stringify(s).length / CH); for (let i = 0; i < n; i++) cloud.doc(`${id}-${i}`).delete().catch(() => {}); }
}
export async function connect() {
  try {
    if (!globalThis.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const uid = await user.id(); if (!uid) return; cloud = db.collection(`data/users/${uid}`);
    const snap = await cloud.get(), by = {}; snap.docs.forEach((d) => { const v = d.data(); if (v && v.id && v.j) (by[v.id] = by[v.id] || [])[v.i] = v; });
    let add = 0;
    for (const id in by) { const p = by[id]; if (p.filter(Boolean).length !== p[0]?.n || mem.some((x) => x.id === id)) continue; try { const s = JSON.parse(p.map((x) => x.j).join('')); mem.push(s); add++; tx('songs', 'readwrite', (o) => o.put(s)).catch(() => {}); } catch { /* skip a damaged one */ } }
    for (const s of mem) if (!by[s.id]) push(s);
    if (add) { mem.sort((a, b) => b.at - a.at); changed(); }
  } catch { /* offline or signed out */ }
}
export const putFont = (b, name) => tx('misc', 'readwrite', (o) => o.put({ b, name }, 'font'));
export const getFont = () => tx('misc', 'readonly', (o) => o.get('font')).catch(() => null);
