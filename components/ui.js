import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Switch, Modal, KeyboardAvoidingView, Platform, ActivityIndicator, Animated, Easing, PanResponder, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { C, T, R, SP } from '../constants/tokens';
import { s } from '../constants/styles';
import { arr } from '../constants/helpers';

const BTN = {
  primary: [C.ORANGE, C.TEXT, C.ORANGE], secondary: [C.GREEN, C.GREEN_DEEP, C.GREEN],
  outline: ['transparent', C.PRIMARY, C.PRIMARY], danger: [C.ERROR_SOFT, C.ERROR, C.ERROR_SOFT],
  success: [C.PRIMARY, C.WHITE, C.PRIMARY], ghost: ['transparent', C.MUTED, 'transparent'],
  soft: [C.CARD_MUTED, C.TEXT, C.CARD_MUTED],
};
const SIZES = { sm: [40, 14, 13, 15], md: [52, 20, 15, 18], lg: [60, 24, 16, 20] };

export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, leftIcon, rightIcon, spread, fullWidth, style }) {
  const v = BTN[variant] || BTN.primary;
  const z = SIZES[size] || SIZES.md;
  const off = !!disabled || !!loading;
  return (
    <Pressable accessibilityRole="button" onPress={off ? undefined : onPress} disabled={off}
      style={({ pressed }) => [s.btn, { minHeight: z[0], paddingHorizontal: z[1], backgroundColor: v[0], borderColor: v[2], justifyContent: spread ? 'space-between' : 'center', alignSelf: fullWidth ? 'stretch' : 'auto' }, pressed && !off && { opacity: 0.86, transform: [{ scale: 0.985 }] }, off && { opacity: 0.5 }, style]}>
      {loading ? <ActivityIndicator size="small" color={v[1]} /> : (
        <View style={s.btnRow}>
          {leftIcon ? <Ionicons name={leftIcon} size={z[3]} color={v[1]} /> : null}
          <Text style={[s.btnText, { color: v[1], fontSize: z[2] }]} numberOfLines={1}>{title}</Text>
        </View>
      )}
      {!loading && rightIcon ? <Ionicons name={rightIcon} size={z[3]} color={v[1]} /> : null}
    </Pressable>
  );
}

export function Input({ label, value, onChangeText, placeholder, error, icon, isPassword, keyboardType, multiline, numberOfLines = 4, style, helper, maxLength, autoCapitalize = 'none' }) {
  const [focus, setFocus] = useState(false);
  const [secure, setSecure] = useState(true);
  const anim = useRef(new Animated.Value(0)).current;
  const text = value == null ? '' : String(value);
  useEffect(() => { const a = Animated.timing(anim, { toValue: focus ? 1 : 0, duration: 140, useNativeDriver: false }); a.start(); return () => a.stop(); }, [focus, anim]);
  const borderColor = error ? C.ERROR : anim.interpolate({ inputRange: [0, 1], outputRange: [text.length ? C.BORDER_STRONG : C.BORDER, C.PRIMARY] });
  return (
    <View style={[{ marginBottom: SP.lg }, style]}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <Animated.View style={[s.field, { borderColor }, multiline && { alignItems: 'flex-start', paddingVertical: 4 }, error && { backgroundColor: '#FEF7F5' }]}>
        {icon ? <Ionicons name={icon} size={18} color={error ? C.ERROR : focus ? C.PRIMARY : C.MUTED} style={{ marginRight: 8 }} /> : null}
        <TextInput style={[s.input, multiline && { height: Math.max(72, numberOfLines * 22), textAlignVertical: 'top' }]}
          value={text} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.MUTED}
          secureTextEntry={isPassword && secure} keyboardType={keyboardType} multiline={multiline}
          maxLength={maxLength} autoCapitalize={autoCapitalize} autoCorrect selectionColor={C.PRIMARY} cursorColor={C.PRIMARY}
          returnKeyType={multiline ? 'default' : 'done'} blurOnSubmit={!multiline}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
        {isPassword ? (
          <Pressable onPress={() => setSecure((x) => !x)} hitSlop={10}><Ionicons name={secure ? 'eye-outline' : 'eye-off-outline'} size={18} color={C.MUTED} /></Pressable>
        ) : text.length ? (
          <Pressable onPress={() => onChangeText && onChangeText('')} hitSlop={10}><Ionicons name="close-circle" size={18} color={C.MUTED} /></Pressable>
        ) : null}
      </Animated.View>
      {error ? <View style={s.errRow}><Ionicons name="alert-circle" size={13} color={C.ERROR} /><Text style={s.errText}>{error}</Text></View>
        : helper ? <Text style={s.helper}>{helper}</Text> : null}
    </View>
  );
}

