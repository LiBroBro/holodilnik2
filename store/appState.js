import { createContext, useContext } from 'react';
import { createNavigationContainerRef } from '@react-navigation/native';
import { Platform } from 'react-native';
import { arr } from '../constants/helpers';

export const DEVICE_ID = 'dev-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const DEVICE_NAME = (Platform.OS === 'android' ? 'Android' : Platform.OS === 'ios' ? 'iPhone' : 'Веб') + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

export const INITIAL = {
  ready: false, sessionChecked: false, user: null, token: null,
  selected: [], favorites: [], notes: [], myRecipes: [],
  remind: true, online: true, syncedAt: 0, kicked: null, busyIds: [],
};

export function reducer(s, a) {
  switch (a.type) {
    case 'HYDRATE': return Object.assign({}, s, a.payload, { ready: true });
    case 'SESSION_OK': return Object.assign({}, s, { sessionChecked: true, online: true, user: a.user || s.user });
    case 'SESSION_INVALID': return Object.assign({}, s, { sessionChecked: true, user: null, token: null, myRecipes: [], syncedAt: 0 });
    case 'LOGIN': return Object.assign({}, s, { user: a.user, token: a.token, sessionChecked: true, kicked: null, online: true });
    case 'LOGOUT': return Object.assign({}, s, { user: null, token: null, sessionChecked: true, myRecipes: [], notes: [], selected: [], favorites: [], syncedAt: 0 });
    case 'KICKED': return Object.assign({}, s, { user: null, token: null, sessionChecked: true, kicked: a.reason || 'revoked', myRecipes: [] });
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
