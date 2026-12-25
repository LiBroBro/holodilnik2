import React from 'react';
import { View, Pressable, ActivityIndicator } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../constants/tokens';
import { useApp } from '../store/appState';
import { BACKEND } from '../api/server';
import MainTabNavigator from './MainTabNavigator';
import ServerSetupScreen from '../screens/ServerSetupScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';
import MyRecipesScreen from '../screens/MyRecipesScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();

const options = {
  headerShown: false,
  animation: 'slide_from_right',
  contentStyle: { backgroundColor: C.BACKGROUND },
  headerStyle: { backgroundColor: C.BACKGROUND },
  headerShadowVisible: false,
  headerBackVisible: false,
  headerTitle: '',
  headerTitleStyle: { color: C.TEXT, fontSize: 17, fontWeight: '700' },
};

const backLeft = ({ navigation }) => (navigation.canGoBack() ? (
  <Pressable accessibilityRole="button" accessibilityLabel="Назад" hitSlop={12} onPress={() => navigation.goBack()}>
    <Ionicons name="arrow-back" size={26} color={C.PRIMARY} />
  </Pressable>
) : null);

export default function RootNavigator() {
  const app = useApp();

  if (!app || !app.ready || !app.sessionChecked) {
    return (
      <View style={{ flex: 1, backgroundColor: C.MINT, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={C.PRIMARY} />
      </View>
    );
  }

  if (!BACKEND) {
    return (
      <Stack.Navigator screenOptions={options}>
        <Stack.Screen name="ServerSetup" component={ServerSetupScreen} />
      </Stack.Navigator>
    );
  }

  const authed = !!app.user && !!app.token;

  if (!authed) {
    return (
      <Stack.Navigator initialRouteName="Register" screenOptions={options}>
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator initialRouteName="MainTabs" screenOptions={options}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen}
        options={({ route, navigation }) => ({ headerShown: true, headerLeft: () => backLeft({ navigation }), headerTitle: route.params && route.params.title ? route.params.title : 'Рецепт' })} />
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen}
        options={({ navigation }) => ({ headerShown: true, headerLeft: () => backLeft({ navigation }), headerTitle: 'Мои рецепты' })} />
      <Stack.Screen name="Settings" component={SettingsScreen}
        options={({ navigation }) => ({ headerShown: true, headerLeft: () => backLeft({ navigation }), headerTitle: 'Настройки' })} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}
