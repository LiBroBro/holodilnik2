const BASE = 'https://www.themealdb.com/api/json/v1/1';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=300',
};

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

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

  const query = event.queryStringParameters || {};
  const path = pathFor(query);
  const url = BASE + path;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) {
    return { statusCode: 200, headers: Object.assign({}, CORS, { 'X-Cache': 'HIT' }), body: JSON.stringify(hit.data) };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    clearTimeout(timer);
    if (!response.ok) {
      return { statusCode: response.status, headers: CORS, body: JSON.stringify({ error: 'Upstream ' + response.status, meals: null }) };
    }
    const data = await response.json();
    cache.set(url, { at: Date.now(), data });
    return { statusCode: 200, headers: Object.assign({}, CORS, { 'X-Cache': 'MISS' }), body: JSON.stringify(data) };
  } catch (e) {
    return { statusCode: 502, headers: CORS, body: JSON.stringify({ error: 'Не удалось получить данные: ' + String(e.message || e), meals: null }) };
  }
};