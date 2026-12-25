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

export default function SettingsScreen() {
  const app = useApp();
  const [dialog, setDialog] = useState(null);
  return (
    <Screen footer={
      <Button title="Выйти из аккаунта" variant="danger" leftIcon="log-out-outline" spread fullWidth
        onPress={() => setDialog({ title: 'Выйти из аккаунта?', text: 'Аккаунт останется в базе. Рецепты и заметки сохранены.', icon: 'log-out-outline', confirmTitle: 'Выйти', onConfirm: app.logout })} />
    }>
      <Header step="НАСТРОЙКИ" />
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.xl }]}>Настройки</Text>
      <Card tone="muted" style={{ marginBottom: SP.lg }}>
        <View style={s.row}>
          <Ionicons name={app.online ? 'cloud-done-outline' : 'cloud-offline-outline'} size={20} color={app.online ? C.SUCCESS : C.MUTED} />
          <View style={{ flex: 1 }}>
            <Text style={[T.medium, { color: C.TEXT }]}>{app.online ? 'Всё синхронизировано' : 'Работаем офлайн'}</Text>
            <Text style={[T.caption, { color: C.MUTED, marginTop: 2, lineHeight: 18 }]}>{app.online ? 'Обновлено ' + timeAgo(app.syncedAt) : 'Изменения отправятся, когда появится сеть.'}</Text>
          </View>
        </View>
      </Card>
      <Text style={s.section}>УВЕДОМЛЕНИЯ</Text>
      <Row icon="notifications-outline" title="Напоминать об ужине" subtitle="Вечерняя подсказка" right="switch" value={app.remind} onSwitch={app.setRemind} />
      <Text style={s.section}>ДАННЫЕ</Text>
      <Row icon="snow-outline" title="Очистить холодильник" subtitle="Снять все отметки продуктов" danger
        onPress={() => setDialog({ title: 'Очистить холодильник?', text: 'Все отметки будут сняты.', icon: 'snow-outline', confirmTitle: 'Очистить', onConfirm: app.clearProducts })} />
      <Text style={[T.caption, { color: C.MUTED, textAlign: 'center', marginTop: SP.xl }]}>Что в холодильнике? · версия 1.0</Text>
      <Dialog visible={!!dialog} onClose={() => setDialog(null)} title={dialog ? dialog.title : ''} text={dialog ? dialog.text : ''}
        icon={dialog ? dialog.icon : 'alert-circle-outline'} confirmTitle={dialog ? dialog.confirmTitle : 'OK'} onConfirm={dialog ? dialog.onConfirm : undefined} />
    </Screen>
  );
}