export function Card({ children, onPress, style, padded = true, tone = 'surface', elevated = true }) {
  const bg = tone === 'muted' ? C.CARD_MUTED : tone === 'green' ? C.GREEN : C.SURFACE;
  const base = [s.card, { backgroundColor: bg }, padded && { padding: SP.lg }, elevated && { shadowColor: '#26321F', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 2 }, style];
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.92, transform: [{ scale: 0.995 }] }]}>{children}</Pressable>;
  return <View style={base}>{children}</View>;
}

const BADGES = {
  ready: [C.SUCCESS_SOFT, C.SUCCESS, 'ВСЁ ДОМА'], missing: [C.INFO_SOFT, C.INFO, 'НЕ ХВАТАЕТ'],
  new: [C.GREEN, C.GREEN_DEEP, 'НОВОЕ'], neutral: [C.CARD_MUTED, C.MUTED, ''],
  brand: [C.GREEN, C.GREEN_DEEP, 'КУХНЯ ДОМА'], danger: [C.ERROR_SOFT, C.ERROR, 'ВАЖНО'],
  count: [C.INFO, C.WHITE, ''], web: [C.INFO_SOFT, C.INFO, 'ИНТЕРНЕТ'], pending: [C.WARNING_SOFT, C.WARNING, 'ОЖИДАЕТ'],
};
export function Badge({ status = 'neutral', label, count, size = 'md', style }) {
  const b = BADGES[status] || BADGES.neutral;
  const text = label != null ? label : b[2] + (count != null ? ' ' + count : '');
  const small = size === 'sm';
  return <View style={[s.badge, { backgroundColor: b[0] }, small && { paddingHorizontal: 9, paddingVertical: 4 }, style]}><Text style={[s.badgeText, { color: b[1], fontSize: small ? 10 : 11 }]} numberOfLines={1}>{text}</Text></View>;
}

