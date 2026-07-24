import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface Props {
  value: string | number;
  label: string;
  icon?: IconName;
  tone?: 'primary' | 'success' | 'danger' | 'warning' | 'info';
  style?: ViewStyle;
}

/** Tarjeta de métrica: icono + número grande + etiqueta. Para dashboards/estadísticas. */
export function StatCard({ value, label, icon, tone = 'primary', style }: Props) {
  const theme = useTheme();
  const { colors, radius, spacing, shadow } = theme;

  const toneColor: Record<NonNullable<Props['tone']>, string> = {
    primary: colors.primary,
    success: colors.success,
    danger: colors.danger,
    warning: colors.warning,
    info: colors.info,
  };
  const accent = toneColor[tone];

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          ...shadow.sm,
        },
        style,
      ]}
    >
      {icon ? (
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            backgroundColor: accent + '22',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: spacing.sm,
          }}
        >
          <Icon name={icon} size={18} color={accent} />
        </View>
      ) : null}
      <AppText variant="title" color={accent}>
        {value}
      </AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}
