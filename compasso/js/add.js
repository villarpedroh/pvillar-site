import { el, I, toast } from './dom.js';
import { T } from './i18n.js';
import { putSong, S, save } from './store.js';
import { parseMusicXML, toMusicXML } from './score.js';
import { readMidi } from './midi.js';
import { readText, spread } from './text.js';
import { engrave } from './sheet.js';
import { timed } from './lyrics.js';
import { compile } from './guitar.js';
import { asKeys } from './keys.js';
import { ASK } from './ask.js';
import { readLink, readPage } from './link.js';
import { setup } from './grab.js';
import * as A from './audio.js';
const uid = () => 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), bare = (n) => n.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pitch = (s) => { const m = /^([A-G])(##|bb|[#b♯♭])?(-?\d)$/.exec(String(s).trim()); if (!m) return null; const a = { '#': 1, '♯': 1, b: -1, '♭': -1, '##': 2, bb: -2 }[m[2]] || 0, v = 12 * (+m[3] + 1) + PC[m[1]] + a; return v >= 21 && v <= 108 ? v : null; };
export function fromPages(pages) {
  const h = pages[0], beats = +h.time?.[0] || 4, unit = +h.time?.[1] || 4, hand = (a) => (Array.isArray(a) ? a : []).map((e) => Array.isArray(e) ? { p: String(e[0]).split('+').map(pitch).filter((x) => x != null), d: Math.min(16, Math.max(0.0625, +e[1] || 1)) } : null).filter(Boolean);
  return { title: h.title || '', by: h.composer || '', bpm: +h.tempo || 80, fifths: Math.max(-7, Math.min(7, +h.key || 0)), beats: Math.max(1, Math.min(16, beats)), unit: [1, 2, 4, 8, 16].includes(unit) ? unit : 4, bars: pages.flatMap((p) => (p.bars || []).map((b) => ({ r: hand(b.r), l: hand(b.l) }))) };
}
async function shrink(src, max = 2000) { const bmp = src instanceof HTMLCanvasElement ? src : await createImageBitmap(src, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9)); }
async function pdfPages(file) { const P = await import('./pdf.min.mjs'); P.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', import.meta.url).href; const d = await P.getDocument({ data: await file.arrayBuffer() }).promise, out = []; for (let i = 1; i <= Math.min(d.numPages, 12); i++) { const pg = await d.getPage(i), v = pg.getViewport({ scale: 2000 / Math.max(...pg.view.slice(2)) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; out.push(await shrink(c)); } return out; }
async function unzip(buf) { // .mxl is a zip: find the score and inflate it
  const d = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip'); let o = d.getUint32(e + 16, true); const n = d.getUint16(e + 10, true), dec = new TextDecoder();
  for (let i = 0; i < n; i++) { const m = d.getUint16(o + 10, true), cs = d.getUint32(o + 20, true), nl = d.getUint16(o + 28, true), xl = d.getUint16(o + 30, true), cl = d.getUint16(o + 32, true), lo = d.getUint32(o + 42, true), name = dec.decode(u.subarray(o + 46, o + 46 + nl)); if (/\.(xml|musicxml)$/i.test(name) && !/^META-INF/i.test(name)) { const s = lo + 30 + d.getUint16(lo + 26, true) + d.getUint16(lo + 28, true), raw = u.subarray(s, s + cs); return m ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw); } o += 46 + nl + xl + cl; } throw new Error('zip');
}
const textOf = async (f) => { const b = await f.arrayBuffer(), u = new Uint8Array(b, 0, 2); return new TextDecoder(u[0] === 255 ? 'utf-16le' : u[0] === 254 ? 'utf-16be' : 'utf-8').decode(b); };

export function add(close, open) {
  let shots = [], busy = false, stop = null; const root = el('div', { cls: 'scr over' }), box = el('div', { cls: 'in1' }); root.append(box);
  const back = () => el('button', { cls: 'ic bk', type: 'button', 'aria-label': T('Back'), svg: I.back, onclick: () => { stop?.abort(); close(); } });
  const text = el('textarea', { id: 'paste', placeholder: T('Paste here'), spellcheck: 'false', autocapitalize: 'off', oninput: () => btn() }), thumbs = el('div', { cls: 'th' }), note = el('div', { cls: 'note', role: 'status' }), go = el('button', { cls: 'pill wide', type: 'button', onclick: run });
  const pick = (label, icon, at) => el('label', {}, el('span', { svg: icon }), T(label), el('input', { type: 'file', 'aria-label': T(label), ...at, onchange: (e) => { take([...e.target.files]); e.target.value = ''; } }));
  function btn() { const n = shots.length; go.disabled = busy || (!n && text.value.trim().length < 2); if (!busy) go.textContent = n ? n === 1 ? T('Read 1 page') : T('Read {n} pages', { n }) : T('Add'); }
  function show() { thumbs.replaceChildren(...shots.map((s, i) => el('button', { type: 'button', 'aria-label': T('Remove page'), onclick: () => { shots.splice(i, 1); show(); } }, el('img', { src: s.url, alt: '' })))); btn(); }
  async function take(files) {
    for (const f of files) {
      try {
        const n = f.name.toLowerCase();
        if (/\.(mid|midi)$/.test(n)) { const d = readMidi(await f.arrayBuffer()); d.title = bare(f.name); return finish(toMusicXML(d), d.title, '', d.bpm); }
        if (/\.mxl$/.test(n)) { const x = await unzip(await f.arrayBuffer()), s = parseMusicXML(x); return finish(x, s.title || bare(f.name), s.by); }
        if (/\.(musicxml|xml)$/.test(n)) { const x = await textOf(f), s = parseMusicXML(x); return finish(x, s.title || bare(f.name), s.by); }
        if (/\.txt$/.test(n)) { text.value = await textOf(f); btn(); continue; }
        const pages = /\.pdf$/.test(n) || f.type === 'application/pdf' ? await pdfPages(f) : [await shrink(f)]; for (const b of pages) if (shots.length < 12) shots.push({ b, url: URL.createObjectURL(b) });
      } catch (e) { console.warn(e); toast(T('That file could not be read.')); }
    } show();
  }
  async function finish(xml, t, by, bpm) { const s = parseMusicXML(xml); if (!s.notes.length) throw new Error('empty'); const o = { id: uid(), at: Date.now(), inst: 'piano', t: t || T('New song'), by: by || '', xml, bpm: bpm || null }; S.inst = 'piano'; S.sel.piano = o.id; save(); await putSong(o); toast(T('Song saved')); open(o); }
  async function run() {
    A.wake(); if (shots.length) return read(); const v = text.value.trim();
    const url = /https?:\/\/\S+/i.exec(v); if (url && v.length - url[0].length < 90) return link(url[0]);
    const g = readText(text.value); if (!g) return toast(T('No chords or tab found in that text.')); name({ id: uid(), at: Date.now(), t: '', by: '', ...g });
  }
  // reading the clipboard needs a tap, and the phone may ask first
  async function paste() { let v = ''; try { v = await navigator.clipboard.readText(); } catch { /* not allowed here */ } if (!v.trim()) { text.focus(); return toast(T('Hold your finger in the box and choose Paste.')); } text.value = v; note.replaceChildren(); btn(); if (!shots.length) run(); }
  function refused(url) { let h = ''; try { h = new URL(url).hostname.replace(/^www\./, ''); } catch { /* shown without a name */ } text.value = ''; btn(); note.replaceChildren(el('p', {}, T('{site} does not let apps open its pages.', { site: h })), el('p', { cls: 's' }, T('Go to the song in Safari, choose Compasso from your bookmarks, then come back and tap Paste.')), el('button', { cls: 'u lk', type: 'button', onclick: help }, el('span', {}, T('Set up the bookmark')))); }
  function help() { const keep = [...box.childNodes]; root.replaceChildren(setup(() => { root.replaceChildren(box); box.replaceChildren(...keep); })); root.scrollTo(0, 0); }
  async function link(url) {
    busy = true; stop = new AbortController(); btn(); go.textContent = T('Opening the link');
    try {
      const r = await readLink(url, stop.signal); busy = false; btn();
      if (r.kind === 'guitar') { const { kind, ...g } = r; return name({ id: uid(), at: Date.now(), t: '', by: '', ...g }); }
      return take([new File([Uint8Array.from(atob(r.b64), (c) => c.charCodeAt(0))], r.name, { type: r.type })]);
    } catch (e) { busy = false; btn(); if (e?.blocked) return refused(url); if (e?.name !== 'AbortError') toast(T(e.say || 'The link could not be opened. Copy the chords or tab from the page and paste the text here.')); }
  }
  function name(o) {
    const f = el('input', { cls: 'fld', id: 'nm', value: o.t, placeholder: T('New song'), autocomplete: 'off', 'aria-label': T('Name') }), raw = o.c && !o.barred ? o.c.split(' ') : null; let n = o.beats === 3 ? 3 : 4; delete o.barred;
    const row = el('div', { cls: 'seg' }); const pickN = () => row.replaceChildren(...[2, 3, 4, 6, 8].map((k) => el('button', { cls: 'u', type: 'button', 'aria-pressed': k === n, onclick: () => { n = k; pickN(); } }, el('span', {}, String(k))))); pickN();
    const bp = el('output', { style: 'min-width:3ch;text-align:center' }, String(o.bpm)), step = (d) => () => { o.bpm = Math.max(40, Math.min(200, o.bpm + d)); bp.textContent = o.bpm; };
    box.replaceChildren(back(), el('h1', { cls: 'show' }, T('Name')), f,
      o.c ? el('p', { cls: 's', style: 'padding:16px 0 22px' }, `${[...new Set(o.c.split(/[\s:]+/))].join('  ')}${o.capo ? `, ${T('capo {n}', { n: o.capo })}` : ''}`) : el('div', { style: 'height:22px' }),
      raw ? el('div', { cls: 'row' }, el('span', {}, T('Beats per chord')), row) : null,
      el('div', { cls: 'row' }, el('span', {}, T('Tempo')), el('div', { cls: 'spd ctl' }, el('button', { type: 'button', 'aria-label': T('Slower'), onclick: step(-4) }, '−'), bp, el('button', { type: 'button', 'aria-label': T('Faster'), onclick: step(4) }, '+'))),
      raw ? el('p', { cls: 's', style: 'padding-top:12px' }, T('Chord pages do not say how long each chord lasts, so this is a starting point.')) : null,
      el('button', { cls: 'pill wide', type: 'button', onclick: async () => { o.t = f.value.trim() || T('New song'); const names = o.c ? o.c.split(/[\s:]+/) : []; if (raw) Object.assign(o, spread(raw, n)); if (o.lw) { o.ly = timed(o.lw, raw ? names.map((_, i) => i * n) : compile(o).ch.map((c) => c.s), names); delete o.lw; } if (S.inst === 'piano') S.inst = S.kb === 'keys' ? 'keys' : 'guitar'; const kb = S.inst === 'keys'; S.sel.guitar = o.id; save(); await putSong(o); toast(T('Song saved')); open(kb ? asKeys(o) : o); } }, T('Save song')));
  }
  async function read() {
    let ask = await Promise.race([globalThis.claude?.use ? claude.use('sample') : null, new Promise((r) => setTimeout(r, 6000, null))]).catch(() => null); if (ask && !(await ask.limits().catch(() => ({}))).images) ask = null; if (!ask && !readPage.on) return toast(T('Photos can be read only when Compasso is open on claude.ai.'));
    busy = true; stop = new AbortController(); btn(); const pages = [];
    try { for (let i = 0; i < shots.length; i++) { go.textContent = T('Reading page {i} of {n}', { i: i + 1, n: shots.length }); const p = pages[0], ctx = { time: p ? p.time.join(',') : '4,4', key: p ? String(p.key) : '0' }, r = ask ? await ask.json(ASK.replace('CTX_TIME', ctx.time).replace('CTX_KEY', ctx.key), { images: [shots[i].b], modelTier: 'complex', cache: false, signal: stop.signal }) : await readPage(shots[i].b, ctx, stop.signal); if (!Array.isArray(r?.bars) || !r.bars.length) throw new Error('empty'); r.from = pages.reduce((a, x) => a + x.bars.length, 0); pages.push(r); } check(fromPages(pages)); }
    catch (e) { if (e?.name !== 'AbortError') toast(T(e.say || 'The page could not be read. Try a flatter, brighter photo.')); } busy = false; btn();
  }
  function check(D) {
    const nm = el('input', { cls: 'fld', id: 'nm', value: D.title, placeholder: T('New song'), 'aria-label': T('Name'), autocomplete: 'off' }), view = el('div', { cls: 'chk' }), mv = (k) => () => { if (!sel) return; const e = sel.e, p = e.p[sel.i]; if (k) { e.p[sel.i] = Math.max(21, Math.min(108, p + k)); A.warm('p', [e.p[sel.i]]).then(() => A.hit('p', e.p[sel.i], 0, 0.6)); } else { e.p.splice(sel.i, 1); sel = null; } draw(); };
    const dn = el('button', { cls: 'opt', type: 'button', onclick: mv(-1) }, T('Lower')), up = el('button', { cls: 'opt', type: 'button', onclick: mv(1) }, T('Higher')), rm = el('button', { cls: 'opt', type: 'button', onclick: mv(0) }, T('Delete')); let sel = null, n = 0, hits = [];
    // tap near a note: small noteheads are hard to hit with a finger
    view.addEventListener('click', (e) => { let b = null, d = 34; for (const h of hits) { const r = (h[0].querySelector('.notehead') || h[0]).getBoundingClientRect(), v = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (v < d) { d = v; b = h; } } if (!b) return; A.wake(); sel = b[1]; view.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel')); b[0].classList.add('sel'); [dn, up, rm].forEach((q) => { q.disabled = false; }); const m = sel.e.p[sel.i]; A.warm('p', [m]).then(() => A.hit('p', m, 0, 0.6)); });
    box.replaceChildren(back(), el('h1', { cls: 'show' }, T('Check the notes')), nm, el('h2', {}, T('Your photo')), el('div', { cls: 'pic' }, shots.map((s) => el('img', { src: s.url, alt: T('Your photo') }))), el('h2', {}, T('What was read')), el('p', { cls: 's' }, T('Tap a note that looks wrong, then move it.')), view, el('div', { cls: 'ed' }, dn, rm, up), el('button', { cls: 'pill wide', type: 'button', onclick: async () => { D.title = nm.value.trim() || T('New song'); try { await finish(toMusicXML(D), D.title, D.by, D.bpm); } catch { toast(T('The song could not be opened.')); } } }, T('Save song')));
    async function draw() {
      [dn, up, rm].forEach((b) => { b.disabled = !sel; }); const k = ++n, r = await engrave(toMusicXML(D), Math.max(320, view.clientWidth), 40).catch(() => null); if (!r || k !== n) return; view.innerHTML = r.svg; hits = [];
      // each engraved bar holds its notes in the order they were written: match them back to the data
      view.querySelectorAll('g.measure').forEach((m, bi) => { const st = [...m.children].filter((c) => c.classList.contains('staff')); ['r', 'l'].forEach((h, si) => { const src = []; let left = D.beats * 4 / D.unit; for (const e of D.bars[bi]?.[h] || []) { if (left < 0.06) break; left -= e.d; [...new Set(e.p)].sort((a, b) => a - b).forEach((p) => src.push({ e, i: e.p.indexOf(p), p })); } let at = 0; const gs = [...(st[si]?.querySelectorAll('g.note') || [])]; gs.forEach((g, gi) => { const s = src[Math.min(src.length - 1, gs.length === src.length ? gi : Math.floor(gi * src.length / gs.length))]; if (!s) return; hits.push([g, s]); if (sel && s.e === sel.e && s.i === sel.i) g.classList.add('sel'); at++; }); }); });
    } root.scrollTo(0, 0); draw();
  }
  box.append(back(), el('h1', { cls: 'show' }, T('Add a song')), el('div', { cls: 'hp' }, el('h2', {}, el('label', { for: 'paste' }, T('Paste a link, chords or a tab'))), el('button', { cls: 'pb', type: 'button', onclick: paste }, T('Paste'))), text, note, el('h2', {}, T('Or add sheet music')), el('div', { cls: 'three' }, pick('Camera', I.cam, { accept: 'image/*', capture: 'environment' }), pick('Photos', I.pic, { accept: 'image/*', multiple: true }), pick('Files', I.file, { multiple: true })), el('p', { cls: 's', style: 'padding-top:10px' }, T('Files can be PDF, MusicXML or MIDI.')), thumbs, go, el('button', { cls: 'u lk', type: 'button', onclick: help }, el('span', {}, T('A site will not open?')))); btn();
  return { root, stop() { stop?.abort(); }, take, check };
}
