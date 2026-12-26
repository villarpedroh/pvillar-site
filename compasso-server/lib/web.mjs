// What every route shares: who may call, how often, and how errors are said.
const OK = /^https:\/\/(www\.)?pvillar\.com$/, LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
export const route = (limit, work) => { const seen = new Map(); return async (req, res) => {
  const o = String(req.headers.origin || ''); res.setHeader('Vary', 'Origin'); res.setHeader('Cache-Control', 'no-store');
  if (!OK.test(o) && !(LOCAL.test(o) && !process.env.VERCEL)) return res.status(403).json({ error: 'origin' }); res.setHeader('Access-Control-Allow-Origin', o);
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'POST'); res.setHeader('Access-Control-Allow-Headers', 'content-type'); res.setHeader('Access-Control-Max-Age', '86400'); return res.status(204).end(); }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const ip = String(req.headers['x-real-ip'] || 'x'), now = Date.now(), a = (seen.get(ip) || []).filter((t) => now - t < 6e5); a.push(now); if (seen.size > 5000) seen.clear(); seen.set(ip, a); if (a.length > limit) return res.status(429).json({ error: 'busy' });
  try { return res.status(200).json(await work(typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {})); }
  catch (e) { if (!e.error) console.error('[compasso]', e.name, e.message); return res.status(e.status || 422).json({ error: e.error || 'open' }); }
}; };
