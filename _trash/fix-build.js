const fs = require('fs');
const path = require('path');
const root = __dirname;
const F = {};

F['constants/helpers.js'] = `export const arr = (v) => (Array.isArray(v) ? v : []);
export const norm = (v) => String(v == null ? '' : v).toLowerCase().replace(/ё/g, 'е').trim();
export const plural = (n, f) => { const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return f[0]; if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return f[1]; return f[2]; };
export const isEmail = (v) => { const t = String(v || '').trim(); const at = t.indexOf('@'); if (at < 1) return false; const d = t.indexOf('.', at); return d > at + 1 && d < t.length - 1 && t.indexOf(' ') === -1; };
export const timeAgo = (ts) => { if (!ts) return 'ещё не синхронизировано'; const s = Math.round((Date.now() - ts) / 1000); if (s < 60) return 'только что'; if (s < 3600) return Math.floor(s / 60) + ' мин назад'; return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
export const stripIndex = (line) => { let i = 0; while (i < line.length && line[i] >= '0' && line[i] <= '9') i += 1; if (i > 0 && (line[i] === ')' || line[i] === '.')) return line.slice(i + 1).trim(); return line; };
`;

F['constants/catalog.js'] = `import { arr } from './helpers';

export const CATS = [
  { id: 'all', name: 'Все', emoji: '🧺' }, { id: 'veg', name: 'Овощи', emoji: '🥕' },
  { id: 'fruit', name: 'Фрукты', emoji: '🍎' }, { id: 'herbs', name: 'Зелень', emoji: '🌿' },
  { id: 'dairy', name: 'Молочное', emoji: '🥛' }, { id: 'meat', name: 'Мясо', emoji: '🍗' },
  { id: 'fish', name: 'Рыба', emoji: '🐟' }, { id: 'grain', name: 'Крупы', emoji: '🌾' },
  { id: 'bread', name: 'Хлеб', emoji: '🍞' }, { id: 'bake', name: 'Выпечка', emoji: '🧁' },
  { id: 'canned', name: 'Консервы', emoji: '🥫' }, { id: 'sauce', name: 'Соусы', emoji: '🫗' },
  { id: 'spice', name: 'Специи', emoji: '🧂' }, { id: 'nuts', name: 'Орехи', emoji: '🥜' },
];

const RAW = {
  veg: 'potato|Картофель|🥔|картошка;carrot|Морковь|🥕;onion|Лук|🧅;garlic|Чеснок|🧄;tomato|Помидоры|🍅|томат;cucumber|Огурцы|🥒;pepper|Перец|🫑;cabbage|Капуста|🥬;broccoli|Брокколи|🥦;zucchini|Кабачки|🥒;eggplant|Баклажаны|🍆;pumpkin|Тыква|🎃;beet|Свёкла|🥬;corn|Кукуруза|🌽;peas|Горошек|🫛;avocado|Авокадо|🥑;lettuce|Салат|🥬;spinach|Шпинат|🥬;ginger|Имбирь|🫚;chili|Чили|🌶',
  fruit: 'apple|Яблоки|🍎;pear|Груши|🍐;banana|Бананы|🍌;orange|Апельсины|🍊;lemon|Лимоны|🍋;grapes|Виноград|🍇;strawberry|Клубника|🍓;blueberry|Черника|🫐;cherry|Вишня|🍒;peach|Персики|🍑;kiwi|Киви|🥝;mango|Манго|🥭;pineapple|Ананас|🍍;watermelon|Арбуз|🍉;melon|Дыня|🍈',
  herbs: 'dill|Укроп|🌿;parsley|Петрушка|🌿;basil|Базилик|🌿;mint|Мята|🌿;greenonion|Зелёный лук|🌿;rosemary|Розмарин|🌿',
  dairy: 'milk|Молоко|🥛;kefir|Кефир|🥛;yogurt|Йогурт|🥛;sourcream|Сметана|🥛;curd|Творог|🧀;cheese|Сыр|🧀|сыр твёрдый;mozzarella|Моцарелла|🧀;feta|Фета|🧀;parmesan|Пармезан|🧀;cream|Сливки|🥛;butter|Масло сливочное|🧈;eggs|Яйца|🥚|яйцо;icecream|Мороженое|🍨',
  meat: 'chicken|Курица|🍗;fillet|Филе|🍗|грудка;wings|Крылья|🍗;turkey|Индейка|🦃;beef|Говядина|🥩;pork|Свинина|🥩;mince|Фарш|🥩;bacon|Бекон|🥓;sausage|Колбаса|🌭;ham|Ветчина|🥓',
  fish: 'salmon|Лосось|🐟|сёмга семга;trout|Форель|🐟;cod|Треска|🐟;tuna|Тунец|🐟;herring|Сельдь|🐟;shrimp|Креветки|🦐;squid|Кальмары|🦑',
  grain: 'rice|Рис|🍚;buckwheat|Гречка|🌾;oats|Овсянка|🌾;bulgur|Булгур|🌾;pasta|Макароны|🍝;spaghetti|Спагетти|🍝;noodles|Лапша|🍜;lentils|Чечевица|🫘;beans|Фасоль|🫘;chickpeas|Нут|🫘',
  bread: 'bread|Хлеб|🍞|батон;ryebread|Хлеб ржаной|🍞;baguette|Багет|🥖;lavash|Лаваш|🫓;pita|Пита|🫓;tortilla|Тортилья|🫓;buns|Булочки|🥐',
  bake: 'flour|Мука|🌾;starch|Крахмал|🥣;bakingpowder|Разрыхлитель|🥣;soda|Сода|🥣;yeast|Дрожжи|🥣;sugar|Сахар|🍬;powdersugar|Сахарная пудра|🍬;cocoa|Какао|🍫;chocolate|Шоколад|🍫',
  canned: 'cannedpeas|Горошек конс.|🥫;cannedcorn|Кукуруза конс.|🥫;tomatopaste|Томатная паста|🥫;olives|Оливки|🫒;pickles|Огурцы солёные|🥒;cannedtuna|Тунец конс.|🐟',
  sauce: 'oil|Масло растительное|🫗|подсолнечное;oliveoil|Масло оливковое|🫒;soy|Соевый соус|🍶;mayo|Майонез|🥣;ketchup|Кетчуп|🍅;mustard|Горчица|🌭;vinegar|Уксус|🍶;pesto|Песто|🌿',
  spice: 'salt|Соль|🧂;blackpepper|Перец чёрный|🌶;paprika|Паприка|🌶;turmeric|Куркума|🟡;curry|Карри|🍛;cinnamon|Корица|🟤;bay|Лавровый лист|🍃;oregano|Орегано|🌿',
  nuts: 'walnut|Грецкий орех|🌰;almond|Миндаль|🌰;peanut|Арахис|🥜;sesame|Кунжут|🌱;raisins|Изюм|🍇;honey|Мёд|🍯|мед;jam|Варенье|🍓',
};

export const PRODUCTS = Object.keys(RAW).flatMap((cat) => RAW[cat].split(';').map((row) => {
  const p = row.split('|');
  return { id: p[0], name: p[1], emoji: p[2], alt: p[3] || '', cat };
}));
export const BY_ID = PRODUCTS.reduce((m, p) => { m[p.id] = p; return m; }, {});
export const CAT_COUNT = PRODUCTS.reduce((m, p) => { m[p.cat] = (m[p.cat] || 0) + 1; return m; }, {});
export const nameOf = (id) => (BY_ID[id] ? BY_ID[id].name : String(id));

export const RECIPES = [
  { id: 'r1', title: 'Омлет с сыром и томатами', emoji: '🍳', time: 15, level: 'Легко', cat: 'Завтрак', products: ['eggs','cheese','tomato','butter','salt'], desc: 'Пышный омлет с помидорами и сырной корочкой.', steps: ['Взбейте яйца с солью.','Нарежьте помидоры, сыр натрите.','Обжарьте помидоры 2 минуты.','Влейте яйца, посыпьте сыром, готовьте под крышкой 5–7 минут.'] },
  { id: 'r2', title: 'Сырники со сметаной', emoji: '🥞', time: 30, level: 'Средне', cat: 'Завтрак', products: ['curd','eggs','flour','sugar','oil','sourcream'], desc: 'Румяные творожные сырники.', steps: ['Разомните творог с яйцом и сахаром.','Добавьте муку.','Сформируйте сырники.','Обжаривайте по 3–4 минуты.'] },
  { id: 'r3', title: 'Овсянка с бананом', emoji: '🥣', time: 10, level: 'Легко', cat: 'Завтрак', products: ['oats','milk','banana','butter'], desc: 'Тёплый завтрак за 10 минут.', steps: ['Вскипятите молоко, всыпьте хлопья.','Варите 5 минут.','Добавьте масло и банан.'] },
  { id: 'r4', title: 'Курица с картофелем', emoji: '🍗', time: 50, level: 'Средне', cat: 'Ужин', products: ['chicken','potato','garlic','oil','salt'], desc: 'Сытное блюдо из духовки.', steps: ['Разогрейте духовку до 200 °C.','Нарежьте картофель и курицу.','Смешайте со специями.','Запекайте 40–45 минут.'] },
  { id: 'r5', title: 'Паста с томатами и чесноком', emoji: '🍝', time: 25, level: 'Легко', cat: 'Ужин', products: ['pasta','tomato','garlic','oliveoil','cheese','basil'], desc: 'Итальянская классика.', steps: ['Отварите пасту.','Обжарьте чеснок с томатами.','Смешайте, посыпьте сыром.'] },
  { id: 'r6', title: 'Гречка с луком', emoji: '🍄', time: 30, level: 'Легко', cat: 'Гарнир', products: ['buckwheat','onion','butter','salt'], desc: 'Ароматная гречка.', steps: ['Отварите гречку.','Обжарьте лук.','Соедините.'] },
  { id: 'r7', title: 'Салат из огурцов', emoji: '🥗', time: 10, level: 'Легко', cat: 'Салат', products: ['cucumber','dill','greenonion','oliveoil','salt'], desc: 'Хрустящий салат.', steps: ['Нарежьте огурцы.','Порубите зелень.','Заправьте маслом.'] },
  { id: 'r8', title: 'Оливье', emoji: '🥙', time: 35, level: 'Средне', cat: 'Салат', products: ['potato','carrot','eggs','cannedpeas','sausage','mayo'], desc: 'Праздничный салат.', steps: ['Отварите овощи и яйца.','Нарежьте кубиком.','Добавьте горошек и колбасу.','Заправьте майонезом.'] },
  { id: 'r9', title: 'Куриный суп с лапшой', emoji: '🍲', time: 40, level: 'Средне', cat: 'Суп', products: ['chicken','noodles','carrot','onion','bay','salt'], desc: 'Согревающий бульон.', steps: ['Сварите курицу.','Добавьте овощи.','Всыпьте лапшу.','Верните мясо.'] },
  { id: 'r10', title: 'Рис с овощами', emoji: '🍚', time: 25, level: 'Легко', cat: 'Гарнир', products: ['rice','carrot','onion','pepper','oil','soy'], desc: 'Рассыпчатый рис с овощами.', steps: ['Отварите рис.','Обжарьте овощи.','Соедините, сбрызните соусом.'] },
  { id: 'r11', title: 'Шарлотка', emoji: '🥧', time: 50, level: 'Средне', cat: 'Выпечка', products: ['apple','flour','sugar','eggs','butter','cinnamon'], desc: 'Воздушный яблочный пирог.', steps: ['Взбейте яйца с сахаром.','Введите муку.','Добавьте яблоки.','Выпекайте 35 минут.'] },
  { id: 'r12', title: 'Гренки с чесноком', emoji: '🍞', time: 10, level: 'Легко', cat: 'Закуска', products: ['bread','garlic','butter','salt'], desc: 'Хрустящая закуска.', steps: ['Обжарьте хлеб.','Смажьте чесночным маслом.'] },
];
export const RECIPE_CATS = ['Все','Завтрак','Ужин','Салат','Суп','Гарнир','Закуска','Выпечка'];
export const decorate = (r, ids) => {
  const list = arr(r.products);
  const have = list.filter((p) => ids.includes(p));
  const missing = list.filter((p) => !ids.includes(p));
  return Object.assign({}, r, { have, missing, score: list.length ? have.length / list.length : 0 });
};
`;

