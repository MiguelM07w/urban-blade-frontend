import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { RoleBackground } from './RoleBackground';

/**
 * Fondo decorativo por rol (degradado hero + arte único según el rol activo).
 * Se usa detrás de las pantallas de admin para un look premium; el arte lo aporta
 * RoleBackground (retícula de datos para admin).
 */
export function GradientBackground({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[{ flex: 1 }, style]}>
      <RoleBackground />
      {children}
    </View>
  );
}
