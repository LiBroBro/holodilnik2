const T = {
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  medium: { fontSize: 15, fontWeight: '500' },
  caption: { fontSize: 12, fontWeight: '500' },
  label: { fontSize: 10, fontWeight: '700', letterSpacing: 0.9, textTransform: 'uppercase' },
};
const R = { sm: 8, md: 12, lg: 16, xl: 24, pill: 100 };
const SP = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
const SH = {
  card: { shadowColor: '#26321F', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 2 },
  modal: { shadowColor: '#26321F', shadowOpacity: 0.15, shadowOffset: { width: 0, height: 10 }, shadowRadius: 25, elevation: 16 },
};

const arr = (v) => (Array.isArray(v) ? v : []);
const norm = (v) => String(v == null ? '' : v).toLowerCase().replace(/ё/g, 'е').trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const plural = (n, f) => { const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return f[0]; if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return f[1]; return f[2]; };
const isEmail = (v) => { const t = String(v || '').trim(); const at = t.indexOf('@'); if (at < 1) return false; const d = t.indexOf('.', at); return d > at + 1 && d < t.length - 1 && t.indexOf(' ') === -1; };
const timeAgo = (ts) => {
  if (!ts) return 'ещё не синхронизировано';
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'только что';
  if (s < 3600) return Math.floor(s / 60) + ' мин назад';
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
export { T, R, SP, SH };
export const typography = T;
export const radius = R;
export const spacing = SP;
export const shadows = SH;

export { C, colors } from './colors';
