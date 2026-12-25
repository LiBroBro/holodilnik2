const BASE = 'https://www.themealdb.com/api/json/v1/1';
const cache = new Map();
const TTL = 5 * 60 * 1000;

function pathFor(query) {
  const action = String(query.action || '').toLowerCase();
  if (action === 'lookup' || query.i) return '/lookup.php?i=' + encodeURIComponent(query.i || query.id || '52772');
  if (action === 'filter' && query.ingredient) return '/filter.php?i=' + encodeURIComponent(query.ingredient);
  if (action === 'category' || query.c) return '/filter.php?c=' + encodeURIComponent(query.c || query.category || 'Seafood');
  if (action === 'random') return '/random.php';
  if (action === 'categories') return '/categories.php';
  if (action === 'ingredients') return '/list.php?i=list';
  return '/search.php?s=' + encodeURIComponent(query.s || query.q || 'chicken');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'public, max-age=300');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  const url = BASE + pathFor(req.query || {});
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) {
    res.setHeader('X-Cache', 'HIT');
    res.status(200).json(hit.data);
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const upstream = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    clearTimeout(timer);
    if (!upstream.ok) { res.status(upstream.status).json({ error: 'Upstream ' + upstream.status, meals: null }); return; }
    const data = await upstream.json();
    cache.set(url, { at: Date.now(), data });
    res.setHeader('X-Cache', 'MISS');
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: 'Не удалось получить данные: ' + String(e.message || e), meals: null });
  }
}