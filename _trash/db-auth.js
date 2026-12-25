const fs = require('fs');
const path = require('path');
const root = __dirname;
const changed = {};
const backup = (rel) => { const p = path.join(root, rel); if (fs.existsSync(p)) changed[rel] = fs.readFileSync(p, 'utf8'); };
const write = (rel, content) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content, 'utf8'); console.log('written  ' + rel); };
const read = (rel) => { const p = path.join(root, rel); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; };

['constants/theme.js', 'store/appState.js', 'store/fridgeStore.js', 'screens/RegisterScreen.js', 'screens/LoginScreen.js', 'screens/ServerSetupScreen.js', 'navigation/RootNavigator.js', 'components/ui.js'].forEach(backup);
fs.readdirSync(path.join(root, 'screens')).filter((f) => f.endsWith('.js')).forEach((f) => backup('screens/' + f));

const theme = read('constants/theme.js');
if (theme && !/export\s*\{[^}]*\bC\b/.test(theme)) write('constants/theme.js', theme + "\nexport { C, colors } from './colors';\n");

const addStyles = (rel) => {
  const src = read(rel);
  if (!src || src.includes("from '../constants/styles'")) return;
  const lines = src.split('\n');
  let last = -1;
  for (let i = 0; i < lines.length; i += 1) if (/^import\s/.test(lines[i])) last = i;
  if (last === -1) return;
  lines.splice(last + 1, 0, "import { s } from '../constants/styles';");
  write(rel, lines.join('\n'));
};
fs.readdirSync(path.join(root, 'screens')).filter((f) => f.endsWith('.js')).forEach((f) => addStyles('screens/' + f));
addStyles('components/ui.js');

const dupJs = path.join(root, 'screens', 'UIKitScreen.js');
const dupJsx = path.join(root, 'screens', 'UIKitScreen.jsx');
if (fs.existsSync(dupJs) && fs.existsSync(dupJsx)) { fs.unlinkSync(dupJsx); console.log('removed  screens/UIKitScreen.jsx (дубликат)'); }

write('store/appState.js', `import { createContext, useContext } from 'react';
import { createNavigationContainerRef } from '@react-navigation/native';
import { Platform } from 'react-native';
import { arr } from '../constants/helpers';

export const DEVICE_ID = 'dev-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const DEVICE_NAME = (Platform.OS === 'android' ? 'Android' : Platform.OS === 'ios' ? 'iPhone' : 'Веб') + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

export const INITIAL = { ready: false, user: null, token: null, selected: [], favorites: [], notes: [], myRecipes: [], remind: true, online: true, syncedAt: 0, kicked: null, busyIds: [] };

export function reducer(s, a) {
  switch (a.type) {
    case 'HYDRATE': return Object.assign({}, s, a.payload, { ready: true });
    case 'LOGIN': return Object.assign({}, s, { user: a.user, token: a.token, kicked: null, online: true });
    case 'LOGOUT': return Object.assign({}, s, { user: null, token: null, myRecipes: [], notes: [], selected: [], syncedAt: 0 });
    case 'KICKED': return Object.assign({}, s, { user: null, token: null, kicked: a.reason || 'revoked', myRecipes: [] });
    case 'NAME': return Object.assign({}, s, { user: s.user ? Object.assign({}, s.user, { name: a.name }) : s.user });
    case 'TOGGLE': return Object.assign({}, s, { selected: s.selected.includes(a.id) ? s.selected.filter((x) => x !== a.id) : s.selected.concat(a.id) });
    case 'CLEAR_PRODUCTS': return Object.assign({}, s, { selected: [] });
    case 'CONSUME': return Object.assign({}, s, { selected: s.selected.filter((x) => !arr(a.ids).includes(x)) });
    case 'FAV': return Object.assign({}, s, { favorites: s.favorites.includes(a.id) ? s.favorites.filter((x) => x !== a.id) : [a.id].concat(s.favorites) });
    case 'NOTE_ADD': return Object.assign({}, s, { notes: [{ id: 'n' + Date.now(), title: a.title, text: a.text }].concat(s.notes) });
    case 'NOTE_UPD': return Object.assign({}, s, { notes: s.notes.map((n) => (n.id === a.note.id ? a.note : n)) });
    case 'NOTE_DEL': return Object.assign({}, s, { notes: s.notes.filter((n) => n.id !== a.id) });
    case 'RECIPES': return Object.assign({}, s, { myRecipes: a.items, syncedAt: Date.now(), online: true });
    case 'RECIPE_ADD': return Object.assign({}, s, { myRecipes: s.myRecipes.concat([a.item]) });
    case 'RECIPE_UPD': return Object.assign({}, s, { myRecipes: s.myRecipes.map((r) => (r.id === a.item.id ? a.item : r)) });
    case 'RECIPE_DEL': return Object.assign({}, s, { myRecipes: s.myRecipes.filter((r) => r.id !== a.id) });
    case 'RECIPES_SET': return Object.assign({}, s, { myRecipes: a.items });
    case 'REMIND': return Object.assign({}, s, { remind: !!a.v });
    case 'ONLINE': return Object.assign({}, s, { online: !!a.v });
    case 'BUSY': return Object.assign({}, s, { busyIds: a.v ? s.busyIds.concat([a.id]) : s.busyIds.filter((x) => x !== a.id) });
    default: return s;
  }
}
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const navigationRef = createNavigationContainerRef();
`);

