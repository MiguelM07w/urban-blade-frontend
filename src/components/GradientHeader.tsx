import React, { useEffect, useRef } from 'react';
import { Animated, Platform, View, type TextStyle, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Elemento a la izquierda cuando no hay `onBack` (p. ej. un logo). */
  left?: React.ReactNode;
  right?: React.ReactNode;
  /** Centra título/subtítulo en vez del alineado a la izquierda por defecto. */
  centerTitle?: boolean;
  /** Variante de AppText para el título — por defecto 'title' (grande). Baja a
   * 'label'/'caption' para un encabezado compacto de una sola línea. */
  titleVariant?: 'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'label';
  /** Estilo extra para el contenedor (flex:1) de título/subtítulo — p. ej. un
   * `marginRight` para correr el centro visual del texto sin tocar `left`/`right`. */
  titleBoxStyle?: ViewStyle;
  /** Ajuste fino del tamaño del título (p. ej. un par de puntos menos), sin bajar
   * de `titleVariant` — útil para encabezados "ligeramente" más compactos. */
  titleStyle?: TextStyle;
  children?: React.ReactNode;
  /** Respeta el notch superior (para headers a sangre en la parte de arriba). */
  safeTop?: boolean;
}

/** Encabezado tipo hero con degradado, bordes premium y animación de entrada. */
export function GradientHeader({
  title,
  subtitle,
  onBack,
  left,
  right,
  centerTitle = false,
  titleVariant = 'title',
  titleBoxStyle,
  titleStyle,
  children,
  safeTop = true,
}: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { spacing, colors, radius } = theme;

  /* ── Animaciones de entrada ── */
  const slideY = useRef(new Animated.Value(-18)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const lineScale = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0.12)).current;

  useEffect(() => {
    // Entrada del contenido
    Animated.parallel([
      Animated.timing(slideY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start();

    // Línea inferior se expande
    Animated.spring(lineScale, {
      toValue: 1,
      delay: 250,
      useNativeDriver: true,
      tension: 60,
      friction: 9,
    }).start();

    // Pulso suave del glow decorativo (loop)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 0.28,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0.12,
          duration: 2400,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <View
      style={{
        borderBottomLeftRadius: radius.xl + 2,
        borderBottomRightRadius: radius.xl + 2,
        ...Platform.select({
          ios: {
            shadowColor: colors.primary,
            shadowOpacity: 0.18,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: 10 },
          },
          android: {
            elevation: 10,
          },
        }),
      }}
    >
      <LinearGradient
        colors={theme.gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: (safeTop ? insets.top : 0) + spacing.lg,
          paddingBottom: spacing.xl + spacing.sm,
          paddingHorizontal: spacing.lg,
          borderBottomLeftRadius: radius.xl + 2,
          borderBottomRightRadius: radius.xl + 2,
          borderLeftWidth: 1.25,
          borderRightWidth: 1.25,
          borderBottomWidth: 2.5,
          borderColor: colors.border,
          overflow: 'hidden',
        }}
      >
        {/* ── Marco interno doble borde ── */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            bottom: 10,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.primarySoft,
            opacity: 0.55,
          }}
        />

        {/* ── Línea inferior protagonista (animada) ── */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: spacing.lg,
            right: spacing.lg,
            bottom: 0,
            height: 4,
            borderTopLeftRadius: 999,
            borderTopRightRadius: 999,
            backgroundColor: colors.primary,
            opacity: 0.95,
            transform: [{ scaleX: lineScale }],
          }}
        />

        {/* ── Refuerzos laterales ── */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 28,
            bottom: 18,
            width: 3,
            backgroundColor: colors.primarySoft,
            opacity: 0.45,
          }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            right: 0,
            top: 28,
            bottom: 18,
            width: 3,
            backgroundColor: colors.primarySoft,
            opacity: 0.28,
          }}
        />

        {/* ── Glow decorativo con pulso (animado) ── */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -30,
            right: -20,
            width: 130,
            height: 130,
            borderRadius: 65,
            backgroundColor: colors.primarySoft,
            opacity: glowPulse,
          }}
        />
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: -36,
            left: -10,
            width: 95,
            height: 95,
            borderRadius: 48,
            backgroundColor: colors.primarySoft,
            opacity: Animated.multiply(glowPulse, 0.7),
          }}
        />

        {/* ── Contenido principal (animado) ── */}
        <Animated.View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            opacity: fadeIn,
            transform: [{ translateY: slideY }],
          }}
        >
          {onBack ? (
            <IconButton
              icon="chevronBack"
              variant="soft"
              size={40}
              onPress={onBack}
            />
          ) : (
            left ?? null
          )}

          <View style={[{ flex: 1 }, titleBoxStyle]}>
            <AppText
              variant={titleVariant}
              numberOfLines={1}
              style={[centerTitle ? { textAlign: 'center' } : null, titleStyle]}
            >
              {title}
            </AppText>
            {subtitle ? (
              <AppText
                variant="caption"
                muted
                numberOfLines={1}
                style={[{ marginTop: 3 }, centerTitle ? { textAlign: 'center' } : null]}
              >
                {subtitle}
              </AppText>
            ) : null}
          </View>

          {right}
        </Animated.View>

        {/* ── Children (animados) ── */}
        {children ? (
          <Animated.View
            style={{
              marginTop: spacing.lg,
              opacity: fadeIn,
              transform: [{ translateY: slideY }],
            }}
          >
            {children}
          </Animated.View>
        ) : null}
      </LinearGradient>
    </View>
  );
}