import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../constants/tokens';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import FridgeScreen from '../screens/FridgeScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const TABS = [
  { name: 'Home', title: 'Главная', icon: 'home', comp: HomeScreen },
  { name: 'Search', title: 'Поиск', icon: 'search', comp: SearchScreen },
  { name: 'Fridge', title: 'Холодильник', icon: 'nutrition', comp: FridgeScreen },
  { name: 'Favorites', title: 'Избранное', icon: 'heart', comp: FavoritesScreen },
  { name: 'Profile', title: 'Профиль', icon: 'person', comp: ProfileScreen },
];

export default function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: C.PRIMARY,
        tabBarInactiveTintColor: C.MUTED,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: C.BACKGROUND, borderTopColor: C.BORDER, borderTopWidth: 1,
          height: 64 + insets.bottom, paddingBottom: 8 + insets.bottom, paddingTop: 6,
          elevation: 4, shadowColor: '#000000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarIcon: ({ focused, color, size }) => {
          const t = TABS.find((x) => x.name === route.name) || TABS[0];
          return <Ionicons name={focused ? t.icon : t.icon + '-outline'} size={size} color={color} />;
        },
      })}
    >
      {TABS.map((t) => <Tab.Screen key={t.name} name={t.name} component={t.comp} options={{ title: t.title }} />)}
    </Tab.Navigator>
  );
}
