// Talks to Compasso's small server, which opens pages a browser is not allowed to.
import { S } from './store.js';
export const API = globalThis.COMPASSO_API ?? (globalThis.claude?.use ? '' : 'https://porcento.pausewonder.com/api/compasso/'); // claude.ai pages may not call other servers
const SAY = { big: 'That file is too large. Save it to your phone and add it under Files.', busy: 'Too many links at once. Wait a few minutes and try again.', code: 'The access code in Settings is missing or wrong.', blocked: 'That site does not let apps read its pages. Copy the chords or tab and paste the text here.', video: 'Videos cannot be read yet. Try a chord, tab or sheet music link for the same song.', empty: 'No chords, tab or sheet music found on that page.' };
const fail = (say) => Object.assign(new Error(say || 'link'), { say });
async function call(body, signal) {
  if (!API) throw fail(); if (navigator.onLine === false) throw fail('Links need an internet connection.');
  const r = await fetch(API + ('page' in body ? 'page' : 't' in body ? 'tempo' : 'song'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(fail(SAY[d.error]), { blocked: d.error === 'blocked' }); return d;
}
export const readLink = (url, signal) => call({ url }, signal);
// { bpm, dur, by } of the original recording, or null
export const findTempo = (t, by, web = true) => API && t ? call({ t, by: by || '', code: web && S.code || '' }, AbortSignal.timeout(50000)).then((r) => r.bpm ? r : null, () => null) : Promise.resolve(null);
// one page of sheet music, read by the same server; needs the access code from Settings
export async function readPage(blob, ctx, signal) {
  const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  return call({ page: b64, ...ctx, code: S.code || '' }, signal);
}
readPage.on = !!API;