write('store/fridgeStore.js', `import React, { useEffect, useMemo, useReducer, useRef } from 'react';
import { arr } from '../constants/helpers';
import { disk } from './storage';
import { BACKEND, HEARTBEAT_MS, server } from '../api/server';
import { INITIAL, reducer, Ctx, navigationRef, DEVICE_ID, DEVICE_NAME } from './appState';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const stateRef = useRef(state); stateRef.current = state;

  useEffect(() => {
    let alive = true;
    (async () => {
      let payload = {};
      try { const raw = await disk.get('kitchen.v5'); if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') payload = p; } } catch (e) {}
      if (alive) dispatch({ type: 'HYDRATE', payload });
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    const t = setTimeout(() => { disk.set('kitchen.v5', JSON.stringify({ user: state.user, token: state.token, selected: state.selected, favorites: state.favorites, notes: state.notes, myRecipes: state.myRecipes, remind: state.remind })); }, 150);
    return () => clearTimeout(t);
  }, [state.ready, state.user, state.token, state.selected, state.favorites, state.notes, state.myRecipes, state.remind]);

  useEffect(() => {
    if (!state.ready || !state.token || !BACKEND) return undefined;
    let stopped = false;
    const beat = async () => {
      try { await server('/auth/heartbeat', { method: 'POST', body: {}, token: stateRef.current.token }); if (!stopped) dispatch({ type: 'ONLINE', v: true }); }
      catch (e) {
        if (stopped) return;
        if (e.code === 'SESSION_REVOKED' || e.code === 'NO_SESSION' || e.status === 401) { dispatch({ type: 'KICKED', reason: (e.payload && e.payload.reason) || 'revoked' }); if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] }); }
        else dispatch({ type: 'ONLINE', v: false });
      }
    };
    beat();
    const timer = setInterval(beat, HEARTBEAT_MS);
    return () => { stopped = true; clearInterval(timer); };
  }, [state.ready, state.token]);

  const actions = useMemo(() => ({
    async login(email, password, force) {
      try {
        const data = await server('/auth/login', { method: 'POST', body: { email, password, deviceId: DEVICE_ID, deviceName: DEVICE_NAME, force: force === true } });
        dispatch({ type: 'LOGIN', user: data.user, token: data.token });
        return { ok: true };
      } catch (e) {
        if (e.code === 'ACCOUNT_BUSY') return { ok: false, busy: e.payload || {} };
        return { ok: false, message: e.code === 'NO_SERVER' ? 'Сервер не настроен' : e.code === 'NETWORK' ? 'Нет соединения с сервером. Проверьте интернет.' : e.message };
      }
    },
    async register(name, email, password) {
      try {
        const data = await server('/auth/register', { method: 'POST', body: { name, email, password, deviceId: DEVICE_ID, deviceName: DEVICE_NAME } });
        dispatch({ type: 'LOGIN', user: data.user, token: data.token });
        return { ok: true };
      } catch (e) {
        return { ok: false, message: e.code === 'NO_SERVER' ? 'Сервер не настроен' : e.code === 'NETWORK' ? 'Нет соединения. Регистрация невозможна офлайн.' : e.message };
      }
    },
    async logout() {
      const token = stateRef.current.token;
      if (token && BACKEND) { try { await server('/auth/logout', { method: 'POST', body: {}, token }); } catch (e) {} }
      dispatch({ type: 'LOGOUT' });
      if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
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
`);

