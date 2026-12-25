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

export default function ProfileScreen({ navigation }) {
  const app = useApp();
  const notes = arr(app.notes);
  const [noteSheet, setNoteSheet] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [nameSheet, setNameSheet] = useState(false);
  const [name, setName] = useState(app.user ? app.user.name : '');
  const [delId, setDelId] = useState(null);

  const openNote = (n) => { setEditing(n || null); setTitle(n ? n.title : ''); setText(n ? n.text : ''); setNoteSheet(true); };
  const saveNote = () => {
    if (editing) app.updNote(Object.assign({}, editing, { title: title.trim(), text: text.trim() }));
    else app.addNote(title.trim(), text.trim());
    setNoteSheet(false);
  };

  return (
    <Screen footer={<Button title="Новая заметка" leftIcon="add" spread fullWidth onPress={() => openNote(null)} />}>
      <Header step="ПРОФИЛЬ" right={<Badge status="brand" />} />
      <Text style={[T.h1, { color: C.TEXT, marginBottom: SP.xl }]}>Профиль</Text>
      <Card tone="green" style={{ marginBottom: SP.lg }}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={[T.label, { color: C.GREEN_DEEP, marginBottom: 4 }]}>АККАУНТ</Text>
            <Text style={[T.h2, { color: C.TEXT }]}>{app.user ? app.user.name : 'Гость'}</Text>
            <Text style={[T.caption, { color: C.GREEN_DEEP, marginTop: 2 }]}>{app.user ? app.user.email : ''}</Text>
            <View style={{ marginTop: SP.md }}>
              <Button title="Изменить имя" variant="secondary" size="sm" leftIcon="create-outline" onPress={() => { setName(app.user ? app.user.name : ''); setNameSheet(true); }} />
            </View>
          </View>
          <View style={s.avatar}><Text style={[T.h2, { color: C.GREEN_DEEP }]}>{(app.user ? app.user.name : 'Г').charAt(0).toUpperCase()}</Text></View>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.lg }}>
        {[[arr(app.selected).length, 'продуктов'], [arr(app.favorites).length, 'в избранном'], [arr(app.myRecipes).length, 'своих рецептов']].map(([n, l]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[T.h2, { color: C.TEXT }]}>{n}</Text>
            <Text style={[T.caption, { color: C.MUTED, textAlign: 'center' }]}>{l}</Text>
          </Card>
        ))}
      </View>
      <Text style={s.section}>МОЯ КУХНЯ</Text>
      <Row icon="book-outline" title="Мои рецепты" subtitle="Своя книга рецептов в базе" onPress={() => navigation.navigate('MyRecipes')} />
      <Row icon="options-outline" title="Настройки" subtitle="Уведомления и данные" onPress={() => navigation.navigate('Settings')} />
      <View style={[s.between, { marginTop: SP.lg, marginBottom: SP.md }]}>
        <Text style={[T.h3, { color: C.TEXT }]}>Мои заметки</Text>
        <Badge status="count" label={notes.length + ' ' + plural(notes.length, ['ЗАМЕТКА', 'ЗАМЕТКИ', 'ЗАМЕТОК'])} />
      </View>
      {notes.length ? notes.map((n) => <Row key={n.id} icon="document-text-outline" title={n.title} subtitle={n.text || 'Без текста'} onPress={() => openNote(n)} />)
        : <Empty icon="document-text-outline" title="Заметок пока нет" text="Запишите идею для ужина или список покупок." actionTitle="Создать заметку" onAction={() => openNote(null)} />}
      <Sheet visible={noteSheet} onClose={() => setNoteSheet(false)} title={editing ? 'Заметка' : 'Новая заметка'} subtitle="Идея для ужина или список покупок."
        footer={
          <View style={{ gap: SP.sm }}>
            <View style={{ flexDirection: 'row', gap: SP.md }}>
              <Button title="Отмена" variant="ghost" onPress={() => setNoteSheet(false)} style={{ flex: 1 }} />
              <Button title="Сохранить" variant="success" leftIcon="checkmark" disabled={!title.trim()} onPress={saveNote} style={{ flex: 1 }} />
            </View>
            {editing ? <Button title="Удалить заметку" variant="danger" leftIcon="trash-outline" fullWidth onPress={() => { setNoteSheet(false); setDelId(editing.id); }} /> : null}
          </View>
        }>
        <Input label="Заголовок" value={title} onChangeText={setTitle} placeholder="Купить на неделю" icon="create-outline" autoCapitalize="sentences" maxLength={60} />
        <Input label="Текст заметки" value={text} onChangeText={setText} placeholder="Что запомнить" multiline numberOfLines={4} autoCapitalize="sentences" />
      </Sheet>
      <Sheet visible={nameSheet} onClose={() => setNameSheet(false)} title="Имя профиля" subtitle="Обновится во всех экранах."
        footer={<View style={{ flexDirection: 'row', gap: SP.md }}><Button title="Отмена" variant="ghost" onPress={() => setNameSheet(false)} style={{ flex: 1 }} /><Button title="Сохранить" variant="success" leftIcon="checkmark" disabled={name.trim().length < 2} onPress={() => { app.setName(name.trim()); setNameSheet(false); }} style={{ flex: 1 }} /></View>}>
        <Input label="Имя" value={name} onChangeText={setName} placeholder="Как к тебе обращаться" icon="person-outline" autoCapitalize="words" maxLength={32} />
      </Sheet>
      <Dialog visible={!!delId} onClose={() => setDelId(null)} title="Удалить заметку?" text="Восстановить её будет нельзя." icon="trash-outline" confirmTitle="Удалить" onConfirm={() => app.delNote(delId)} />
    </Screen>
  );
}
