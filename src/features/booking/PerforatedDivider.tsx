import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';

/** Línea de "corte" tipo ticket real — puntos, no un borde dashed (inconsistente entre plataformas). */
export function PerforatedDivider() {
  const theme = useTheme();
  const dots = Array.from({ length: 26 });
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {dots.map((_, i) => (
        <View key={i} style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: theme.colors.border }} />
      ))}
    </View>
  );
}
