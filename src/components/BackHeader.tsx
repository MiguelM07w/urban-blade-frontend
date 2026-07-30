import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

interface Props {
  title: string;
}

/** Encabezado propio para pantallas secundarias (sin header nativo): flecha de
 * regreso + título, simple y transparente — mismo estilo que Notificaciones. */
export function BackHeader({ title }: Props) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs, marginBottom: theme.spacing.lg }}>
      <IconButton icon="chevronBack" variant="ghost" size={36} onPress={() => router.back()} />
      <AppText variant="subtitle">{title}</AppText>
    </View>
  );
}