F['constants/styles.js'] = `import { StyleSheet } from 'react-native';
import { C, T, R, SP, SH } from './tokens';

export const s = StyleSheet.create({
  pad: { paddingHorizontal: SP.xl },
  body: { paddingHorizontal: SP.xl, paddingTop: SP.sm, paddingBottom: SP.xl },
  footer: { paddingHorizontal: SP.xl, paddingTop: SP.md, paddingBottom: SP.lg, borderTopWidth: 1, borderTopColor: C.BORDER },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SP.sm, marginBottom: SP.xl },
  backPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.SURFACE, borderWidth: 1, borderColor: C.BORDER, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 7 },
  btn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderRadius: R.md, borderWidth: 1 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  btnText: { fontWeight: '700' },
  fieldLabel: { ...T.caption, color: C.TEXT, marginBottom: 8 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.SURFACE, borderWidth: 1, borderRadius: R.md, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: C.TEXT },
  errRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  errText: { ...T.caption, color: C.ERROR, flexShrink: 1 },
  helper: { ...T.caption, color: C.MUTED, marginTop: 6 },
  card: { borderWidth: 1, borderColor: C.BORDER, borderRadius: R.lg, overflow: 'hidden' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill },
  badgeText: { fontWeight: '700', letterSpacing: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', gap: SP.md },
  rowIcon: { width: 34, height: 34, borderRadius: R.sm, backgroundColor: C.GREEN_SOFT, alignItems: 'center', justifyContent: 'center' },
  tile: { width: 48, height: 48, borderRadius: R.md, backgroundColor: C.GREEN_SOFT, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  circle: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.GREEN_SOFT, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.SURFACE, borderWidth: 1, borderColor: C.BORDER },
  chipActive: { backgroundColor: C.PRIMARY, borderColor: C.PRIMARY },
  selChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.GREEN },
  seg: { flexDirection: 'row', backgroundColor: C.CARD_MUTED, borderRadius: R.md, padding: 4, gap: 4 },
  segItem: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: R.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { fontSize: 15, fontWeight: '600', color: C.PRIMARY, textDecorationLine: 'underline' },
  section: { ...T.label, color: C.MUTED, marginTop: SP.lg, marginBottom: SP.md },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: SP.sm, marginBottom: 14 },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.GREEN, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.SURFACE, alignItems: 'center', justifyContent: 'center' },
  detailHero: { height: 210, borderRadius: R.xl, overflow: 'hidden', backgroundColor: C.GREEN_SOFT, borderWidth: 1, borderColor: C.BORDER, alignItems: 'center', justifyContent: 'center', marginBottom: SP.lg },
  ptile: { flex: 1, minHeight: 92, backgroundColor: C.CARD_MUTED, borderWidth: 1, borderColor: C.BORDER, borderRadius: R.md, padding: 10, justifyContent: 'space-between' },
  mark: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.SURFACE, borderWidth: 1, borderColor: C.BORDER, alignItems: 'center', justifyContent: 'center' },
  undoBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SP.sm, backgroundColor: C.ORANGE, borderRadius: R.md, padding: SP.md, marginTop: SP.sm },
  dlgRoot: { flex: 1 },
  dlgSafe: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SP.xl },
  dlgCard: { width: '100%', maxWidth: 440, maxHeight: '86%', backgroundColor: C.SURFACE, borderRadius: R.xl, borderWidth: 1, borderColor: C.BORDER, padding: SP.lg, ...SH.modal },
  dlgHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: SP.md },
  dlgIcon: { width: 44, height: 44, borderRadius: R.lg, alignItems: 'center', justifyContent: 'center' },
  dlgTitle: { ...T.h3, color: C.TEXT, marginBottom: SP.sm },
  dlgText: { ...T.body, color: C.MUTED, lineHeight: 22 },
  dlgActions: { flexDirection: 'row', gap: SP.md, marginTop: SP.lg },
  sheet: { backgroundColor: C.SURFACE, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: SP.xl, paddingBottom: SP.sm, ...SH.modal },
  grab: { alignItems: 'center', paddingTop: SP.md, paddingBottom: SP.sm },
  handle: { width: 48, height: 5, borderRadius: 3, backgroundColor: C.BORDER_STRONG },
  hint: { ...T.label, color: C.MUTED, marginTop: SP.sm },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: SP.md, marginTop: SP.sm },
  sheetSub: { ...T.body, color: C.MUTED, lineHeight: 21, marginTop: 6 },
});
`;

