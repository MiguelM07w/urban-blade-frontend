import React from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { Icon } from './Icon';

interface Props {
  value: number;
  /** Si se pasa, las estrellas son tocables (modo entrada). */
  onChange?: (v: number) => void;
  size?: number;
  color?: string;
  style?: ViewStyle;
}

/** Estrellas 1–5, para mostrar una calificación o para capturarla (onChange). */
export function StarRating({ value, onChange, size = 20, color, style }: Props) {
  const theme = useTheme();
  const tint = color ?? theme.colors.primary;
  const rounded = Math.round(value);

  return (
    <View style={[{ flexDirection: 'row', gap: 4 }, style]}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= rounded;
        const star = (
          <Icon
            name={filled ? 'star' : 'starOutline'}
            size={size}
            color={filled ? tint : theme.colors.tabInactive}
          />
        );
        if (!onChange) return <View key={i}>{star}</View>;
        return (
          <Pressable key={i} onPress={() => onChange(i)} hitSlop={6}>
            {star}
          </Pressable>
        );
      })}
    </View>
  );
}
