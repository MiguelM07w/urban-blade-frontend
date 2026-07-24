import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface Props {
  title: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  style?: object;
}

/** Encabezado de sección: barra dorada + icono + título, con acción opcional a la derecha. */
export function SectionHeader({ title, icon, actionLabel, onAction, style }: Props) {
  const theme = useTheme();
  const { colors, spacing } = theme;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: spacing.md,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
        <View style={{ width: 4, height: 18, borderRadius: 2, backgroundColor: colors.primary }} />
        {icon ? <Icon name={icon} size={18} color={colors.primary} /> : null}
        <AppText variant="subtitle">{title}</AppText>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
        >
          <AppText variant="caption" color={colors.primary} weight="semibold">
            {actionLabel}
          </AppText>
          <Icon name="chevronRight" size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}