F['api/server.js'] = `export const BACKEND = (() => {
  const raw = String(process.env.EXPO_PUBLIC_BACKEND_URL || '').trim().replace(/\\/+$/, '');
  if (!raw) return '';
  return /\\/api$/.test(raw) ? raw : raw + '/api';
})();

export const HEARTBEAT_MS = 20000;

export async function server(path, options = {}) {
  if (!BACKEND) throw Object.assign(new Error('Не удалось подключиться'), { code: 'NO_SERVER' });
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
    if (!res.ok) throw Object.assign(new Error((data && data.message) || 'Не удалось подключиться'), { code: (data && data.code) || 'HTTP', status: res.status, payload: data });
    return data || {};
  } catch (e) {
    if (timer) clearTimeout(timer);
    if (e.code) throw e;
    throw Object.assign(new Error('Нет соединения. Проверь интернет и попробуй снова.'), { code: 'NETWORK' });
  }
}
`;

F['api/mealApi.js'] = `import { arr, norm, stripIndex } from '../constants/helpers';

const BASE = 'https://www.themealdb.com/api/json/v1/1';
export const WEB_CHIPS = [
  { ru: 'Курица', en: 'chicken' }, { ru: 'Яйца', en: 'egg' }, { ru: 'Помидоры', en: 'tomato' },
  { ru: 'Рис', en: 'rice' }, { ru: 'Картофель', en: 'potato' }, { ru: 'Сыр', en: 'cheese' },
  { ru: 'Говядина', en: 'beef' }, { ru: 'Лосось', en: 'salmon' }, { ru: 'Макароны', en: 'pasta' },
];
const EN_RU = { chicken: 'курица', 'chicken breast': 'куриное филе', beef: 'говядина', pork: 'свинина', salmon: 'лосось', tuna: 'тунец', prawns: 'креветки', shrimp: 'креветки', egg: 'яйца', eggs: 'яйца', milk: 'молоко', butter: 'масло', cheese: 'сыр', cheddar: 'сыр', parmesan: 'пармезан', cream: 'сливки', 'sour cream': 'сметана', potato: 'картофель', potatoes: 'картофель', carrot: 'морковь', onion: 'лук', garlic: 'чеснок', tomato: 'помидоры', tomatoes: 'помидоры', cucumber: 'огурцы', pepper: 'перец', rice: 'рис', pasta: 'макароны', spaghetti: 'спагетти', flour: 'мука', sugar: 'сахар', salt: 'соль', 'olive oil': 'масло оливковое', 'vegetable oil': 'масло', lemon: 'лимон', apple: 'яблоки', banana: 'бананы', honey: 'мёд', bread: 'хлеб', basil: 'базилик', parsley: 'петрушка', mushrooms: 'грибы' };

async function mealFetch(path) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
  try {
    const res = await fetch(BASE + path, { signal: controller ? controller.signal : undefined });
    if (timer) clearTimeout(timer);
    if (!res.ok) throw new Error('bad');
    return await res.json();
  } catch (e) {
    if (timer) clearTimeout(timer);
    throw new Error('Не удалось загрузить рецепты из интернета');
  }
}

function mapMeal(m) {
  if (!m || !m.idMeal) return null;
  const ingredients = [];
  for (let i = 1; i <= 20; i += 1) {
    const n = String(m['strIngredient' + i] || '').trim();
    if (n) ingredients.push({ name: EN_RU[norm(n)] || n, measure: String(m['strMeasure' + i] || '').trim() || 'по вкусу' });
  }
  const raw = String(m.strInstructions || '').trim();
  let steps = raw.split(String.fromCharCode(10)).map((x) => x.trim()).filter(Boolean);
  if (steps.length < 2) steps = raw.split('. ').map((x) => x.trim()).filter(Boolean).map((x) => (x.slice(-1) === '.' ? x : x + '.'));
  steps = steps.map(stripIndex).filter((x) => x.length > 2).slice(0, 12);
  return {
    id: 'web-' + m.idMeal, webId: String(m.idMeal), source: 'web',
    title: String(m.strMeal || 'Рецепт'), emoji: '🌐', cat: String(m.strCategory || 'Разное'),
    time: Math.max(10, ingredients.length * 3), level: ingredients.length > 12 ? 'Сложно' : 'Легко',
    image: m.strMealThumb || null, desc: 'Рецепт из открытой базы TheMealDB',
    products: [], webIngredients: ingredients, steps,
  };
}

export async function webByIngredient(en) {
  const data = await mealFetch('/filter.php?i=' + encodeURIComponent(en));
  return arr(data.meals).slice(0, 20).map((m) => ({
    id: 'web-' + m.idMeal, webId: String(m.idMeal), source: 'web', title: m.strMeal,
    emoji: '🌐', cat: 'Из интернета', time: 0, level: '', image: m.strMealThumb,
    products: [], steps: [], desc: 'Нажмите, чтобы загрузить рецепт',
  }));
}
export async function webById(id) {
  const data = await mealFetch('/lookup.php?i=' + encodeURIComponent(id));
  const m = mapMeal(arr(data.meals)[0]);
  if (!m) throw new Error('Рецепт не найден');
  return m;
}
export async function webRandom() {
  const data = await mealFetch('/random.php');
  const m = mapMeal(arr(data.meals)[0]);
  if (!m) throw new Error('Рецепт не найден');
  return m;
}
`;

