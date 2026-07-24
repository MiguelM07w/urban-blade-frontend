import { Platform } from 'react-native';
import type { Role } from '@/types';

// Per the product spec: there are exactly THREE global role styles, and they differ
// ONLY in background + typography. Everything else (gold accent, components, spacing)
// is shared. A role theme is layered on top of the active light/dark color scheme by
// ThemeProvider — it overrides the background and supplies the font identity.

export interface RoleTheme {
  role: Role;
  // Background overrides (layered over the light/dark scheme).
  backgroundDark: string;
  backgroundLight: string;
  // Typography identity.
  fontFamily: string; // body
  headingFamily: string; // headings
  letterSpacing: number;
  headingTransform: 'none' | 'uppercase';
}

const sys = (android: string, ios: string) =>
  Platform.select({ android, ios, default: ios }) as string;

// Client — warm, welcoming, default sans.
export const clientTheme: RoleTheme = {
  role: 'client',
  backgroundDark: '#0B0B0D',
  backgroundLight: '#FBFAF8',
  fontFamily: sys('sans-serif', 'System'),
  headingFamily: sys('sans-serif-medium', 'System'),
  letterSpacing: 0.2,
  headingTransform: 'none',
};

// Barber — sharper, condensed, uppercase headings (a "shop" feel).
export const barberTheme: RoleTheme = {
  role: 'barber',
  backgroundDark: '#0C0F0E',
  backgroundLight: '#F4F6F5',
  fontFamily: sys('sans-serif-condensed', 'Helvetica Neue'),
  headingFamily: sys('sans-serif-condensed', 'Helvetica Neue'),
  letterSpacing: 0.6,
  headingTransform: 'uppercase',
};

// Admin — data-forward, tighter, monospaced numerals feel for headings.
export const adminTheme: RoleTheme = {
  role: 'admin',
  backgroundDark: '#0A0C10',
  backgroundLight: '#F3F4F7',
  fontFamily: sys('sans-serif', 'System'),
  headingFamily: sys('monospace', 'Menlo'),
  letterSpacing: 0,
  headingTransform: 'none',
};

export const roleThemes: Record<Role, RoleTheme> = {
  client: clientTheme,
  barber: barberTheme,
  admin: adminTheme,
};
