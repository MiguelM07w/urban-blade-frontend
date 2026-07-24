import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: IconName;
  iconRight?: IconName;
  style?: ViewStyle;
}

const HEIGHTS: Record<Size, number> = { sm: 42, md: 52, lg: 58 };

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = true,
  icon,
  iconRight,
  style,
}: Props) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const isDisabled = disabled || loading;

  // Feedback táctil: escala sutil al presionar (Animated nativo, sin Reanimated).
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 0 }).start();

  // Feedback de relleno para el botón "ghost" (sin fondo): se ilumina al tocar.
  const press = useRef(new Animated.Value(0)).current;
  const pressTo = (to: number) =>
    Animated.timing(press, { toValue: to, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();

  // ── Shimmer (brillo deslizante) — primary y ghost ──
  const [w, setW] = useState(0);
  const shimmer = useRef(new Animated.Value(0)).current;
  const canShimmer = (variant === 'primary' || variant === 'ghost') && !isDisabled && w > 0;
  useEffect(() => {
    if (!canShimmer) return;
    shimmer.setValue(0);
    // Un destello que entra, cruza y sale; luego descansa unos segundos.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.delay(2400),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [canShimmer, variant, shimmer]);

  const fg: Record<Variant, string> = {
    primary: colors.onPrimary,
    secondary: colors.text,
    ghost: colors.primary,
    danger: '#fff',
  };

  const content = loading ? (
    <ActivityIndicator color={fg[variant]} />
  ) : (
    <View style={styles.row}>
      {icon ? <Icon name={icon} size={18} color={fg[variant]} style={{ marginRight: spacing.sm }} /> : null}
      <AppText variant="label" color={fg[variant]} style={{ fontSize: 16 }}>
        {title}
      </AppText>
      {iconRight ? <Icon name={iconRight} size={18} color={fg[variant]} style={{ marginLeft: spacing.sm }} /> : null}
    </View>
  );

  const height = HEIGHTS[size];
  const baseInner: ViewStyle = {
    height,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  };

  // Movimiento y aparición del destello (fade-in/out para que se sienta como luz real).
  const shimmerTranslate = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-w * 0.65, w * 1.35],
  });
  const shimmerOpacity = shimmer.interpolate({
    inputRange: [0, 0.12, 0.5, 0.86, 1],
    outputRange: [0, 1, 1, 1, 0],
  });

  // Banda de brillo reutilizable (núcleo brillante + caída suave, ligeramente inclinada).
  const renderShimmer = (core: string, mid: string) =>
    canShimmer ? (
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -height,
          bottom: -height,
          width: Math.max(58, w * 0.42),
          opacity: shimmerOpacity,
          transform: [{ translateX: shimmerTranslate }, { rotate: '18deg' }],
        }}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0)', mid, core, mid, 'rgba(255,255,255,0)']}
          locations={[0, 0.36, 0.5, 0.64, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    ) : null;

  // Destello final: cuando la luz termina de cruzar, una chispa brilla arriba a la derecha.
  const glintOpacity = shimmer.interpolate({
    inputRange: [0, 0.72, 0.86, 0.95, 1],
    outputRange: [0, 0, 1, 0.5, 0],
  });
  const glintScale = shimmer.interpolate({
    inputRange: [0.72, 0.86, 1],
    outputRange: [0.3, 1, 0.55],
  });
  const glintRotate = shimmer.interpolate({
    inputRange: [0.72, 1],
    outputRange: ['-25deg', '70deg'],
  });
  const SP = 20;
  const renderGlint = () =>
    canShimmer ? (
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -SP / 2,
          right: -SP / 2,
          width: SP,
          height: SP,
          opacity: glintOpacity,
          transform: [{ scale: glintScale }, { rotate: glintRotate }],
          zIndex: 5,
        }}
      >
        {/* Halo dorado suave */}
        <View
          style={{
            position: 'absolute',
            left: SP / 2 - 9,
            top: SP / 2 - 9,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: 'rgba(255,196,84,0.55)',
          }}
        />
        {/* Rayos de la estrella (4 puntas), blanco cálido */}
        <View style={{ position: 'absolute', left: SP / 2 - 1, top: 0, width: 2, height: SP, borderRadius: 1, backgroundColor: 'rgba(255,240,205,0.98)' }} />
        <View style={{ position: 'absolute', top: SP / 2 - 1, left: 0, width: SP, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,240,205,0.98)' }} />
        {/* Núcleo brillante */}
        <View
          style={{
            position: 'absolute',
            left: SP / 2 - 3,
            top: SP / 2 - 3,
            width: 6,
            height: 6,
            backgroundColor: '#fff',
            transform: [{ rotate: '45deg' }],
          }}
        />
      </Animated.View>
    ) : null;

  return (
    <Animated.View
      style={[
        { transform: [{ scale }], width: fullWidth ? '100%' : undefined, opacity: isDisabled ? 0.5 : 1 },
        variant === 'primary' && !isDisabled ? theme.shadow.gold : null,
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        onPressIn={() => {
          animate(0.97);
          if (variant === 'ghost') pressTo(1);
        }}
        onPressOut={() => {
          animate(1);
          if (variant === 'ghost') pressTo(0);
        }}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={{ borderRadius: radius.md, overflow: 'hidden' }}
      >
        {variant === 'primary' ? (
          <LinearGradient
            colors={theme.gradients.gold}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={baseInner}
            onLayout={(e) => setW(e.nativeEvent.layout.width)}
          >
            {/* Gloss superior estático: da sensación de superficie pulida/vidriada. */}
            <LinearGradient
              pointerEvents="none"
              colors={['rgba(255,255,255,0.38)', 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0)']}
              locations={[0, 0.45, 1]}
              style={[StyleSheet.absoluteFill, { height: height * 0.6 }]}
            />
            {content}
            {/* Destello diagonal brillante que se desliza */}
            {renderShimmer('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.28)')}
          </LinearGradient>
        ) : variant === 'ghost' ? (
          <View
            style={[baseInner, { borderWidth: 1.5, borderColor: colors.primary, overflow: 'hidden' }]}
            onLayout={(e) => setW(e.nativeEvent.layout.width)}
          >
            {/* Tinte sutil para que no se vea plano/vacío. */}
            <LinearGradient
              pointerEvents="none"
              colors={[colors.primarySoft, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={[StyleSheet.absoluteFill, { opacity: 0.5 }]}
            />
            {/* Relleno dorado que aparece al presionar. */}
            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.primarySoft, opacity: press }]}
            />
            {content}
            {/* Mismo destello brillante del primary. */}
            {renderShimmer('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.28)')}
          </View>
        ) : (
          <View
            style={[
              baseInner,
              {
                backgroundColor: variant === 'secondary' ? colors.surfaceAlt : colors.danger,
              },
            ]}
          >
            {content}
          </View>
        )}
      </Pressable>

      {/* Chispa dorada final, sobre el borde superior derecho (fuera del recorte). */}
      {renderGlint()}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
