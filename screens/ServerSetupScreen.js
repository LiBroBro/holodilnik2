import React from 'react';
import { View, Text } from 'react-native';
import { Card, Badge, Screen, Header } from '../components';
import { C, T, SP } from '../constants/theme';

export default function ServerSetupScreen() {
  return (
    <Screen background={C.MINT} scroll={false}>
      <Header step="НАСТРОЙКА" right={<Badge status="brand" />} />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.md }]}>Нужен сервер</Text>
        <Text style={[T.body, { color: C.TEXT, lineHeight: 22, marginBottom: SP.lg }]}>
          Регистрация обязательна: аккаунты сохраняются в базу данных. Укажите адрес backend в .env (EXPO_PUBLIC_BACKEND_URL) и перезапустите приложение.
        </Text>
        <Card tone="muted"><Text style={[T.caption, { color: C.MUTED, lineHeight: 18 }]}>Без сервера вход и регистрация недоступны — локальные аккаунты не создаются.</Text></Card>
      </View>
    </Screen>
  );
}
