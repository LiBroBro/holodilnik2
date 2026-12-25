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

export default function HomeScreen({ navigation }) {
  const app = useApp();
  const selected = arr(app.selected);
  const ready = RECIPES.map((r) => decorate(r, selected)).filter((r) => r.missing.length === 0).slice(0, 3);
  const near = RECIPES.map((r) => decorate(r, selected)).filter((r) => r.have.length > 0 && r.missing.length > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  const open = (r) => navigation.navigate('RecipeDetail', { recipe: r, title: r.title });

  return (
    <Screen>
      <Header step={app.user ? String(app.user.name).toUpperCase() : 'ГОСТЬ'} right={<Badge status="brand" />} />
      <Text style={[T.h1, { color: C.TEXT }]}>Привет, {app.user ? app.user.name : 'друг'}!</Text>
      <Text style={[T.body, { color: C.MUTED, lineHeight: 21, marginBottom: SP.xl }]}>Смотрим, что можно приготовить прямо сейчас.</Text>
      <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.lg }}>
        {[[selected.length, 'продуктов', 'nutrition-outline'], [arr(app.favorites).length, 'в избранном', 'heart-outline'], [arr(app.myRecipes).length, 'своих рецептов', 'book-outline']].map(([n, l, i]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
            <Ionicons name={i} size={16} color={C.PRIMARY} />
            <Text style={[T.h2, { color: C.TEXT, marginTop: 6 }]}>{n}</Text>
            <Text style={[T.caption, { color: C.MUTED, textAlign: 'center' }]}>{l}</Text>
          </Card>
        ))}
      </View>
      {!app.online ? (
        <Card tone="muted" style={{ marginBottom: SP.lg }}>
          <View style={s.row}><Ionicons name="cloud-offline-outline" size={18} color={C.MUTED} /><Text style={[T.caption, { color: C.MUTED, flex: 1, lineHeight: 18 }]}>Нет сети — работаем офлайн. Изменения отправятся сами.</Text></View>
        </Card>
      ) : null}
      <Text style={s.section}>МОЖНО ПРИГОТОВИТЬ СЕЙЧАС</Text>
      {ready.length ? ready.map((r) => <RecipeRow key={r.id} recipe={r} onPress={() => open(r)} />)
        : <Empty icon="basket-outline" title="Пока нечего готовить" text="Отметь больше продуктов — подберём рецепт без докупок." actionTitle="Выбрать продукты" onAction={() => navigation.navigate('Fridge')} />}
      {near.length ? (<><Text style={s.section}>ПОЧТИ ВСЁ ЕСТЬ</Text>{near.map((r) => <RecipeRow key={r.id} recipe={r} onPress={() => open(r)} />)}</>) : null}
    </Screen>
  );
}