F['components/ui.js'] = `import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Switch, Modal, KeyboardAvoidingView, Platform, ActivityIndicator, Animated, Easing, PanResponder, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { C, T, R, SP } from '../constants/tokens';
import { s } from '../constants/styles';
import { arr } from '../constants/helpers';

const BTN = {
  primary: [C.ORANGE, C.TEXT, C.ORANGE], secondary: [C.GREEN, C.GREEN_DEEP, C.GREEN],
  outline: ['transparent', C.PRIMARY, C.PRIMARY], danger: [C.ERROR_SOFT, C.ERROR, C.ERROR_SOFT],
  success: [C.PRIMARY, C.WHITE, C.PRIMARY], ghost: ['transparent', C.MUTED, 'transparent'],
  soft: [C.CARD_MUTED, C.TEXT, C.CARD_MUTED],
};
const SIZES = { sm: [40, 14, 13, 15], md: [52, 20, 15, 18], lg: [60, 24, 16, 20] };

export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, leftIcon, rightIcon, spread, fullWidth, style }) {
  const v = BTN[variant] || BTN.primary;
  const z = SIZES[size] || SIZES.md;
  const off = !!disabled || !!loading;
  return (
    <Pressable accessibilityRole="button" onPress={off ? undefined : onPress} disabled={off}
      style={({ pressed }) => [s.btn, { minHeight: z[0], paddingHorizontal: z[1], backgroundColor: v[0], borderColor: v[2], justifyContent: spread ? 'space-between' : 'center', alignSelf: fullWidth ? 'stretch' : 'auto' }, pressed && !off && { opacity: 0.86, transform: [{ scale: 0.985 }] }, off && { opacity: 0.5 }, style]}>
      {loading ? <ActivityIndicator size="small" color={v[1]} /> : (
        <View style={s.btnRow}>
          {leftIcon ? <Ionicons name={leftIcon} size={z[3]} color={v[1]} /> : null}
          <Text style={[s.btnText, { color: v[1], fontSize: z[2] }]} numberOfLines={1}>{title}</Text>
        </View>
      )}
      {!loading && rightIcon ? <Ionicons name={rightIcon} size={z[3]} color={v[1]} /> : null}
    </Pressable>
  );
}

export function Input({ label, value, onChangeText, placeholder, error, icon, isPassword, keyboardType, multiline, numberOfLines = 4, style, helper, maxLength, autoCapitalize = 'none' }) {
  const [focus, setFocus] = useState(false);
  const [secure, setSecure] = useState(true);
  const anim = useRef(new Animated.Value(0)).current;
  const text = value == null ? '' : String(value);
  useEffect(() => { const a = Animated.timing(anim, { toValue: focus ? 1 : 0, duration: 140, useNativeDriver: false }); a.start(); return () => a.stop(); }, [focus, anim]);
  const borderColor = error ? C.ERROR : anim.interpolate({ inputRange: [0, 1], outputRange: [text.length ? C.BORDER_STRONG : C.BORDER, C.PRIMARY] });
  return (
    <View style={[{ marginBottom: SP.lg }, style]}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <Animated.View style={[s.field, { borderColor }, multiline && { alignItems: 'flex-start', paddingVertical: 4 }, error && { backgroundColor: '#FEF7F5' }]}>
        {icon ? <Ionicons name={icon} size={18} color={error ? C.ERROR : focus ? C.PRIMARY : C.MUTED} style={{ marginRight: 8 }} /> : null}
        <TextInput style={[s.input, multiline && { height: Math.max(72, numberOfLines * 22), textAlignVertical: 'top' }]}
          value={text} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.MUTED}
          secureTextEntry={isPassword && secure} keyboardType={keyboardType} multiline={multiline}
          maxLength={maxLength} autoCapitalize={autoCapitalize} autoCorrect selectionColor={C.PRIMARY} cursorColor={C.PRIMARY}
          returnKeyType={multiline ? 'default' : 'done'} blurOnSubmit={!multiline}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
        {isPassword ? (
          <Pressable onPress={() => setSecure((x) => !x)} hitSlop={10}><Ionicons name={secure ? 'eye-outline' : 'eye-off-outline'} size={18} color={C.MUTED} /></Pressable>
        ) : text.length ? (
          <Pressable onPress={() => onChangeText && onChangeText('')} hitSlop={10}><Ionicons name="close-circle" size={18} color={C.MUTED} /></Pressable>
        ) : null}
      </Animated.View>
      {error ? <View style={s.errRow}><Ionicons name="alert-circle" size={13} color={C.ERROR} /><Text style={s.errText}>{error}</Text></View>
        : helper ? <Text style={s.helper}>{helper}</Text> : null}
    </View>
  );
}

export function Card({ children, onPress, style, padded = true, tone = 'surface', elevated = true }) {
  const bg = tone === 'muted' ? C.CARD_MUTED : tone === 'green' ? C.GREEN : C.SURFACE;
  const base = [s.card, { backgroundColor: bg }, padded && { padding: SP.lg }, elevated && { shadowColor: '#26321F', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 2 }, style];
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.92, transform: [{ scale: 0.995 }] }]}>{children}</Pressable>;
  return <View style={base}>{children}</View>;
}

const BADGES = {
  ready: [C.SUCCESS_SOFT, C.SUCCESS, 'ВСЁ ДОМА'], missing: [C.INFO_SOFT, C.INFO, 'НЕ ХВАТАЕТ'],
  new: [C.GREEN, C.GREEN_DEEP, 'НОВОЕ'], neutral: [C.CARD_MUTED, C.MUTED, ''],
  brand: [C.GREEN, C.GREEN_DEEP, 'КУХНЯ ДОМА'], danger: [C.ERROR_SOFT, C.ERROR, 'ВАЖНО'],
  count: [C.INFO, C.WHITE, ''], web: [C.INFO_SOFT, C.INFO, 'ИНТЕРНЕТ'], pending: [C.WARNING_SOFT, C.WARNING, 'ОЖИДАЕТ'],
};
export function Badge({ status = 'neutral', label, count, size = 'md', style }) {
  const b = BADGES[status] || BADGES.neutral;
  const text = label != null ? label : b[2] + (count != null ? ' ' + count : '');
  const small = size === 'sm';
  return <View style={[s.badge, { backgroundColor: b[0] }, small && { paddingHorizontal: 9, paddingVertical: 4 }, style]}><Text style={[s.badgeText, { color: b[1], fontSize: small ? 10 : 11 }]} numberOfLines={1}>{text}</Text></View>;
}

export function Dialog({ visible, onClose, title, text, icon = 'alert-circle-outline', tone = 'danger', confirmTitle = 'Подтвердить', onConfirm, children }) {
  const op = useRef(new Animated.Value(0)).current;
  const sc = useRef(new Animated.Value(0.94)).current;
  useEffect(() => {
    if (!visible) return;
    op.setValue(0); sc.setValue(0.94);
    const a = Animated.parallel([
      Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(sc, { toValue: 1, useNativeDriver: true, bounciness: 5, speed: 14 }),
    ]);
    a.start(); return () => a.stop();
  }, [visible, op, sc]);
  const accent = tone === 'danger' ? C.ERROR : tone === 'success' ? C.SUCCESS : C.INFO;
  const soft = tone === 'danger' ? C.ERROR_SOFT : tone === 'success' ? C.SUCCESS_SOFT : C.INFO_SOFT;
  return (
    <Modal transparent visible={!!visible} animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={s.dlgRoot}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: C.SCRIM, opacity: op }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Закрыть" />
        </Animated.View>
        <SafeAreaView edges={['top', 'bottom']} style={s.dlgSafe} pointerEvents="box-none">
          <Animated.View style={[s.dlgCard, { opacity: op, transform: [{ scale: sc }] }]}>
            <View style={s.dlgHead}>
              <View style={[s.dlgIcon, { backgroundColor: soft }]}><Ionicons name={icon} size={22} color={accent} /></View>
              <Pressable onPress={onClose} hitSlop={14} accessibilityLabel="Закрыть"><Ionicons name="close" size={22} color={C.MUTED} /></Pressable>
            </View>
            <ScrollView style={{ flexGrow: 0 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={s.dlgTitle}>{title}</Text>
              {text ? <Text style={s.dlgText}>{text}</Text> : null}
              {children}
            </ScrollView>
            <View style={s.dlgActions}>
              <Button title="Отмена" variant="ghost" onPress={onClose} style={{ flex: 1 }} />
              {onConfirm ? <Button title={confirmTitle} variant={tone === 'danger' ? 'danger' : 'success'} onPress={() => { onConfirm(); if (onClose) onClose(); }} style={{ flex: 1 }} /> : null}
            </View>
          </Animated.View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function Sheet({ visible, onClose, title, subtitle, children, footer }) {
  const ty = useRef(new Animated.Value(900)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  useEffect(() => {
    if (!visible) return;
    closing.current = false; ty.setValue(900); fade.setValue(0);
    const a = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(ty, { toValue: 0, useNativeDriver: true, bounciness: 3, speed: 12 }),
    ]);
    a.start(); return () => a.stop();
  }, [visible, ty, fade]);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.parallel([
      Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(ty, { toValue: 900, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => { if (onClose) onClose(); });
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (e, g) => g.dy > 5 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (e, g) => ty.setValue(g.dy > 0 ? g.dy : g.dy * 0.12),
    onPanResponderRelease: (e, g) => { if (g.dy > 100 || g.vy > 0.85) close(); else Animated.spring(ty, { toValue: 0, useNativeDriver: true, bounciness: 5, speed: 14 }).start(); },
    onPanResponderTerminate: () => Animated.spring(ty, { toValue: 0, useNativeDriver: true }).start(),
  }), [ty]);
  const scrim = Animated.multiply(fade, ty.interpolate({ inputRange: [0, 420], outputRange: [1, 0], extrapolate: 'clamp' }));
  return (
    <Modal transparent visible={!!visible} animationType="none" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: C.SCRIM, opacity: scrim }]}><Pressable style={{ flex: 1 }} onPress={close} /></Animated.View>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Animated.View style={[s.sheet, { transform: [{ translateY: ty }] }]}>
            <View {...pan.panHandlers} style={s.grab}><View style={s.handle} /><Text style={s.hint}>ПОТЯНИТЕ ВНИЗ, ЧТОБЫ СВЕРНУТЬ</Text></View>
            <View style={s.sheetHead}><Text style={[T.h2, { color: C.TEXT, flex: 1 }]}>{title}</Text><Pressable onPress={close} hitSlop={12}><Ionicons name="close" size={22} color={C.MUTED} /></Pressable></View>
            {subtitle ? <Text style={s.sheetSub}>{subtitle}</Text> : null}
            <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ paddingTop: SP.lg }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
            {footer ? <View style={{ paddingTop: SP.md }}>{footer}</View> : null}
            <SafeAreaView edges={['bottom']} />
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export function Screen({ children, background = C.BACKGROUND, scroll = true, footer }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: background }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
          : <View style={[{ flex: 1 }, s.pad]}>{children}</View>}
        {footer ? <View style={s.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Header({ step, right }) {
  const navigation = useNavigation();
  const canBack = navigation.canGoBack();
  return (
    <View style={s.header}>
      {canBack ? (
        <Pressable onPress={() => navigation.goBack()} style={s.backPill} accessibilityRole="button" accessibilityLabel="Назад">
          <Ionicons name="arrow-back" size={13} color={C.TEXT} /><Text style={[T.label, { color: C.TEXT }]}>НАЗАД</Text>
        </Pressable>
      ) : <View />}
      {step ? <Text style={[T.label, { color: C.MUTED, flexShrink: 1 }]} numberOfLines={1}>{step}</Text> : null}
      {right || <View />}
    </View>
  );
}

export function Skeleton() {
  const p = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(p, { toValue: 0.4, duration: 650, useNativeDriver: true }),
    ]));
    l.start(); return () => l.stop();
  }, [p]);
  return (
    <Card style={{ marginBottom: 10 }}>
      <Animated.View style={[s.row, { opacity: p }]}>
        <View style={[s.tile, { backgroundColor: C.CARD_MUTED }]} />
        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ height: 12, width: '78%', backgroundColor: C.CARD_MUTED, borderRadius: 6 }} />
          <View style={{ height: 12, width: '46%', backgroundColor: C.CARD_MUTED, borderRadius: 6 }} />
        </View>
      </Animated.View>
    </Card>
  );
}

export function Empty({ icon = 'leaf-outline', title, text, actionTitle, onAction }) {
  return (
    <Card style={{ alignItems: 'center', marginBottom: 10 }}>
      <View style={s.circle}><Ionicons name={icon} size={26} color={C.GREEN_DEEP} /></View>
      <Text style={[T.h3, { color: C.TEXT, textAlign: 'center', marginBottom: 6 }]}>{title}</Text>
      {text ? <Text style={[T.body, { color: C.MUTED, textAlign: 'center', lineHeight: 21 }]}>{text}</Text> : null}
      {actionTitle ? <Button title={actionTitle} onPress={onAction} fullWidth style={{ marginTop: SP.lg }} /> : null}
    </Card>
  );
}

export function ErrorBox({ text, onRetry }) {
  return (
    <Card style={{ alignItems: 'center', backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT, marginBottom: 10 }}>
      <View style={[s.circle, { backgroundColor: C.WHITE }]}><Ionicons name="cloud-offline-outline" size={26} color={C.ERROR} /></View>
      <Text style={[T.h3, { color: C.ERROR, marginBottom: 6 }]}>Не удалось загрузить</Text>
      <Text style={[T.body, { color: C.TEXT, textAlign: 'center', lineHeight: 21 }]}>{text}</Text>
      <Button title="Повторить" leftIcon="refresh" onPress={onRetry} fullWidth style={{ marginTop: SP.lg }} />
    </Card>
  );
}

export function Row({ icon, title, subtitle, onPress, right = 'chevron', value, onSwitch, danger }) {
  return (
    <Card onPress={onPress} padded={false} style={{ marginBottom: 10 }}>
      <View style={[s.row, { padding: 14 }]}>
        <View style={[s.rowIcon, danger && { backgroundColor: C.ERROR_SOFT }]}><Ionicons name={icon} size={17} color={danger ? C.ERROR : C.TEXT} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[T.medium, { color: danger ? C.ERROR : C.TEXT }]} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={[T.caption, { color: C.MUTED, marginTop: 2 }]} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
        {right === 'chevron' ? <Ionicons name="chevron-forward" size={18} color={C.MUTED} /> : null}
        {right === 'switch' ? <Switch value={!!value} onValueChange={onSwitch} trackColor={{ false: C.BORDER, true: C.PRIMARY }} thumbColor={C.WHITE} /> : null}
      </View>
    </Card>
  );
}

export function RecipeRow({ recipe, onPress, fav, onFav }) {
  const missing = arr(recipe.missing);
  return (
    <Card onPress={onPress} style={{ marginBottom: 10 }}>
      <View style={s.row}>
        <View style={s.tile}>
          {recipe.image ? <Image source={{ uri: recipe.image }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Text style={{ fontSize: 24 }}>{recipe.emoji || '🍽️'}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[T.h3, { fontSize: 16, color: C.TEXT }]} numberOfLines={2}>{recipe.title}</Text>
          <Text style={[T.caption, { color: C.MUTED, marginTop: 4 }]} numberOfLines={1}>{recipe.time ? recipe.time + ' мин · ' : ''}{recipe.level ? recipe.level + ' · ' : ''}{recipe.cat}</Text>
          <View style={{ marginTop: SP.sm }}>{recipe.source === 'web' ? <Badge status="web" size="sm" /> : <Badge status={missing.length ? 'missing' : 'ready'} count={missing.length || undefined} size="sm" />}</View>
        </View>
        {onFav ? <Pressable onPress={() => onFav(recipe.id)} hitSlop={10}><Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? C.ERROR : C.MUTED} /></Pressable>
          : <Ionicons name="chevron-forward" size={18} color={C.MUTED} />}
      </View>
    </Card>
  );
}
`;

