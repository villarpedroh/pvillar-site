// POST { page: base64 jpeg, time, key, code } -> the bars printed on that page.
// Uses ANTHROPIC_API_KEY and ACCESS_CODE from the Vercel project's settings; stays off without both.
import { timingSafeEqual, createHash } from 'node:crypto';
import { route } from '../lib/web.mjs';
import { oops } from '../lib/get.mjs';
import { ASK } from '../lib/ask.js';
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
export async function page(b, { env = process.env, fetcher = fetch } = {}) {
  if (!env.ANTHROPIC_API_KEY || !env.ACCESS_CODE || !same(String(b.code || ''), env.ACCESS_CODE)) throw oops('code', 401);
  const img = String(b.page || ''); if (img.length < 100 || img.length > 4_200_000 || !/^[A-Za-z0-9+/]+=*$/.test(img)) throw oops('bad', 400);
  const time = /^\d{1,2},\d{1,2}$/.test(b.time) ? b.time : '4,4', key = /^-?\d$/.test(b.key) ? b.key : '0';
  const r = await fetcher('https://api.anthropic.com/v1/messages', { method: 'POST', signal: AbortSignal.timeout(280000), headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: env.ANTHROPIC_MODEL || 'claude-sonnet-5-6', max_tokens: 16000, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img } }, { type: 'text', text: ASK.replace('CTX_TIME', time).replace('CTX_KEY', key) }] }] }) });
  const d = await r.json().catch(() => ({})); if (!r.ok) { console.error('[page]', r.status, d?.error?.type); throw oops('open', 502); }
  const t = (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(''), j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); if (!Array.isArray(j.bars)) throw oops('open'); return j;
}
export const config = { maxDuration: 300 };
export default route(30, (b) => page(b));