export function Dialog({ visible, onClose, title, text, icon = 'alert-circle-outline', tone = 'danger', confirmTitle = 'Подтвердить', onConfirm, children }) {
  const op = useRef(new Animated.Value(0)).current;
  const sc = useRef(new Animated.Value(0.94)).current;
  useEffect(() => {
    if (!visible) return;
    op.setValue(0); sc.setValue(0.94);
    const a = Animated.parallel([
      Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(sc, { toValue: 1, useNativeDriver: true, bounciness: 5, speed: 14 }),
    ]);
    a.start(); return () => a.stop();
  }, [visible, op, sc]);
  const accent = tone === 'danger' ? C.ERROR : tone === 'success' ? C.SUCCESS : C.INFO;
  const soft = tone === 'danger' ? C.ERROR_SOFT : tone === 'success' ? C.SUCCESS_SOFT : C.INFO_SOFT;
  return (
    <Modal transparent visible={!!visible} animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={s.dlgRoot}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: C.SCRIM, opacity: op }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Закрыть" />
        </Animated.View>
        <SafeAreaView edges={['top', 'bottom']} style={s.dlgSafe} pointerEvents="box-none">
          <Animated.View style={[s.dlgCard, { opacity: op, transform: [{ scale: sc }] }]}>
            <View style={s.dlgHead}>
              <View style={[s.dlgIcon, { backgroundColor: soft }]}><Ionicons name={icon} size={22} color={accent} /></View>
              <Pressable onPress={onClose} hitSlop={14} accessibilityLabel="Закрыть"><Ionicons name="close" size={22} color={C.MUTED} /></Pressable>
            </View>
            <ScrollView style={{ flexGrow: 0 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={s.dlgTitle}>{title}</Text>
              {text ? <Text style={s.dlgText}>{text}</Text> : null}
              {children}
            </ScrollView>
            <View style={s.dlgActions}>
              <Button title="Отмена" variant="ghost" onPress={onClose} style={{ flex: 1 }} />
              {onConfirm ? <Button title={confirmTitle} variant={tone === 'danger' ? 'danger' : 'success'} onPress={() => { onConfirm(); if (onClose) onClose(); }} style={{ flex: 1 }} /> : null}
            </View>
          </Animated.View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function Sheet({ visible, onClose, title, subtitle, children, footer }) {
  const ty = useRef(new Animated.Value(900)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  useEffect(() => {
    if (!visible) return;
    closing.current = false; ty.setValue(900); fade.setValue(0);
    const a = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(ty, { toValue: 0, useNativeDriver: true, bounciness: 3, speed: 12 }),
    ]);
    a.start(); return () => a.stop();
  }, [visible, ty, fade]);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.parallel([
      Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(ty, { toValue: 900, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => { if (onClose) onClose(); });
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (e, g) => g.dy > 5 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (e, g) => ty.setValue(g.dy > 0 ? g.dy : g.dy * 0.12),
    onPanResponderRelease: (e, g) => { if (g.dy > 100 || g.vy > 0.85) close(); else Animated.spring(ty, { toValue: 0, useNativeDriver: true, bounciness: 5, speed: 14 }).start(); },
    onPanResponderTerminate: () => Animated.spring(ty, { toValue: 0, useNativeDriver: true }).start(),
  }), [ty]);
  const scrim = Animated.multiply(fade, ty.interpolate({ inputRange: [0, 420], outputRange: [1, 0], extrapolate: 'clamp' }));
  return (
    <Modal transparent visible={!!visible} animationType="none" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={[StyleSheet.absoluteFillObject, { backgroundColor: C.SCRIM, opacity: scrim }]}><Pressable style={{ flex: 1 }} onPress={close} /></Animated.View>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Animated.View style={[s.sheet, { transform: [{ translateY: ty }] }]}>
            <View {...pan.panHandlers} style={s.grab}><View style={s.handle} /><Text style={s.hint}>ПОТЯНИТЕ ВНИЗ, ЧТОБЫ СВЕРНУТЬ</Text></View>
            <View style={s.sheetHead}><Text style={[T.h2, { color: C.TEXT, flex: 1 }]}>{title}</Text><Pressable onPress={close} hitSlop={12}><Ionicons name="close" size={22} color={C.MUTED} /></Pressable></View>
            {subtitle ? <Text style={s.sheetSub}>{subtitle}</Text> : null}
            <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ paddingTop: SP.lg }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
            {footer ? <View style={{ paddingTop: SP.md }}>{footer}</View> : null}
            <SafeAreaView edges={['bottom']} />
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export function Screen({ children, background = C.BACKGROUND, scroll = true, footer }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: background }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
          : <View style={[{ flex: 1 }, s.pad]}>{children}</View>}
        {footer ? <View style={s.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Header({ step, right }) {
  const navigation = useNavigation();
  const canBack = navigation.canGoBack();
  return (
    <View style={s.header}>
      {canBack ? (
        <Pressable onPress={() => navigation.goBack()} style={s.backPill} accessibilityRole="button" accessibilityLabel="Назад">
          <Ionicons name="arrow-back" size={13} color={C.TEXT} /><Text style={[T.label, { color: C.TEXT }]}>НАЗАД</Text>
        </Pressable>
      ) : <View />}
      {step ? <Text style={[T.label, { color: C.MUTED, flexShrink: 1 }]} numberOfLines={1}>{step}</Text> : null}
      {right || <View />}
    </View>
  );
}

export function Skeleton() {
  const p = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(p, { toValue: 0.4, duration: 650, useNativeDriver: true }),
    ]));
    l.start(); return () => l.stop();
  }, [p]);
  return (
    <Card style={{ marginBottom: 10 }}>
      <Animated.View style={[s.row, { opacity: p }]}>
        <View style={[s.tile, { backgroundColor: C.CARD_MUTED }]} />
        <View style={{ flex: 1, gap: 8 }}>
          <View style={{ height: 12, width: '78%', backgroundColor: C.CARD_MUTED, borderRadius: 6 }} />
          <View style={{ height: 12, width: '46%', backgroundColor: C.CARD_MUTED, borderRadius: 6 }} />
        </View>
      </Animated.View>
    </Card>
  );
}