F['components/index.js'] = `export { Button, Input, Card, Badge, Dialog, Sheet, Screen, Header, Skeleton, Empty, ErrorBox, Row, RecipeRow } from './ui';
`;

F['components/SessionGate.js'] = `import React from 'react';
import { Dialog } from './ui';
import { useApp } from '../store/appState';

export default function SessionGate() {
  const app = useApp();
  if (!app || !app.kicked) return null;
  return (
    <Dialog visible onClose={app.dismissKicked} tone="danger" icon="lock-closed-outline"
      title="Вход выполнен на другом устройстве"
      text="Один аккаунт работает только на одном устройстве. Эта сессия закрыта. Войдите снова, чтобы продолжить здесь."
      confirmTitle="Ко входу" onConfirm={app.dismissKicked} />
  );
}
`;

let created = 0;
Object.keys(F).forEach((rel) => {
  const p = path.join(root, rel);
  if (fs.existsSync(p)) { console.log('exists   ' + rel); return; }
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, F[rel], 'utf8');
  created += 1;
  console.log('created  ' + rel);
});

const lp = path.join(root, 'android', 'local.properties');
if (fs.existsSync(path.join(root, 'android')) && !fs.existsSync(lp)) {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : null,
  ].filter(Boolean);
  const sdk = candidates.find((c) => fs.existsSync(c));
  if (sdk) {
    fs.writeFileSync(lp, 'sdk.dir=' + sdk.replace(/\\/g, '\\\\').replace(/:/g, '\\:') + '\n', 'utf8');
    console.log('created  android/local.properties -> ' + sdk);
  } else console.log('SDK не найден: укажи ANDROID_HOME или создай android/local.properties вручную');
}

console.log('\nПроверка импортов...');
const walk = (dir, out) => {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    if (['node_modules', '.expo', '.git', 'android', 'ios', 'server', 'serverless', '.idea'].includes(e.name)) return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
  });
  return out;
};
const resolves = (from, spec) => {
  const base = path.resolve(path.dirname(from), spec);
  return [base, base + '.js', base + '.jsx', path.join(base, 'index.js'), path.join(base, 'index.jsx')].some((p) => fs.existsSync(p) && fs.statSync(p).isFile());
};
const problems = [];
walk(root, []).forEach((f) => {
  if (!/[\\/](api|components|constants|navigation|screens|store)[\\/]/.test(f) && !['App.js', 'index.js'].includes(path.basename(f))) return;
  const text = fs.readFileSync(f, 'utf8');
  const re = /from\s+'(\.[^']*)'/g;
  let m;
  while ((m = re.exec(text)) !== null) if (!resolves(f, m[1])) problems.push(path.relative(root, f) + ' -> ' + m[1]);
});
if (problems.length) { problems.forEach((x) => console.log('  MISSING ' + x)); process.exit(1); }
console.log('Создано ' + created + ' файлов. Все импорты разрешаются.');