import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import RootNavigator from './navigation/RootNavigator';
import { AppProvider } from './store/fridgeStore';
import SessionGate from './components/SessionGate';
import { navigationRef } from './store/appState';
import { C } from './constants/tokens';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: C.PRIMARY, background: C.BACKGROUND, card: C.SURFACE, text: C.TEXT, border: C.BORDER, notification: C.ORANGE },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer ref={navigationRef} theme={theme}>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
        <SessionGate />
      </AppProvider>
    </SafeAreaProvider>
  );
}