const SCREEN_HEAD = `import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card, Badge, Screen, Header } from '../components';
import { s } from '../constants/styles';
import { C, T, SP } from '../constants/theme';
import { isEmail } from '../constants/helpers';
import { useApp } from '../store/appState';
`;

write('screens/ServerSetupScreen.js', SCREEN_HEAD + `
export default function ServerSetupScreen() {
  return (
    <Screen background={C.MINT} scroll={false}>
      <Header step="НАСТРОЙКА" right={<Badge status="brand" />} />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.md }]}>Нужен сервер</Text>
        <Text style={[T.body, { color: C.TEXT, lineHeight: 22, marginBottom: SP.lg }]}>
          Регистрация обязательна: аккаунты сохраняются в базу данных. Укажите адрес backend в .env (EXPO_PUBLIC_BACKEND_URL) и перезапустите приложение.
        </Text>
        <Card tone="muted"><Text style={[T.caption, { color: C.MUTED, lineHeight: 18 }]}>Без сервера вход и регистрация недоступны — локальные аккаунты не создаются.</Text></Card>
      </View>
    </Screen>
  );
}
`);

write('screens/RegisterScreen.js', SCREEN_HEAD + `
export default function RegisterScreen({ navigation }) {
  const app = useApp();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pass, setPass] = useState('');
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false);
  const submit = async () => {
    const e = {};
    if (name.trim().length < 2) e.name = 'Минимум 2 символа';
    if (!isEmail(email)) e.email = 'Введите корректную почту';
    if (pass.length < 8) e.pass = 'Минимум 8 символов';
    setErr(e); if (Object.keys(e).length) return;
    setBusy(true);
    const res = await app.register(name.trim(), email.trim(), pass);
    setBusy(false);
    if (res.ok) navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    else setErr({ form: res.message || 'Не удалось создать аккаунт' });
  };
  return (
    <Screen footer={<Button title="Создать аккаунт" loading={busy} rightIcon="arrow-forward" spread fullWidth onPress={submit} />}>
      <Header step="РЕГИСТРАЦИЯ" right={<Badge status="brand" />} />
      <Card tone="green" style={{ marginBottom: SP.lg }}>
        <Text style={[T.label, { color: C.GREEN_DEEP, marginBottom: 5 }]}>ОБЯЗАТЕЛЬНАЯ РЕГИСТРАЦИЯ</Text>
        <Text style={[T.medium, { color: C.TEXT, lineHeight: 20 }]}>Аккаунт сохраняется в базу данных. Без регистрации приложение не работает.</Text>
      </Card>
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>Создайте аккаунт</Text>
      <View style={{ marginTop: SP.xl }}>
        <Input label="Имя" value={name} onChangeText={setName} placeholder="Как к тебе обращаться" icon="person-outline" autoCapitalize="words" maxLength={32} error={err.name} />
        <Input label="Электронная почта" value={email} onChangeText={setEmail} placeholder="name@example.com" icon="mail-outline" keyboardType="email-address" error={err.email} />
        <Input label="Пароль" value={pass} onChangeText={setPass} placeholder="Минимум 8 символов" isPassword error={err.pass} />
      </View>
      {err.form ? <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT }}><Text style={[T.caption, { color: C.ERROR, lineHeight: 18 }]}>{err.form}</Text></Card> : null}
      <Text style={[T.caption, { color: C.MUTED, textAlign: 'center', marginTop: SP.md }]}>Уже есть аккаунт? <Text style={s.link} onPress={() => navigation.navigate('Login')}>Войти</Text></Text>
    </Screen>
  );
}
`);

