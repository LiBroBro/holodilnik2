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

export default function FridgeScreen({ navigation }) {
  const app = useApp();
  const selected = arr(app.selected);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [confirm, setConfirm] = useState(false);

  const results = useMemo(() => {
    const words = norm(query).split(' ').filter(Boolean);
    return PRODUCTS.filter((p) => {
      if (cat !== 'all' && p.cat !== cat) return false;
      if (!words.length) return true;
      const hay = norm(p.name) + ' ' + norm(p.alt);
      return words.every((w) => hay.includes(w));
    }).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }, [query, cat]);

  const chosen = selected.map((id) => BY_ID[id]).filter(Boolean);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.BACKGROUND }} edges={['top']}>
      <View style={s.pad}>
        <Header step="ХОЛОДИЛЬНИК" right={<Badge status="count" label={selected.length + ' ВЫБРАНО'} size="sm" />} />
        <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.md }]}>Что есть дома</Text>
        <Input value={query} onChangeText={setQuery} placeholder="Поиск: молоко, сыр, курица…" icon="search-outline" style={{ marginBottom: SP.md }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -SP.xl }} contentContainerStyle={{ paddingHorizontal: SP.xl, gap: SP.sm }}>
          {CATS.map((c) => (
            <Pressable key={c.id} onPress={() => setCat(c.id)} style={[s.chip, cat === c.id && s.chipActive]}>
              <Text style={{ fontSize: 13 }}>{c.emoji}</Text>
              <Text style={[T.caption, { color: cat === c.id ? C.WHITE : C.TEXT, fontWeight: '600' }]}>{c.name}</Text>
              <Text style={[T.caption, { color: cat === c.id ? 'rgba(255,255,255,0.78)' : C.MUTED }]}>{c.id === 'all' ? PRODUCTS.length : CAT_COUNT[c.id]}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={[s.between, { marginTop: SP.md }]}>
          <Text style={[T.caption, { color: C.MUTED }]}>Найдено {results.length}</Text>
          <Pressable hitSlop={8} onPress={() => selected.length && setConfirm(true)}>
            <Text style={[T.caption, { color: selected.length ? C.ERROR : C.MUTED, fontWeight: '700' }]}>ОЧИСТИТЬ</Text>
          </Pressable>
        </View>
        {chosen.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -SP.xl, marginTop: SP.sm }} contentContainerStyle={{ paddingHorizontal: SP.xl, gap: 6 }}>
            {chosen.map((p) => (
              <Pressable key={p.id} onPress={() => app.toggle(p.id)} style={s.selChip}>
                <Text style={{ fontSize: 13 }}>{p.emoji}</Text>
                <Text style={[T.caption, { color: C.GREEN_DEEP, fontWeight: '600' }]}>{p.name}</Text>
                <Ionicons name="close" size={13} color={C.GREEN_DEEP} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
      <FlatList data={results} keyExtractor={(i) => i.id} numColumns={3}
        columnWrapperStyle={{ gap: SP.sm, paddingHorizontal: SP.xl }}
        contentContainerStyle={{ paddingTop: SP.sm, paddingBottom: SP.lg, gap: SP.sm }}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} initialNumToRender={18} windowSize={7}
        ListEmptyComponent={<View style={s.pad}><Empty icon="search-outline" title="Продукт не найден" text="Попробуйте другое название или отдел." actionTitle="Сбросить" onAction={() => { setQuery(''); setCat('all'); }} /></View>}
        renderItem={({ item }) => (
          <Pressable onPress={() => app.toggle(item.id)} style={({ pressed }) => [s.ptile, selected.includes(item.id) && { backgroundColor: C.GREEN, borderColor: C.GREEN }, pressed && { opacity: 0.85 }]}>
            <View style={s.between}>
              <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
              <View style={[s.mark, selected.includes(item.id) && { backgroundColor: C.GREEN_DEEP, borderColor: C.GREEN_DEEP }]}>
                <Ionicons name={selected.includes(item.id) ? 'checkmark' : 'add'} size={13} color={selected.includes(item.id) ? C.WHITE : C.MUTED} />
              </View>
            </View>
            <Text style={[T.caption, { color: C.TEXT, fontSize: 11 }]} numberOfLines={2}>{item.name}</Text>
          </Pressable>
        )} />
      <View style={s.footer}>
        <Button title={'Подобрать рецепты · ' + selected.length} disabled={!selected.length} rightIcon="arrow-forward" spread fullWidth onPress={() => navigation.navigate('Search', { fromFridge: true })} />
      </View>
      <Dialog visible={confirm} onClose={() => setConfirm(false)} title="Очистить холодильник?" text="Все отметки продуктов будут сняты." icon="snow-outline" confirmTitle="Очистить" onConfirm={app.clearProducts} />
    </SafeAreaView>
  );
}
