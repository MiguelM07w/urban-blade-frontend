import React, { useRef } from 'react';
import { Animated, Pressable, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padded?: boolean;
  elevated?: boolean;
  /** 'surface' (por defecto) o 'gradient' (fondo tipo hero de marca). */
  variant?: 'surface' | 'gradient';
}

export function Card({
  children,
  onPress,
  style,
  padded = true,
  elevated = true,
  variant = 'surface',
}: Props) {
  const theme = useTheme();
  const { colors, radius, spacing, shadow } = theme;

  const scale = useRef(new Animated.Value(1)).current;
  const animate = (to: number) =>
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();

  const base: ViewStyle = {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: padded ? spacing.lg : 0,
    overflow: 'hidden',
    ...(elevated ? shadow.card : {}),
  };

  const inner =
    variant === 'gradient' ? (
      <LinearGradient
        colors={theme.gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={base}
      >
        {children}
      </LinearGradient>
    ) : (
      <View style={[base, { backgroundColor: colors.surface }]}>
        {children}
      </View>
    );

  if (onPress) {
    return (
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        <Pressable
          onPress={onPress}
          onPressIn={() => animate(0.985)}
          onPressOut={() => animate(1)}
          style={{ borderRadius: radius.lg }}
        >
          {inner}
        </Pressable>
      </Animated.View>
    );
  }

  return <View style={style}>{inner}</View>;
}