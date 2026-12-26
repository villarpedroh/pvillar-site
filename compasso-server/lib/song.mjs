// A web address -> something Compasso can practise. Only the music leaves here:
// chords, capo, tab numbers, title. The words of a song are never returned.
import { get, oops } from './get.mjs';
import { readText } from './text.js';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
export const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => ENT[e] ?? (/^#x/i.test(e) ? String.fromCodePoint(parseInt(e.slice(2), 16)) : e[0] === '#' ? String.fromCodePoint(+e.slice(1)) : m));
const strip = (h) => decode(h.replace(/<(script|style|noscript|svg|template|head)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d|tr|pre|section)>/gi, '\n').replace(/<[^>]+>/g, ''));
const FILES = [[/\.(mxl)$/i, 'application/vnd.recordare.musicxml'], [/\.(musicxml|xml)$/i, 'application/xml'], [/\.(midi?)$/i, 'audio/midi'], [/\.pdf$/i, 'application/pdf']];
const VIDEO = /(^|\.)(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|vimeo\.com|facebook\.com)$/i;
const clean = (s, n = 80) => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
function asFile({ url, bytes, type }) {
  const name = clean(decodeURIComponent(url.pathname.split('/').pop() || 'song'), 100), head = bytes.subarray(0, 600).toString('latin1');
  const t = head.startsWith('MThd') ? ['audio/midi', 'mid'] : head.startsWith('%PDF') ? ['application/pdf', 'pdf'] : /<score-(partwise|timewise)|<!DOCTYPE score/i.test(head) ? ['application/xml', 'musicxml'] : head.startsWith('PK') && (/mxl|musicxml/i.test(name + type) || /META-INF|score/i.test(head)) ? ['application/vnd.recordare.musicxml', 'mxl'] : /^image\/(png|jpe?g|webp)$/.test(type) ? [type, type.split('/')[1]] : null;
  return t && { kind: 'file', name: name.replace(/\.[^.]*$/, '') + '.' + t[1], type: t[0], b64: bytes.toString('base64') };
}
function titleOf(html) {
  const m = /<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i.exec(html) || /<title[^>]*>([^<]+)/i.exec(html); if (!m) return {};
  const p = clean(decode(m[1]), 140).replace(/\s*[|@(].*$/, '').split(/\s+[-–—]\s+/), by = /^(.+?)\s+(?:chords|tabs?|cifra)\s+by\s+(.+)$/i.exec(p[0]); return by ? { t: by[1], by: by[2] } : { t: p[0].replace(/\s+(chords|tabs?|cifra)$/i, ''), by: p.length > 2 || (p[1] && !/cifra|tab|chord|letras/i.test(p[1])) ? p[1] : '' };
}
export function readHtml(html) {
  // pages that carry their chord sheet as data
  const st = /class=["']js-store["'][^>]*data-content=["']([^"']+)["']/i.exec(html); let text = '', meta = {};
  if (st) try { const d = JSON.parse(decode(st[1]))?.store?.page?.data, v = d?.tab_view; if (v?.wiki_tab?.content) { text = v.wiki_tab.content.replace(/\[\/?(ch|tab)\]/g, ''); meta = { t: d.tab?.song_name, by: d.tab?.artist_name, capo: +v.meta?.capo || 0 }; } } catch { /* fall through to the visible page */ }
  if (!text) { const pre = [...html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)].map((m) => strip(m[1])).filter((x) => x.length > 30); if (pre.length) text = pre.join('\n'); }
  const body = strip(html); let g = text && readText(text);
  if (!g) { // plain page: ignore menus such as "A B C D E F G"
    const ls = body.split('\n').filter((l) => { const k = l.trim().split(/\s+/); return !(k.length === 1 && k[0].length === 1) && !/^\s*A\s+B\s+C\s+D\b/.test(l); }); g = readText(ls.join('\n')); if (g?.c && g.c.split(/[\s:]+/).length < 6) g = null;
  }
  if (!g) return null; const ti = titleOf(html), cap = /\bcapo\w*\D{0,20}(\d{1,2})/i.exec(text ? strip(html.replace(/</g, ' <')) : '');
  const capo = Math.min(11, Math.max(0, meta.capo || g.capo || (cap ? +cap[1] : 0)));
  const o = { kind: 'guitar', inst: 'guitar', beats: g.beats, bpm: g.bpm, t: clean(meta.t || ti.t || g.t), by: clean(meta.by || ti.by || g.by) }; if (capo) o.capo = capo;
  if (g.tab) o.tab = { len: g.tab.len, ev: g.tab.ev.slice(0, 6000) }; else { o.c = g.c.slice(0, 20000); o.st = g.st; o.barred = g.barred; } return o;
}
export async function song(raw, opt) {
  const m = /https?:\/\/[^\s"'<>]+/i.exec(String(raw || '').slice(0, 2000)); if (!m) throw oops('bad', 400);
  let host = ''; try { host = new URL(m[0]).hostname; } catch { throw oops('bad', 400); } if (VIDEO.test(host)) throw oops('video');
  const p = await get(m[0], opt), f = asFile(p); if (f) return f; if (p.type && !/html|text|xml/.test(p.type)) throw oops('empty');
  const html = p.bytes.toString('utf8'); if (/<title>\s*(just a moment|attention required|access denied|are you a robot)/i.test(html)) throw oops('blocked');
  if (/text\/plain/.test(p.type)) { const g = readText(html); if (g) { const { t, by, ...r } = g; return { kind: 'guitar', ...r, t: clean(t), by: clean(by) }; } throw oops('empty'); }
  const g = readHtml(html); if (g) return g;
  // a page that offers the score as a file: take the most exact kind on it
  const links = [...html.matchAll(/href=["']([^"'#]+)["']/gi)].map((x) => { try { return new URL(decode(x[1]), p.url).href; } catch { return ''; } });
  for (const [rx] of FILES) { const l = links.find((x) => { try { return rx.test(new URL(x).pathname) && !/sitemap|rss|feed/i.test(x); } catch { return false; } }); if (l) { const q = asFile(await get(l, opt)); if (q) return q; } }
  throw oops('empty');
}
