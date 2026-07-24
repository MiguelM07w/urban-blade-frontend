import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import type { Role } from '@/types';
import { useAuthStore } from '@/stores/auth.store';
import { darkColors, lightColors, type ColorScheme } from './colors';
import { buildGradients, type ThemeGradients } from './gradients';
import { roleThemes, type RoleTheme } from './roles';
import { fontSizes, fontWeights, radius, shadow, spacing } from './tokens';

export interface Theme {
  role: Role;
  isDark: boolean;
  colors: ColorScheme;
  gradients: ThemeGradients;
  roleTheme: RoleTheme;
  spacing: typeof spacing;
  radius: typeof radius;
  fontSizes: typeof fontSizes;
  fontWeights: typeof fontWeights;
  shadow: typeof shadow;
  fonts: {
    body: string;
    heading: string;
    letterSpacing: number;
    headingTransform: 'none' | 'uppercase';
  };
}

function buildTheme(role: Role, isDark: boolean): Theme {
  const base = isDark ? darkColors : lightColors;
  const roleTheme = roleThemes[role];
  // Role themes override ONLY the background (typography comes via `fonts`).
  const colors: ColorScheme = {
    ...base,
    background: isDark ? roleTheme.backgroundDark : roleTheme.backgroundLight,
  };
  return {
    role,
    isDark,
    colors,
    gradients: buildGradients(isDark),
    roleTheme,
    spacing,
    radius,
    fontSizes,
    fontWeights,
    shadow,
    fonts: {
      body: roleTheme.fontFamily,
      heading: roleTheme.headingFamily,
      letterSpacing: roleTheme.letterSpacing,
      headingTransform: roleTheme.headingTransform,
    },
  };
}

const ThemeContext = createContext<Theme>(buildTheme('client', true));

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const role = useAuthStore((s) => s.user?.role) ?? 'client';
  const isDark = scheme !== 'light';
  const theme = useMemo(() => buildTheme(role, isDark), [role, isDark]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

/** Memoized themed StyleSheet factory. Keeps StyleSheets in the /styles folder. */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}