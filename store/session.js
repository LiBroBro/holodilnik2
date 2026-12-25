import { BACKEND, server } from '../api/server';

export async function validateSession(token) {
  if (!BACKEND) return { ok: false, reason: 'NO_SERVER' };
  if (!token) return { ok: false, reason: 'NO_TOKEN' };
  try {
    const data = await server('/auth/heartbeat', { method: 'POST', body: {}, token });
    return { ok: true, user: data.user || null };
  } catch (e) {
    return { ok: false, reason: e.code || 'NETWORK', message: e.message };
  }
}