export function Empty({ icon = 'leaf-outline', title, text, actionTitle, onAction }) {
  return (
    <Card style={{ alignItems: 'center', marginBottom: 10 }}>
      <View style={s.circle}><Ionicons name={icon} size={26} color={C.GREEN_DEEP} /></View>
      <Text style={[T.h3, { color: C.TEXT, textAlign: 'center', marginBottom: 6 }]}>{title}</Text>
      {text ? <Text style={[T.body, { color: C.MUTED, textAlign: 'center', lineHeight: 21 }]}>{text}</Text> : null}
      {actionTitle ? <Button title={actionTitle} onPress={onAction} fullWidth style={{ marginTop: SP.lg }} /> : null}
    </Card>
  );
}

export function ErrorBox({ text, onRetry }) {
  return (
    <Card style={{ alignItems: 'center', backgroundColor: C.ERROR_SOFT, borderColor: C.ERROR_SOFT, marginBottom: 10 }}>
      <View style={[s.circle, { backgroundColor: C.WHITE }]}><Ionicons name="cloud-offline-outline" size={26} color={C.ERROR} /></View>
      <Text style={[T.h3, { color: C.ERROR, marginBottom: 6 }]}>Не удалось загрузить</Text>
      <Text style={[T.body, { color: C.TEXT, textAlign: 'center', lineHeight: 21 }]}>{text}</Text>
      <Button title="Повторить" leftIcon="refresh" onPress={onRetry} fullWidth style={{ marginTop: SP.lg }} />
    </Card>
  );
}

export function Row({ icon, title, subtitle, onPress, right = 'chevron', value, onSwitch, danger }) {
  return (
    <Card onPress={onPress} padded={false} style={{ marginBottom: 10 }}>
      <View style={[s.row, { padding: 14 }]}>
        <View style={[s.rowIcon, danger && { backgroundColor: C.ERROR_SOFT }]}><Ionicons name={icon} size={17} color={danger ? C.ERROR : C.TEXT} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[T.medium, { color: danger ? C.ERROR : C.TEXT }]} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={[T.caption, { color: C.MUTED, marginTop: 2 }]} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
        {right === 'chevron' ? <Ionicons name="chevron-forward" size={18} color={C.MUTED} /> : null}
        {right === 'switch' ? <Switch value={!!value} onValueChange={onSwitch} trackColor={{ false: C.BORDER, true: C.PRIMARY }} thumbColor={C.WHITE} /> : null}
      </View>
    </Card>
  );
}

export function RecipeRow({ recipe, onPress, fav, onFav }) {
  const missing = arr(recipe.missing);
  return (
    <Card onPress={onPress} style={{ marginBottom: 10 }}>
      <View style={s.row}>
        <View style={s.tile}>
          {recipe.image ? <Image source={{ uri: recipe.image }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Text style={{ fontSize: 24 }}>{recipe.emoji || '🍽️'}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[T.h3, { fontSize: 16, color: C.TEXT }]} numberOfLines={2}>{recipe.title}</Text>
          <Text style={[T.caption, { color: C.MUTED, marginTop: 4 }]} numberOfLines={1}>{recipe.time ? recipe.time + ' мин · ' : ''}{recipe.level ? recipe.level + ' · ' : ''}{recipe.cat}</Text>
          <View style={{ marginTop: SP.sm }}>{recipe.source === 'web' ? <Badge status="web" size="sm" /> : <Badge status={missing.length ? 'missing' : 'ready'} count={missing.length || undefined} size="sm" />}</View>
        </View>
        {onFav ? <Pressable onPress={() => onFav(recipe.id)} hitSlop={10}><Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? C.ERROR : C.MUTED} /></Pressable>
          : <Ionicons name="chevron-forward" size={18} color={C.MUTED} />}
      </View>
    </Card>
  );
}
