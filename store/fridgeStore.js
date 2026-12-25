import React, { useEffect, useMemo, useReducer, useRef } from 'react';
import { arr } from '../constants/helpers';
import { disk } from './storage';
import { BACKEND, HEARTBEAT_MS, server } from '../api/server';
import { INITIAL, reducer, Ctx, navigationRef, DEVICE_ID, DEVICE_NAME } from './appState';
import { validateSession } from './session';

const KEY = 'kitchen.v7';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const stateRef = useRef(state); stateRef.current = state;

  useEffect(() => {
    let alive = true;
    (async () => {
      let payload = {};
      try { const raw = await disk.get(KEY); if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') payload = p; } } catch (e) {}
      if (!alive) return;
      if (payload.user && !payload.token) payload = Object.assign({}, payload, { user: null, token: null, myRecipes: [] });
      dispatch({ type: 'HYDRATE', payload });
      if (payload.token && BACKEND) {
        const res = await validateSession(payload.token);
        if (!alive) return;
        if (res.ok) dispatch({ type: 'SESSION_OK', user: res.user });
        else {
          dispatch({ type: 'SESSION_INVALID' });
          if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Register' }] });
        }
      } else dispatch({ type: 'SESSION_INVALID' });
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    const t = setTimeout(() => {
      disk.set(KEY, JSON.stringify({ user: state.user, token: state.token, selected: state.selected, favorites: state.favorites, notes: state.notes, myRecipes: state.myRecipes, remind: state.remind }));
    }, 150);
    return () => clearTimeout(t);
  }, [state.ready, state.user, state.token, state.selected, state.favorites, state.notes, state.myRecipes, state.remind]);

  useEffect(() => {
    if (!state.ready || !state.token || !BACKEND) return undefined;
    let stopped = false;
    const beat = async () => {
      try { await server('/auth/heartbeat', { method: 'POST', body: {}, token: stateRef.current.token }); if (!stopped) dispatch({ type: 'ONLINE', v: true }); }
      catch (e) {
        if (stopped) return;
        if (e.code === 'SESSION_REVOKED' || e.code === 'NO_SESSION' || e.status === 401) {
          dispatch({ type: 'KICKED', reason: (e.payload && e.payload.reason) || 'revoked' });
          if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
        } else dispatch({ type: 'ONLINE', v: false });
      }
    };
    beat();
    const timer = setInterval(beat, HEARTBEAT_MS);
    return () => { stopped = true; clearInterval(timer); };
  }, [state.ready, state.token]);

  const actions = useMemo(() => ({
    async login(email, password, force) {
      if (!BACKEND) return { ok: false, message: 'Сервер не настроен' };
      try {
        const data = await server('/auth/login', { method: 'POST', body: { email, password, deviceId: DEVICE_ID, deviceName: DEVICE_NAME, force: force === true } });
        if (!data.token) return { ok: false, message: 'Сервер не выдал сессию' };
        dispatch({ type: 'LOGIN', user: data.user, token: data.token });
        return { ok: true };
      } catch (e) {
        if (e.code === 'ACCOUNT_BUSY') return { ok: false, busy: e.payload || {} };
        return { ok: false, message: e.code === 'NETWORK' ? 'Нет соединения с сервером. Проверьте интернет.' : e.message };
      }
    },
    async register(name, email, password) {
      if (!BACKEND) return { ok: false, message: 'Сервер не настроен' };
      try {
        const data = await server('/auth/register', { method: 'POST', body: { name, email, password, deviceId: DEVICE_ID, deviceName: DEVICE_NAME } });
        if (!data.token) return { ok: false, message: 'Сервер не создал аккаунт' };
        dispatch({ type: 'LOGIN', user: data.user, token: data.token });
        return { ok: true };
      } catch (e) {
        return { ok: false, message: e.code === 'NETWORK' ? 'Нет соединения. Регистрация невозможна офлайн.' : e.message };
      }
    },
    async logout() {
      const token = stateRef.current.token;
      dispatch({ type: 'LOGOUT' });
      if (navigationRef.isReady()) {
        try { navigationRef.reset({ index: 0, routes: [{ name: 'Register' }] }); }
        catch (e) { try { navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] }); } catch (e2) {} }
      }
      if (token && BACKEND) server('/auth/logout', { method: 'POST', body: {}, token }).catch(() => {});
    },
    dismissKicked() { dispatch({ type: 'KICKED', reason: null }); },
    setName: (name) => dispatch({ type: 'NAME', name }),
    toggle: (id) => dispatch({ type: 'TOGGLE', id }),
    clearProducts: () => dispatch({ type: 'CLEAR_PRODUCTS' }),
    consume: (ids) => dispatch({ type: 'CONSUME', ids }),
    fav: (id) => dispatch({ type: 'FAV', id }),
    addNote: (title, text) => dispatch({ type: 'NOTE_ADD', title, text }),
    updNote: (note) => dispatch({ type: 'NOTE_UPD', note }),
    delNote: (id) => dispatch({ type: 'NOTE_DEL', id }),
    setRemind: (v) => dispatch({ type: 'REMIND', v }),
    async loadMyRecipes() { const token = stateRef.current.token; if (!token || !BACKEND) return; try { const data = await server('/recipes', { token }); dispatch({ type: 'RECIPES', items: arr(data.items) }); } catch (e) { dispatch({ type: 'ONLINE', v: false }); } },
    async createRecipe(payload) {
      const token = stateRef.current.token; const temp = Object.assign({ id: 'tmp-' + Date.now() }, payload);
      dispatch({ type: 'RECIPE_ADD', item: temp });
      if (!token || !BACKEND) return temp;
      dispatch({ type: 'BUSY', id: temp.id, v: true });
      try { const data = await server('/recipes', { method: 'POST', body: payload, token }); dispatch({ type: 'RECIPE_DEL', id: temp.id }); dispatch({ type: 'RECIPE_ADD', item: data.item }); return data.item; }
      catch (e) { dispatch({ type: 'ONLINE', v: false }); return temp; }
      finally { dispatch({ type: 'BUSY', id: temp.id, v: false }); }
    },
    async updateRecipe(id, patch) {
      const snapshot = stateRef.current.myRecipes;
      dispatch({ type: 'RECIPE_UPD', item: Object.assign({}, snapshot.find((r) => r.id === id), patch) });
      const token = stateRef.current.token; if (!token || !BACKEND || String(id).indexOf('tmp-') === 0) return true;
      dispatch({ type: 'BUSY', id, v: true });
      try { await server('/recipes/' + id, { method: 'PATCH', body: patch, token }); return true; }
      catch (e) { dispatch({ type: 'RECIPES_SET', items: snapshot }); dispatch({ type: 'ONLINE', v: false }); return false; }
      finally { dispatch({ type: 'BUSY', id, v: false }); }
    },
    async deleteRecipe(id) {
      const snapshot = stateRef.current.myRecipes; dispatch({ type: 'RECIPE_DEL', id });
      const token = stateRef.current.token; if (!token || !BACKEND || String(id).indexOf('tmp-') === 0) return snapshot;
      try { await server('/recipes/' + id, { method: 'DELETE', token }); } catch (e) { dispatch({ type: 'RECIPES_SET', items: snapshot }); dispatch({ type: 'ONLINE', v: false }); }
      return snapshot;
    },
    restoreRecipes: (items) => dispatch({ type: 'RECIPES_SET', items }),
  }), []);

  const value = useMemo(() => Object.assign({}, state, actions), [state, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
