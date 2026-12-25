export const arr = (v) => (Array.isArray(v) ? v : []);
export const norm = (v) => String(v == null ? '' : v).toLowerCase().replace(/ё/g, 'е').trim();
export const plural = (n, f) => { const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return f[0]; if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return f[1]; return f[2]; };
export const isEmail = (v) => { const t = String(v || '').trim(); const at = t.indexOf('@'); if (at < 1) return false; const d = t.indexOf('.', at); return d > at + 1 && d < t.length - 1 && t.indexOf(' ') === -1; };
export const timeAgo = (ts) => { if (!ts) return 'ещё не синхронизировано'; const s = Math.round((Date.now() - ts) / 1000); if (s < 60) return 'только что'; if (s < 3600) return Math.floor(s / 60) + ' мин назад'; return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
export const stripIndex = (line) => { let i = 0; while (i < line.length && line[i] >= '0' && line[i] <= '9') i += 1; if (i > 0 && (line[i] === ')' || line[i] === '.')) return line.slice(i + 1).trim(); return line; };
