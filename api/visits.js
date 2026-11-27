// Footfall counter for the site footer.
// GET /api/visits        -> current count
// GET /api/visits?hit=1  -> adds one visit, returns the new count
// The count is stored by the free Abacus counter service (abacus.jasoncameron.dev);
// visitors' browsers only ever talk to this function, never to the service directly.
const BASE = 'https://abacus.jasoncameron.dev';
const KEY = 'bfcreatives-com/site-visits';

module.exports = async (req, res) => {
  const hit = req.query && req.query.hit === '1';
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await fetch(`${BASE}/${hit ? 'hit' : 'get'}/${KEY}`, { headers: { 'User-Agent': 'bfcreatives-footfall' } });
    if (r.status === 404 && !hit) return res.status(200).json({ visits: 0 });
    if (!r.ok) throw new Error('counter responded ' + r.status);
    const data = await r.json();
    const visits = Number(data.value);
    if (!Number.isFinite(visits)) throw new Error('bad counter value');
    return res.status(200).json({ visits });
  } catch (e) {
    return res.status(502).json({ error: 'counter unavailable' });
  }
};
