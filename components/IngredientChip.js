import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, T } from '../constants/tokens';
import { s } from '../constants/styles';

export default function IngredientChip({ label, emoji, count, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      {emoji ? <Text style={{ fontSize: 13 }}>{emoji}</Text> : null}
      <Text style={[T.caption, { color: active ? C.WHITE : C.TEXT, fontWeight: '600' }]}>{label}</Text>
      {count != null ? <Text style={[T.caption, { color: active ? 'rgba(255,255,255,0.78)' : C.MUTED }]}>{count}</Text> : null}
    </Pressable>
  );
}

export function SelectedChip({ product, onRemove }) {
  return (
    <Pressable onPress={onRemove} style={s.selChip}>
      <Text style={{ fontSize: 13 }}>{product.emoji}</Text>
      <Text style={[T.caption, { color: C.GREEN_DEEP, fontWeight: '600' }]}>{product.name}</Text>
      <Ionicons name="close" size={13} color={C.GREEN_DEEP} />
    </Pressable>
  );
}

export function ProductTile({ product, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.ptile, selected && { backgroundColor: C.GREEN, borderColor: C.GREEN }]}>
      <View style={s.between}>
        <Text style={{ fontSize: 22 }}>{product.emoji}</Text>
        <View style={[s.mark, selected && { backgroundColor: C.GREEN_DEEP, borderColor: C.GREEN_DEEP }]}>
          <Ionicons name={selected ? 'checkmark' : 'add'} size={13} color={selected ? C.WHITE : C.MUTED} />
        </View>
      </View>
      <Text style={[T.caption, { color: C.TEXT, fontSize: 11 }]} numberOfLines={2}>{product.name}</Text>
    </Pressable>
  );
}
