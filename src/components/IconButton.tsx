import React from 'react';
import { Pressable, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';

interface Props {
  icon: IconName;
  onPress?: () => void;
  size?: number;
  color?: string;
  variant?: 'solid' | 'soft' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
}

/** Botón circular con un icono. */
export function IconButton({ icon, onPress, size = 44, color, variant = 'soft', disabled = false, style }: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const bg =
    variant === 'solid' ? colors.primary : variant === 'soft' ? colors.surfaceAlt : 'transparent';
  const tint = color ?? (variant === 'solid' ? colors.onPrimary : colors.text);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg,
          opacity: disabled ? 0.35 : pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} size={size * 0.5} color={tint} />
    </Pressable>
  );
}
