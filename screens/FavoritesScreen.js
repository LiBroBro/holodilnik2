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

export default function FavoritesScreen({ navigation }) {
  const app = useApp();
  const list = RECIPES.filter((r) => arr(app.favorites).includes(r.id)).map((r) => decorate(r, arr(app.selected)));
  return (
    <Screen>
      <Header step="ИЗБРАННОЕ" right={<Badge status="brand" />} />
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>Избранное</Text>
      <Text style={[T.body, { color: C.MUTED, marginBottom: SP.lg }]}>{list.length} {plural(list.length, ['рецепт', 'рецепта', 'рецептов'])} сохранено</Text>
      {list.length ? list.map((r) => <RecipeRow key={r.id} recipe={r} fav onFav={app.fav} onPress={() => navigation.navigate('RecipeDetail', { recipe: r, title: r.title })} />)
        : <Empty icon="heart-outline" title="Здесь пока пусто" text="Нажимайте на сердечко у рецепта." actionTitle="Найти рецепты" onAction={() => navigation.navigate('Search')} />}
    </Screen>
  );
}
