import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';
import { useTheme, useThemedStyles } from '@/theme';
import { makeAuthStyles } from '@/styles/auth.styles';

interface Props {
  /** Contenido del círculo de marca (monograma "UB" o un ícono). */
  icon: React.ReactNode;
  /** Etiqueta pequeña en mayúsculas encima del título (p. ej. "ACCESO"). */
  kicker: string;
  title: string;
  subtitle: string;
}

/**
 * Encabezado compartido de las pantallas de auth (login/registro/recuperar/reset):
 * marca + kicker + título + separador ornamental (línea que se desvanece + rombo) +
 * subtítulo, todo centrado. Un solo lugar para las 4 pantallas evita que se desalineen
 * entre sí con el tiempo.
 */
export function AuthHeader({ icon, kicker, title, subtitle }: Props) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);

  return (
    <View style={styles.header}>
      <View style={styles.brandMark}>{icon}</View>
      <AppText variant="label" color={theme.colors.primary} weight="bold" style={styles.kicker}>
        {kicker}
      </AppText>
      <AppText variant="title" style={styles.headerTitle}>
        {title}
      </AppText>
      <View style={styles.accentRow}>
        <LinearGradient
          colors={['transparent', theme.colors.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.accentLine}
        />
        <View style={styles.accentDot} />
        <LinearGradient
          colors={[theme.colors.primary, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.accentLine}
        />
      </View>
      <AppText variant="body" muted style={styles.subtitle}>
        {subtitle}
      </AppText>
    </View>
  );
}
