import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, FlatList, Pressable, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card, Badge, Dialog, Sheet, Screen, Header, Skeleton, Empty, ErrorBox, Row, RecipeRow } from '../components';
import { C, T, SP } from '../constants/tokens';
import { s } from '../constants/styles';
import { arr, norm, plural, isEmail, timeAgo } from '../constants/helpers';
import { CATS, PRODUCTS, BY_ID, CAT_COUNT, nameOf, RECIPES, RECIPE_CATS, decorate } from '../constants/catalog';
import { WEB_CHIPS, webByIngredient, webById, webRandom } from '../api/mealApi';
import { useApp } from '../store/appState';

export default function RecipeDetailScreen({ route, navigation }) {
  const app = useApp();
  const recipe = route.params ? route.params.recipe : null;
  const [cook, setCook] = useState(false);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  if (!recipe) {
    return <Screen><Header step="РЕЦЕПТ" /><Empty icon="book-outline" title="Рецепт не выбран" text="Откройте рецепт из поиска." actionTitle="К поиску" onAction={() => navigation.navigate('Search')} /></Screen>;
  }

  const selected = arr(app.selected);
  const isWeb = recipe.source === 'web';
  const rows = isWeb
    ? arr(recipe.webIngredients).map((x) => ({ name: x.name, measure: x.measure, have: selected.some((id) => norm(nameOf(id)).indexOf(norm(x.name)) !== -1 || norm(x.name).indexOf(norm(nameOf(id))) !== -1) }))
    : arr(recipe.products).map((p) => ({ name: nameOf(p), measure: 'по вкусу', have: selected.includes(p), id: p }));
  const missing = rows.filter((r) => !r.have);
  const used = rows.filter((r) => r.have && r.id).map((r) => r.id);
  const isFav = arr(app.favorites).includes(recipe.id);

  return (
    <Screen>
      <Header step={isWeb ? 'ИЗ ИНТЕРНЕТА' : 'РЕЦЕПТ'}
        right={<Pressable onPress={() => app.fav(recipe.id)} hitSlop={10}><Ionicons name={isFav ? 'heart' : 'heart-outline'} size={26} color={isFav ? C.ERROR : C.MUTED} /></Pressable>} />
      <View style={s.detailHero}>
        {recipe.image && !imgFailed ? <Image source={{ uri: recipe.image }} style={{ width: '100%', height: '100%' }} resizeMode="cover" onError={() => setImgFailed(true)} /> : <Text style={{ fontSize: 66 }}>{recipe.emoji || '🍽️'}</Text>}
      </View>
      <Text selectable style={[T.h1, { color: C.TEXT }]}>{recipe.title}</Text>
      <Text selectable style={[T.body, { color: C.MUTED, lineHeight: 22, marginTop: SP.sm }]}>{recipe.desc}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SP.md }}>
        {recipe.time ? <Badge status="neutral" label={recipe.time + ' МИН'} /> : null}
        {recipe.level ? <Badge status="neutral" label={recipe.level} /> : null}
        <Badge status="neutral" label={recipe.cat} />
        <Badge status={missing.length ? 'missing' : 'ready'} count={missing.length || undefined} />
      </View>
      <Text style={s.section}>ИНГРЕДИЕНТЫ · {rows.length}</Text>
      {rows.map((r, i) => (
        <Card key={r.name + i} padded={false} style={{ marginBottom: 8 }}>
          <View style={[s.row, { padding: 14 }]}>
            <Ionicons name={r.have ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={r.have ? C.SUCCESS : C.MUTED} />
            <Text style={[T.medium, { color: C.TEXT, flex: 1 }]}>{r.name}</Text>
            <Text style={[T.caption, { color: C.MUTED }]}>{r.measure}</Text>
          </View>
        </Card>
      ))}
      {missing.length ? <Button title="Записать недостающее в заметки" variant="outline" leftIcon="create-outline" fullWidth style={{ marginTop: SP.sm }} onPress={() => { app.addNote('Купить для «' + recipe.title + '»', missing.map((m) => m.name).join(', ')); setSaved(true); }} /> : null}
      <Text style={s.section}>ПРИГОТОВЛЕНИЕ</Text>
      {arr(recipe.steps).length ? arr(recipe.steps).map((step, i) => (
        <View key={i} style={s.step}>
          <View style={s.stepNum}><Text style={[T.caption, { color: C.GREEN_DEEP, fontWeight: '700' }]}>{i + 1}</Text></View>
          <Text selectable style={[T.body, { flex: 1, color: C.TEXT, lineHeight: 22 }]}>{step}</Text>
        </View>
      )) : <Card><Text style={[T.body, { color: C.MUTED }]}>Шаги не указаны.</Text></Card>}
      {!isWeb ? <Button title="Приготовить и списать продукты" leftIcon="restaurant-outline" fullWidth style={{ marginTop: SP.sm }} onPress={() => setCook(true)} /> : null}
      <Dialog visible={cook} onClose={() => setCook(false)} tone={used.length ? 'success' : 'danger'} icon="restaurant-outline"
        title={used.length ? 'Приготовить блюдо?' : 'Нечего списывать'}
        text={used.length ? 'Спишем: ' + used.map(nameOf).join(', ').toLowerCase() + '.' : 'Отметьте ингредиенты на вкладке «Холодильник».'}
        confirmTitle={used.length ? 'Приготовить' : 'Понятно'}
        onConfirm={() => { if (used.length) { app.consume(used); setDone(true); } }} />
      <Dialog visible={done} onClose={() => { setDone(false); if (navigation.canGoBack()) navigation.goBack(); }} tone="success" icon="checkmark-circle-outline" title="Готово!" text="Продукты списаны. Приятного аппетита!" confirmTitle="Отлично" onConfirm={() => {}} />
      <Dialog visible={saved} onClose={() => setSaved(false)} tone="success" icon="document-text-outline" title="Заметка создана" text="Список покупок добавлен в профиль." confirmTitle="Понятно" onConfirm={() => {}} />
    </Screen>
  );
}
