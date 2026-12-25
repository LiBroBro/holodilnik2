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

export default function LoginScreen({ navigation }) {
  const app = useApp();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [occupied, setOccupied] = useState(null);

  const submit = async (force) => {
    const e = {};
    if (!isEmail(email)) e.email = 'Введите корректную почту';
    if (!pass) e.pass = 'Введите пароль';
    setErr(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await app.login(email.trim(), pass, force === true);
    setBusy(false);
    if (res.ok) { setOccupied(null); navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }); return; }
    if (res.busy) setOccupied(res.busy);
    else setErr({ form: res.message || 'Не удалось войти' });
  };

  return (
    <Screen footer={
      <View style={{ gap: SP.sm }}>
        <Button title={occupied ? 'Войти и закрыть другую сессию' : 'Войти'} loading={busy} variant={occupied ? 'danger' : 'primary'} rightIcon="arrow-forward" spread fullWidth onPress={() => submit(!!occupied)} />
        {occupied ? <Button title="Отмена" variant="ghost" fullWidth onPress={() => setOccupied(null)} /> : null}
      </View>
    }>
      <Header step="ВХОД" right={<Badge status="brand" />} />
      <Card tone="green" style={{ marginBottom: SP.lg }}>
        <Text style={[T.label, { color: C.GREEN_DEEP, marginBottom: 5 }]}>КУХНЯ ДОМА</Text>
        <Text style={[T.medium, { color: C.TEXT, lineHeight: 20 }]}>Аккаунт хранится в базе. Войдите, чтобы продолжить.</Text>
      </Card>
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.sm }]}>С возвращением!</Text>
      <View style={{ marginTop: SP.xl }}>
        <Input label="Электронная почта" value={email} onChangeText={setEmail} placeholder="name@example.com" icon="mail-outline" keyboardType="email-address" error={err.email} />
        <Input label="Пароль" value={pass} onChangeText={setPass} placeholder="Введи пароль" isPassword error={err.pass} />
      </View>
      {err.form ? <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT }}><Text style={[T.caption, { color: C.ERROR, lineHeight: 18 }]}>{err.form}</Text></Card> : null}
      {occupied ? (
        <Card style={{ backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR, marginTop: SP.md }}>
          <View style={s.row}><Ionicons name="lock-closed" size={20} color={C.ERROR} /><Text style={[T.h3, { fontSize: 16, color: C.ERROR, flex: 1 }]}>Аккаунт занят</Text></View>
          <Text style={[T.body, { color: C.TEXT, lineHeight: 21, marginTop: SP.sm }]}>Вход выполнен на устройстве «{(occupied.device && occupied.device.name) || 'другом устройстве'}». Продолжить здесь и закрыть ту сессию?</Text>
        </Card>
      ) : null}
      <Text style={[T.caption, { color: C.MUTED, textAlign: 'center', marginTop: SP.xl }]}>Нет аккаунта? <Text style={s.link} onPress={() => navigation.navigate('Register')}>Зарегистрироваться</Text></Text>
    </Screen>
  );
}
