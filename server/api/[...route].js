import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
const db = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } }) : null;
const TTL = Number(process.env.SESSION_TTL_MS || 60000);
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Content-Type': 'application/json; charset=utf-8' };
const send = (res, st, d) => { Object.keys(CORS).forEach((k) => res.setHeader(k, CORS[k])); res.status(st).json(d); };
const fail = (res, st, code, message, extra) => send(res, st, Object.assign({ ok: false, code, message }, extra || {}));
const hash = (p) => { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(String(p), salt, 64).toString('hex'); };
const verify = (p, stored) => { try { const [salt, h] = String(stored || '').split(':'); if (!salt || !h) return false; return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(crypto.scryptSync(String(p), salt, 64).toString('hex')); } catch (e) { return false; } };
const token = () => crypto.randomBytes(32).toString('hex');
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
const routeOf = (req) => Array.isArray(req.query.route) ? req.query.route.join('/') : String(req.url || '').split('?')[0].replace(/^\/?api\/?/, '').replace(/^\/+|\/+$/g, '');
const bodyOf = (req) => { if (!req.body) return {}; if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } } return req.body; };
const tokenOf = (req) => { const h = req.headers.authorization || req.headers.Authorization; if (h && String(h).startsWith('Bearer ')) return String(h).slice(7); return String(bodyOf(req).token || ''); };
const pubUser = (u) => ({ id: u.id, email: u.email, name: u.name });
const pubSession = (s) => ({ id: s.id, deviceId: s.device_id, deviceName: s.device_name, createdAt: s.created_at, lastSeenAt: s.last_seen_at, isActive: s.is_active });
const pubRecipe = (r) => ({ id: r.id, title: r.title, emoji: r.emoji, category: r.category, minutes: r.minutes, ingredients: r.ingredients || [], steps: r.steps || [], notes: r.notes || '', favorite: !!r.favorite, position: r.position });
async function revoke(id, reason) { await db.from('app_sessions').update({ is_active: false, revoked_at: new Date().toISOString(), revoke_reason: reason }).eq('id', id); }
async function auth(req) {
  const t = tokenOf(req);
  if (!t) return { error: { status: 401, code: 'NO_TOKEN', message: 'Требуется вход' } };
  const { data: s } = await db.from('app_sessions').select('*').eq('token', t).maybeSingle();
  if (!s) return { error: { status: 401, code: 'NO_SESSION', message: 'Сессия не найдена' } };
  if (!s.is_active) return { error: { status: 409, code: 'SESSION_REVOKED', message: 'Вход выполнен на другом устройстве', extra: { reason: s.revoke_reason } } };
  await db.from('app_sessions').update({ last_seen_at: new Date().toISOString() }).eq('id', s.id);
  const { data: u } = await db.from('app_users').select('*').eq('id', s.user_id).maybeSingle();
  return { session: s, user: u };
}
async function newSession(user, deviceId, deviceName) {
  const now = new Date().toISOString();
  const { data, error } = await db.from('app_sessions').insert({ user_id: user.id, token: token(), device_id: deviceId, device_name: deviceName, is_active: true, created_at: now, last_seen_at: now }).select('*').single();
  if (error) throw error; return data;
}
const SEED = [
  { title: 'Омлет с сыром и томатами', emoji: '🍳', category: 'Завтрак', minutes: 15, ingredients: ['яйца', 'сыр', 'помидоры', 'масло'], steps: ['Взбейте яйца.', 'Обжарьте помидоры.', 'Влейте яйца, посыпьте сыром.'], favorite: true, position: 0 },
  { title: 'Паста с томатами', emoji: '🍝', category: 'Ужин', minutes: 25, ingredients: ['макароны', 'помидоры', 'чеснок', 'сыр'], steps: ['Отварите пасту.', 'Обжарьте чеснок с томатами.', 'Смешайте.'], position: 1 },
];
export default async function handler(req, res) {
  if (req.method === 'OPTIONS') { Object.keys(CORS).forEach((k) => res.setHeader(k, CORS[k])); res.status(204).end(); return; }
  if (!db) return fail(res, 500, 'NO_DB', 'Сервер не настроен');
  const route = routeOf(req); const method = req.method; const body = bodyOf(req);
  try {
    if (route === 'health') { const { error } = await db.from('app_users').select('id').limit(1); return send(res, 200, { ok: !error, db: error ? 'down' : 'up' }); }
    if (route === 'auth/register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase(); const password = String(body.password || ''); const name = String(body.name || '').trim() || email.split('@')[0];
      if (!emailOk(email)) return fail(res, 400, 'BAD_EMAIL', 'Некорректная почта');
      if (password.length < 8) return fail(res, 400, 'BAD_PASSWORD', 'Пароль минимум 8 символов');
      const { data: exists } = await db.from('app_users').select('id').eq('email', email).maybeSingle();
      if (exists) return fail(res, 409, 'EMAIL_TAKEN', 'Аккаунт с такой почтой уже существует');
      const { data: user, error } = await db.from('app_users').insert({ email, password_hash: hash(password), name }).select('*').single();
      if (error) return fail(res, 500, 'DB_ERROR', error.message);
      await db.from('app_recipes').insert(SEED.map((r) => Object.assign({}, r, { user_id: user.id })));
      await db.from('app_notes').insert([{ user_id: user.id, title: 'Купить на неделю', body: 'Яйца, молоко, зелень' }]);
      await db.from('app_fridge').upsert({ user_id: user.id, products: ['eggs', 'cheese', 'tomato', 'milk', 'butter', 'flour', 'oil', 'onion', 'garlic', 'potato', 'chicken', 'pasta'] });
      const s = await newSession(user, String(body.deviceId || 'dev'), String(body.deviceName || 'Устройство'));
      return send(res, 201, { ok: true, token: s.token, user: pubUser(user), session: pubSession(s) });
    }
    if (route === 'auth/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const { data: user } = await db.from('app_users').select('*').eq('email', email).maybeSingle();
      if (!user || !verify(String(body.password || ''), user.password_hash)) return fail(res, 401, 'BAD_CREDENTIALS', 'Неверная почта или пароль');
      const { data: active } = await db.from('app_sessions').select('*').eq('user_id', user.id).eq('is_active', true).maybeSingle();
      if (active) {
        const stale = Date.now() - new Date(active.last_seen_at).getTime() > TTL;
        const same = body.deviceId && active.device_id === body.deviceId;
        if (!stale && !same && body.force !== true) return fail(res, 409, 'ACCOUNT_BUSY', 'Аккаунт используется на другом устройстве', { device: { name: active.device_name, lastSeenAt: active.last_seen_at }, canForce: true });
        await revoke(active.id, same ? 'relogin' : body.force ? 'forced' : 'expired');
      }
      const s = await newSession(user, String(body.deviceId || 'dev'), String(body.deviceName || 'Устройство'));
      return send(res, 200, { ok: true, token: s.token, user: pubUser(user), session: pubSession(s) });
    }
    if (route === 'auth/heartbeat' && method === 'POST') {
      const { data: s } = await db.from('app_sessions').select('*').eq('token', tokenOf(req)).maybeSingle();
      if (!s) return fail(res, 401, 'NO_SESSION', 'Сессия не найдена');
      if (!s.is_active) return fail(res, 409, 'SESSION_REVOKED', 'Вход выполнен на другом устройстве', { reason: s.revoke_reason });
      const now = new Date().toISOString();
      await db.from('app_sessions').update({ last_seen_at: now }).eq('id', s.id);
      const { data: u } = await db.from('app_users').select('*').eq('id', s.user_id).maybeSingle();
      return send(res, 200, { ok: true, user: u ? pubUser(u) : null, session: pubSession(Object.assign({}, s, { last_seen_at: now })) });
    }
    if (route === 'auth/logout' && method === 'POST') {
      const { data: s } = await db.from('app_sessions').select('*').eq('token', tokenOf(req)).maybeSingle();
      if (s && s.is_active) await revoke(s.id, 'logout');
      return send(res, 200, { ok: true });
    }
    const a = await auth(req);
    if (a.error) return fail(res, a.error.status, a.error.code, a.error.message, a.error.extra);
    if (route === 'recipes' && method === 'GET') { const { data } = await db.from('app_recipes').select('*').eq('user_id', a.user.id).order('position'); return send(res, 200, { ok: true, items: (data || []).map(pubRecipe) }); }
    if (route === 'recipes' && method === 'POST') {
      const { data, error } = await db.from('app_recipes').insert({ user_id: a.user.id, title: String(body.title || 'Рецепт'), emoji: body.emoji || '🍽️', category: body.category || 'Ужин', minutes: Number(body.minutes) || 20, ingredients: body.ingredients || [], steps: body.steps || [], notes: body.notes || '', favorite: !!body.favorite, position: Number(body.position) || 0 }).select('*').single();
      if (error) return fail(res, 500, 'DB_ERROR', error.message);
      return send(res, 201, { ok: true, item: pubRecipe(data) });
    }
    if (route.startsWith('recipes/') && method === 'PATCH') {
      const id = route.split('/')[1]; const patch = { updated_at: new Date().toISOString() };
      ['title', 'emoji', 'category', 'notes'].forEach((k) => { if (body[k] != null) patch[k] = String(body[k]); });
      if (body.minutes != null) patch.minutes = Number(body.minutes);
      if (Array.isArray(body.ingredients)) patch.ingredients = body.ingredients;
      if (Array.isArray(body.steps)) patch.steps = body.steps;
      if (body.favorite != null) patch.favorite = !!body.favorite;
      const { data } = await db.from('app_recipes').update(patch).eq('id', id).eq('user_id', a.user.id).select('*').single();
      return send(res, 200, { ok: true, item: pubRecipe(data) });
    }
    if (route.startsWith('recipes/') && method === 'DELETE') { await db.from('app_recipes').delete().eq('id', route.split('/')[1]).eq('user_id', a.user.id); return send(res, 200, { ok: true }); }
    if (route === 'fridge' && method === 'GET') { const { data } = await db.from('app_fridge').select('*').eq('user_id', a.user.id).maybeSingle(); return send(res, 200, { ok: true, products: (data && data.products) || [] }); }
    if (route === 'fridge' && method === 'PUT') { const { data } = await db.from('app_fridge').upsert({ user_id: a.user.id, products: body.products || [], updated_at: new Date().toISOString() }).select('*').single(); return send(res, 200, { ok: true, products: data.products }); }
    return fail(res, 404, 'NO_ROUTE', 'Неизвестный маршрут');
  } catch (e) {
    if (String(e.message || '').indexOf('app_sessions_one_active') !== -1) return fail(res, 409, 'ACCOUNT_BUSY', 'Аккаунт используется на другом устройстве');
    return fail(res, 500, 'SERVER_ERROR', String(e.message || e));
  }
}
