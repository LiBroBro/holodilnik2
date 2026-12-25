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

export default function SearchScreen({ navigation, route }) {
  const app = useApp();
  const selected = arr(app.selected);
  const [mode, setMode] = useState('home');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('Все');
  const [web, setWeb] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (route.params && route.params.fromFridge) { setMode('home'); navigation.setParams({ fromFridge: undefined }); }
  }, [route.params, navigation]);

  const local = useMemo(() => {
    const q = norm(query);
    let list = RECIPES.map((r) => decorate(r, selected));
    if (q) list = list.filter((r) => norm(r.title).includes(q) || norm(r.cat).includes(q) || r.products.some((p) => norm(nameOf(p)).includes(q)));
    if (cat !== 'Все') list = list.filter((r) => r.cat === cat);
    return list.sort((a, b) => b.score - a.score || a.time - b.time);
  }, [query, cat, app.selected]);

  const searchWeb = async (en) => { setLoading(true); setError(null); try { setWeb(await webByIngredient(en)); } catch (e) { setError(e.message); setWeb([]); } finally { setLoading(false); } };
  const randomWeb = async () => { setLoading(true); setError(null); try { const r = await webRandom(); navigation.navigate('RecipeDetail', { recipe: r, title: r.title }); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  const openWeb = async (item) => { setLoading(true); setError(null); try { const full = await webById(item.webId); navigation.navigate('RecipeDetail', { recipe: full, title: full.title }); } catch (e) { setError(e.message); } finally { setLoading(false); } };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.BACKGROUND }} edges={['top']}>
      <View style={s.pad}>
        <Header step="ПОИСК" right={<Badge status="brand" />} />
        <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.lg }]}>Что приготовить</Text>
        <View style={s.seg}>
          {[['home', 'Из моих продуктов'], ['web', 'Из интернета']].map(([v, t]) => (
            <Pressable key={v} onPress={() => setMode(v)} style={[s.segItem, mode === v && { backgroundColor: C.PRIMARY }]}>
              <Text style={[T.caption, { color: mode === v ? C.WHITE : C.MUTED, fontWeight: '700' }]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        {mode === 'home' ? (
          <>
            <Input value={query} onChangeText={setQuery} placeholder="Блюдо или ингредиент…" icon="search-outline" style={{ marginTop: SP.md, marginBottom: SP.sm }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -SP.xl }} contentContainerStyle={{ paddingHorizontal: SP.xl, gap: SP.sm }}>
              {RECIPE_CATS.map((c) => (
                <Pressable key={c} onPress={() => setCat(c)} style={[s.chip, cat === c && s.chipActive]}>
                  <Text style={[T.caption, { color: cat === c ? C.WHITE : C.TEXT, fontWeight: '600' }]}>{c}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : (
          <>
            <Text style={[T.caption, { color: C.MUTED, marginTop: SP.md, marginBottom: SP.sm }]}>Выберите основной продукт — найдём рецепты в открытой базе</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -SP.xl }} contentContainerStyle={{ paddingHorizontal: SP.xl, gap: SP.sm }}>
              {WEB_CHIPS.map((c) => (
                <Pressable key={c.en} onPress={() => searchWeb(c.en)} style={s.chip}>
                  <Text style={[T.caption, { color: C.TEXT, fontWeight: '600' }]}>{c.ru}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Button title="Случайный рецепт" variant="secondary" leftIcon="shuffle-outline" fullWidth style={{ marginTop: SP.md }} onPress={randomWeb} />
          </>
        )}
      </View>
      {mode === 'home' ? (
        <FlatList data={local} keyExtractor={(i) => i.id} contentContainerStyle={[s.pad, { paddingTop: SP.md, paddingBottom: SP.xl }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Empty icon="search-outline" title="Ничего не найдено" text="Измените запрос или категорию." actionTitle="Сбросить" onAction={() => { setQuery(''); setCat('Все'); }} />}
          renderItem={({ item }) => <RecipeRow recipe={item} fav={arr(app.favorites).includes(item.id)} onFav={app.fav} onPress={() => navigation.navigate('RecipeDetail', { recipe: item, title: item.title })} />} />
      ) : (
        <FlatList data={loading || error ? [] : web} keyExtractor={(i) => i.id} contentContainerStyle={[s.pad, { paddingTop: SP.md, paddingBottom: SP.xl }]} showsVerticalScrollIndicator={false}
          ListEmptyComponent={loading ? <><Skeleton /><Skeleton /><Skeleton /></> : error ? <ErrorBox text={error} onRetry={() => searchWeb('chicken')} /> : <Empty icon="globe-outline" title="Выберите продукт" text="Нажмите на чипс выше или возьмите случайный рецепт." />}
          renderItem={({ item }) => <RecipeRow recipe={item} onPress={() => openWeb(item)} />} />
      )}
    </SafeAreaView>
  );
}
