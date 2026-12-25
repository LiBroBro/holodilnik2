import { arr, norm } from './helpers';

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