write('screens/LoginScreen.js', SCREEN_HEAD + `
export default function LoginScreen({ navigation }) {
  const app = useApp();
  const [email, setEmail] = useState(''); const [pass, setPass] = useState('');
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [occupied, setOccupied] = useState(null);
  const submit = async (force) => {
    const e = {};
    if (!isEmail(email)) e.email = 'Введите корректную почту';
    if (!pass) e.pass = 'Введите пароль';
    setErr(e); if (Object.keys(e).length) return;
    setBusy(true);
    const res = await app.login(email.trim(), pass, force === true);
    setBusy(false);
    if (res.ok) { setOccupied(null); navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }); return; }
    if (res.busy) setOccupied(res.busy); else setErr({ form: res.message || 'Не удалось войти' });
  };
  return (
    <Screen footer={
      <View style={{ gap: SP.sm }}>
        <Button title={occupied ? 'Войти и закрыть другую сессию' : 'Войти'} loading={busy} variant={occupied ? 'danger' : 'primary'} rightIcon="arrow-forward" spread fullWidth onPress={() => submit(!!occupied)} />
        {occupied ? <Button title="Отмена" variant="ghost" fullWidth onPress={() => setOccupied(null)} /> : null}
      </View>
    }>
      <Header step="ВХОД" onBack={() => navigation.goBack()} />
      <Card tone="green" style={{ marginBottom: SP.lg }}>
        <Text style={[T.label, { color: C.GREEN_DEEP, marginBottom: 5 }]}>КУХНЯ ДОМА</Text>
        <Text style={[T.medium, { color: C.TEXT, lineHeight: 20 }]}>Аккаунт хранится в базе. Войдите, чтобы продолжить.</Text>
      </Card>
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>С возвращением!</Text>
      <View style={{ marginTop: SP.xl }}>
        <Input label="Электронная почта" value={email} onChangeText={setEmail} placeholder="name@example.com" icon="mail-outline" keyboardType="email-address" error={err.email} />
        <Input label="Пароль" value={pass} onChangeText={setPass} placeholder="Введи пароль" isPassword error={err.pass} />
      </View>
      {err.form ? <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT }}><Text style={[T.caption, { color: C.ERROR, lineHeight: 18 }]}>{err.form}</Text></Card> : null}
      {occupied ? (
        <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR, marginTop: SP.md }}>
          <View style={s.row}><Ionicons name="lock-closed" size={20} color={C.ERROR} /><Text style={[T.h3, { fontSize: 16, color: C.ERROR, flex: 1 }]}>Аккаунт занят</Text></View>
          <Text style={[T.body, { color: C.TEXT, lineHeight: 21, marginTop: SP.sm }]}>Вход выполнен на устройстве «{(occupied.device && occupied.device.name) || 'другом устройстве'}». Продолжить здесь и закрыть ту сессию?</Text>
        </Card>
      ) : null}
      <Text style={[T.caption, { color: C.MUTED, textAlign: 'center', marginTop: SP.xl }]}>Нет аккаунта? <Text style={s.link} onPress={() => navigation.navigate('Register')}>Зарегистрироваться</Text></Text>
    </Screen>
  );
}
`);

write('navigation/RootNavigator.js', `import React from 'react';
import { View, Pressable } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../constants/theme';
import { useApp } from '../store/appState';
import { BACKEND } from '../api/server';
import MainTabNavigator from './MainTabNavigator';
import ServerSetupScreen from '../screens/ServerSetupScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';
import MyRecipesScreen from '../screens/MyRecipesScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
export default function RootNavigator() {
  const app = useApp();
  if (!app.ready) return <View style={{ flex: 1, backgroundColor: C.MINT }} />;
  if (!BACKEND) return <ServerSetupScreen />;
  return (
    <Stack.Navigator
      initialRouteName={app.user ? 'MainTabs' : 'Register'}
      screenOptions={({ navigation }) => ({
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: C.BACKGROUND },
        headerStyle: { backgroundColor: C.BACKGROUND },
        headerShadowVisible: false,
        headerBackVisible: false,
        headerTitle: '',
        headerTitleStyle: { color: C.TEXT, fontSize: 17, fontWeight: '700' },
        headerLeft: () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Назад" hitSlop={12} onPress={() => { if (navigation.canGoBack()) navigation.goBack(); }}>
            <Ionicons name="arrow-back" size={26} color={C.PRIMARY} />
          </Pressable>
        ),
      })}
    >
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={({ route }) => ({ headerShown: true, headerTitle: route.params && route.params.title ? route.params.title : 'Рецепт' })} />
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} options={{ headerShown: true, headerTitle: 'Мои рецепты' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, headerTitle: 'Настройки' }} />
    </Stack.Navigator>
  );
}
`);

