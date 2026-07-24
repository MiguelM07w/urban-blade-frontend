// Shared barbershop palette (dark tones + gold/amber accent). These colors are the
// SAME for every role — only background + typography change per role (see roles.ts).

export const palette = {
  gold: '#C79A3B',
  goldSoft: '#E0BE6B',
  goldDark: '#8C6D24',

  black: '#0B0B0D',
  charcoal: '#141418',
  charcoal2: '#1C1C22',
  charcoal3: '#26262E',

  white: '#FFFFFF',
  offWhite: '#F5F4F2',
  paper: '#FBFAF8',
  paper2: '#F0EEE9',

  gray50: '#9A9AA5',
  gray40: '#6E6E78',
  gray20: '#3A3A42',

  danger: '#E5484D',
  success: '#3DA35D',
  warning: '#E9A23B',
  info: '#4C8DFF',
};

export interface ColorScheme {
  scheme: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  danger: string;
  success: string;
  warning: string;
  info: string;
  overlay: string;
  skeleton: string;
  tabInactive: string;
}

export const darkColors: ColorScheme = {
  scheme: 'dark',
  background: palette.black,
  surface: palette.charcoal,
  surfaceAlt: palette.charcoal2,
  border: palette.gray20,
  text: palette.offWhite,
  textMuted: palette.gray50,
  textInverse: palette.black,
  primary: palette.gold,
  primarySoft: 'rgba(199,154,59,0.16)',
  onPrimary: palette.black,
  danger: palette.danger,
  success: palette.success,
  warning: palette.warning,
  info: palette.info,
  overlay: 'rgba(0,0,0,0.6)',
  skeleton: palette.charcoal3,
  tabInactive: palette.gray40,
};

export const lightColors: ColorScheme = {
  scheme: 'light',
  background: palette.paper,
  surface: palette.white,
  surfaceAlt: palette.paper2,
  border: '#E2DFD8',
  text: '#1A1A1E',
  textMuted: palette.gray40,
  textInverse: palette.white,
  primary: palette.goldDark,
  primarySoft: 'rgba(140,109,36,0.12)',
  onPrimary: palette.white,
  danger: palette.danger,
  success: palette.success,
  warning: '#B5791F',
  info: '#2F6FE0',
  overlay: 'rgba(0,0,0,0.4)',
  skeleton: palette.paper2,
  tabInactive: palette.gray50,
};
