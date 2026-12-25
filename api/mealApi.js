import { arr, norm, stripIndex } from '../constants/helpers';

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