if (!fs.existsSync(path.join(root, 'server', 'schema.sql'))) {
  write('server/schema.sql', `create extension if not exists "pgcrypto";
create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null default 'Гость',
  created_at timestamptz not null default now()
);
create table if not exists app_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  token text not null unique,
  device_id text not null,
  device_name text not null default 'Устройство',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoke_reason text
);
create unique index if not exists app_sessions_one_active on app_sessions(user_id) where is_active;
create table if not exists app_recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  title text not null, emoji text not null default '🍽️', category text not null default 'Ужин',
  minutes int not null default 20, ingredients jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb, notes text not null default '',
  favorite boolean not null default false, position int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists app_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  title text not null, body text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists app_fridge (
  user_id uuid primary key references app_users(id) on delete cascade,
  products jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table app_users enable row level security;
alter table app_sessions enable row level security;
alter table app_recipes enable row level security;
alter table app_notes enable row level security;
alter table app_fridge enable row level security;
`);
}
if (!fs.existsSync(path.join(root, 'server', 'package.json'))) {
  write('server/package.json', JSON.stringify({ name: 'fridge-backend', version: '1.0.0', private: true, type: 'module', engines: { node: '>=20' }, dependencies: { '@supabase/supabase-js': '^2.45.4' } }, null, 2) + '\n');
}
if (!fs.existsSync(path.join(root, 'server', 'vercel.json'))) {
  write('server/vercel.json', JSON.stringify({ version: 2, functions: { 'api/[...route].js': { maxDuration: 30 } }, headers: [{ source: '/api/(.*)', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PATCH,DELETE,OPTIONS' }, { key: 'Access-Control-Allow-Headers', value: 'Content-Type,Authorization' }] }] }, null, 2) + '\n');
}
if (!fs.existsSync(path.join(root, 'server', 'api', '[...route].js'))) {
  write('server/api/[...route].js', `import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
const db = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } }) : null;
const TTL = Number(process.env.SESSION_TTL_MS || 60000);
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Content-Type': 'application/json; charset=utf-8' };
const send = (res, st, d) => { Object.keys(CORS).forEach((k) => res.setHeader(k, CORS[k])); res.status(st).json(d); };
const fail = (res, st, code, message, extra) => send(res, st, Object.assign({ ok: false, code, message }, extra || {}));
const hash = (p) => { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(String(p), salt, 64).toString('hex'); };
const verify = (p, stored) => { try { const [salt, h] = String(stored || '').split(':'); if (!salt || !h) return false; return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(crypto.scryptSync(String(p), salt, 64).toString('hex')); } catch (e) { return false; } };
const token = () => crypto.randomBytes(32).toString('hex');
const emailOk = (v) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(String(v || '').trim());
const routeOf = (req) => Array.isArray(req.query.route) ? req.query.route.join('/') : String(req.url || '').split('?')[0].replace(/^\\/?api\\/?/, '').replace(/^\\/+|\\/+$/g, '');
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
`);
}

console.log('\nПроверка импортов...');
const walk = (dir, out) => { fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => { if (['node_modules', '.expo', '.git', 'assets', 'server', 'serverless'].includes(e.name)) return; const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(js|jsx)$/.test(e.name)) out.push(p); }); return out; };
const resolves = (from, spec) => { const base = path.resolve(path.dirname(from), spec); return [base, base + '.js', base + '.jsx', path.join(base, 'index.js'), path.join(base, 'index.jsx')].some((p) => fs.existsSync(p) && fs.statSync(p).isFile()); };
const problems = [];
walk(root, []).forEach((f) => {
  if (['db-auth.js', 'App.monolith.js', 'restore-folders.js'].includes(path.basename(f))) return;
  const text = fs.readFileSync(f, 'utf8');
  const re = /from\s+'(\.[^']*)'/g; let m;
  while ((m = re.exec(text)) !== null) if (!resolves(f, m[1])) problems.push(path.relative(root, f) + ' → ' + m[1]);
});
if (problems.length) {
  problems.forEach((p) => console.log('  MISSING ' + p));
  Object.keys(changed).forEach((rel) => fs.writeFileSync(path.join(root, rel), changed[rel], 'utf8'));
  console.log('\nОТКАТ: изменённые файлы восстановлены, приложение осталось рабочим.');
  process.exit(1);
}
console.log('Все импорты разрешаются. Структура папок сохранена.');
console.log('\nЗапуск: npx.cmd expo start -c --localhost');