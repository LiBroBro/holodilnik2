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

export default function MyRecipesScreen() {
  const app = useApp();
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delId, setDelId] = useState(null);
  const [undo, setUndo] = useState(null);
  const [form, setForm] = useState({ title: '', emoji: '🍽️', ingredients: '', steps: '', notes: '', minutes: '25' });
  const [err, setErr] = useState({});

  useEffect(() => { app.loadMyRecipes(); }, [app.token]);

  const list = useMemo(() => {
    const q = norm(query);
    return arr(app.myRecipes).filter((r) => !q || norm(r.title).includes(q) || arr(r.ingredients).some((i) => norm(i).includes(q)));
  }, [app.myRecipes, query]);

  const openForm = (item) => {
    setEditing(item || null);
    setForm(item ? { title: item.title, emoji: item.emoji || '🍽️', ingredients: arr(item.ingredients).join(', '), steps: arr(item.steps).join(String.fromCharCode(10)), notes: item.notes || '', minutes: String(item.minutes || 25) } : { title: '', emoji: '🍽️', ingredients: '', steps: '', notes: '', minutes: '25' });
    setErr({}); setSheet(true);
  };

  const save = async () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Минимум 3 символа';
    if (!Number(form.minutes)) e.minutes = 'Введите число';
    setErr(e);
    if (Object.keys(e).length) return;
    const payload = {
      title: form.title.trim(), emoji: form.emoji.trim() || '🍽️', minutes: Number(form.minutes) || 20, notes: form.notes.trim(),
      ingredients: form.ingredients.split(',').map((x) => x.trim()).filter(Boolean),
      steps: form.steps.split(String.fromCharCode(10)).map((x) => x.trim()).filter(Boolean),
    };
    if (editing) await app.updateRecipe(editing.id, payload);
    else await app.createRecipe(payload);
    setSheet(false);
  };

  return (
    <Screen footer={<Button title="Новый рецепт" leftIcon="add" spread fullWidth onPress={() => openForm(null)} />}>
      <Header step="МОИ РЕЦЕПТЫ" right={<Badge status={app.online ? 'ready' : 'pending'} label={app.online ? 'СИНХРОНИЗИРОВАНО' : 'ОФЛАЙН'} size="sm" />} />
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>Моя книга рецептов</Text>
      <Text style={[T.caption, { color: C.MUTED, marginBottom: SP.lg }]}>Обновлено {timeAgo(app.syncedAt)}</Text>
      <Input value={query} onChangeText={setQuery} placeholder="Поиск по названию и ингредиентам…" icon="search-outline" />
      {list.length ? list.map((item) => (
        <Card key={item.id} onPress={() => openForm(item)} style={{ marginBottom: SP.sm }}>
          <View style={s.row}>
            <View style={s.tile}><Text style={{ fontSize: 24 }}>{item.emoji || '🍽️'}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[T.h3, { fontSize: 15, color: C.TEXT }]} numberOfLines={1}>{item.title}</Text>
              <Text style={[T.caption, { color: C.MUTED, marginTop: 2 }]} numberOfLines={1}>{item.minutes} мин · {arr(item.ingredients).length} ингредиентов</Text>
            </View>
            {app.busyIds.includes(item.id) ? <ActivityIndicator size="small" color={C.PRIMARY} /> : null}
            <Pressable onPress={() => setDelId(item.id)} hitSlop={8}><Ionicons name="trash-outline" size={18} color={C.ERROR} /></Pressable>
          </View>
        </Card>
      )) : <Empty icon="book-outline" title="Рецептов пока нет" text="Запишите свой первый рецепт — он сохранится в базу." actionTitle="Создать рецепт" onAction={() => openForm(null)} />}
      {undo ? (
        <Pressable onPress={() => { app.restoreRecipes(undo); setUndo(null); }} style={s.undoBar}>
          <Ionicons name="arrow-undo" size={16} color={C.TEXT} />
          <Text style={[T.caption, { color: C.TEXT, fontWeight: '700' }]}>Вернуть удалённый рецепт</Text>
        </Pressable>
      ) : null}
      <Sheet visible={sheet} onClose={() => setSheet(false)} title={editing ? 'Редактирование' : 'Новый рецепт'} subtitle="Сохраняется в базу данных."
        footer={<View style={{ flexDirection: 'row', gap: SP.md }}><Button title="Отмена" variant="ghost" onPress={() => setSheet(false)} style={{ flex: 1 }} /><Button title="Сохранить" variant="success" leftIcon="checkmark" onPress={save} style={{ flex: 1 }} /></View>}>
        <Input label="Название" value={form.title} onChangeText={(v) => setForm((p) => Object.assign({}, p, { title: v }))} placeholder="Плов с курицей" autoCapitalize="sentences" error={err.title} />
        <View style={{ flexDirection: 'row', gap: SP.md }}>
          <View style={{ width: 92 }}><Input label="Эмодзи" value={form.emoji} onChangeText={(v) => setForm((p) => Object.assign({}, p, { emoji: v }))} placeholder="🍽️" /></View>
          <View style={{ flex: 1 }}><Input label="Минут" value={form.minutes} onChangeText={(v) => setForm((p) => Object.assign({}, p, { minutes: v }))} keyboardType="numeric" error={err.minutes} /></View>
        </View>
        <Input label="Ингредиенты через запятую" value={form.ingredients} onChangeText={(v) => setForm((p) => Object.assign({}, p, { ingredients: v }))} placeholder="рис, курица, морковь" multiline numberOfLines={3} />
        <Input label="Шаги, каждый с новой строки" value={form.steps} onChangeText={(v) => setForm((p) => Object.assign({}, p, { steps: v }))} placeholder="Обжарьте лук" multiline numberOfLines={5} />
        <Input label="Заметки" value={form.notes} onChangeText={(v) => setForm((p) => Object.assign({}, p, { notes: v }))} placeholder="Особые указания" multiline numberOfLines={2} />
      </Sheet>
      <Dialog visible={!!delId} onClose={() => setDelId(null)} title="Удалить рецепт?" text="Можно вернуть сразу после удаления." icon="trash-outline" confirmTitle="Удалить"
        onConfirm={async () => { const snapshot = await app.deleteRecipe(delId); setUndo(snapshot); setTimeout(() => setUndo(null), 8000); }} />
    </Screen>
  );
}
