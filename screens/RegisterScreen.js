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

export default function RegisterScreen({ navigation }) {
  const app = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e = {};
    if (name.trim().length < 2) e.name = 'Минимум 2 символа';
    if (!isEmail(email)) e.email = 'Введите корректную почту';
    if (pass.length < 8) e.pass = 'Минимум 8 символов';
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await app.register(name.trim(), email.trim(), pass);
    setBusy(false);
    if (res.ok) navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    else setErr({ form: res.message || 'Не удалось создать аккаунт' });
  };

  return (
    <Screen footer={<Button title="Создать аккаунт" loading={busy} rightIcon="arrow-forward" spread fullWidth onPress={submit} />}>
      <Header step="РЕГИСТРАЦИЯ" right={<Badge status="brand" />} />
      <Card tone="green" style={{ marginBottom: SP.lg }}>
        <Text style={[T.label, { color: C.GREEN_DEEP, marginBottom: 5 }]}>ОБЯЗАТЕЛЬНАЯ РЕГИСТРАЦИЯ</Text>
        <Text style={[T.medium, { color: C.TEXT, lineHeight: 20 }]}>Аккаунт сохраняется в базу данных. Без регистрации приложение не работает.</Text>
      </Card>
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>Создайте аккаунт</Text>
      <View style={{ marginTop: SP.xl }}>
        <Input label="Имя" value={name} onChangeText={setName} placeholder="Как к тебе обращаться" icon="person-outline" autoCapitalize="words" maxLength={32} error={err.name} />
        <Input label="Электронная почта" value={email} onChangeText={setEmail} placeholder="name@example.com" icon="mail-outline" keyboardType="email-address" error={err.email} />
        <Input label="Пароль" value={pass} onChangeText={setPass} placeholder="Минимум 8 символов" isPassword error={err.pass} />
      </View>
      {err.form ? <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT }}><Text style={[T.caption, { color: C.ERROR, lineHeight: 18 }]}>{err.form}</Text></Card> : null}
      <Text style={[T.caption, { color: C.MUTED, textAlign: 'center', marginTop: SP.md }]}>Уже есть аккаунт? <Text style={s.link} onPress={() => navigation.navigate('Login')}>Войти</Text></Text>
    </Screen>
  );
}
