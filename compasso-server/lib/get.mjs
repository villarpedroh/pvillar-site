// Opens a public web address on the user's behalf. Never reaches private networks,
// says honestly who it is, and gives up politely when a site says no.
import { lookup } from 'node:dns/promises';
import net from 'node:net';
export const oops = (error, status = 422) => Object.assign(new Error(error), { error, status });
const v4 = (ip) => { const [a, b] = ip.split('.').map(Number); return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || b === 0)) || (a === 198 && (b === 18 || b === 19)) || a >= 224; };
export function isPrivate(ip) {
  if (net.isIPv4(ip)) return v4(ip); if (!net.isIPv6(ip)) return true; const s = ip.toLowerCase(), m = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  return m ? v4(m[1]) : !/^[23]/.test(s) || s.startsWith('2001:db8') || s.startsWith('2002:') || /^2001:0{0,3}:/.test(s);
}
async function check(raw) {
  let u; try { u = new URL(raw); } catch { throw oops('bad', 400); }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !['80', '443'].includes(u.port))) throw oops('bad', 400);
  const h = u.hostname.replace(/^\[|\]$/g, ''), a = net.isIP(h) ? [{ address: h }] : await lookup(h, { all: true, verbatim: true }).catch(() => []);
  if (!a.length || a.some((x) => isPrivate(x.address))) throw oops('bad', 400); return u;
}
export async function get(raw, { fetcher = fetch, guard = check, max = 3_000_000 } = {}) {
  let url = await guard(raw); const signal = AbortSignal.timeout(15000);
  for (let hop = 0; hop < 6; hop++) {
    const r = await fetcher(url, { redirect: 'manual', signal, headers: { 'user-agent': 'Compasso/1.0 (personal music practice app; +https://www.pvillar.com/compasso/)', accept: 'text/html,application/xhtml+xml,application/xml,application/pdf,audio/midi,*/*;q=0.8', 'accept-language': 'en,pt;q=0.8' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = await guard(new URL(r.headers.get('location'), url).href); continue; }
    if ([401, 402, 403, 406, 429, 451, 503].includes(r.status)) throw oops('blocked'); if (!r.ok) throw oops('empty');
    const out = []; let n = 0; for await (const c of r.body) { n += c.length; if (n > max) throw oops('big'); out.push(c); }
    return { url, type: (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase(), bytes: Buffer.concat(out) };
  } throw oops('bad', 400);
}
