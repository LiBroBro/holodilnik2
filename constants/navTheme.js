import { DefaultTheme } from '@react-navigation/native';
import { C } from './theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: C.PRIMARY, background: C.BACKGROUND, card: C.SURFACE, text: C.TEXT, border: C.BORDER, notification: C.ORANGE },
};
export { navTheme };
