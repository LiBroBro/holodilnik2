export const BACKEND = (() => {
  const raw = String(process.env.EXPO_PUBLIC_BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '';
  return /\/api$/.test(raw) ? raw : raw + '/api';
})();

export const HEARTBEAT_MS = 20000;

export async function server(path, options = {}) {
  if (!BACKEND) throw Object.assign(new Error('Сервер не подключён'), { code: 'NO_SERVER' });
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
  try {
    const headers = { Accept: 'application/json' };
    if (options.body) headers['Content-Type'] = 'application/json';
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    const res = await fetch(BACKEND + path, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller ? controller.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) throw Object.assign(new Error((data && data.message) || 'Сервер недоступен'), { code: (data && data.code) || 'HTTP', status: res.status, payload: data });
    return data || {};
  } catch (e) {
    if (timer) clearTimeout(timer);
    if (e.code) throw e;
    throw Object.assign(new Error('Нет соединения с сервером'), { code: 'NETWORK' });
  }
}
