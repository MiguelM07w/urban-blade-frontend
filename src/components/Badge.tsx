import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import type { AppointmentStatus } from '@/types';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'primary' | 'success' | 'danger' | 'warning' | 'info';

interface Props {
  label: string;
  tone?: Tone;
  icon?: IconName;
  style?: ViewStyle;
}

export function Badge({ label, tone = 'neutral', icon, style }: Props) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;

  const map: Record<Tone, { bg: string; fg: string }> = {
    neutral: { bg: colors.surfaceAlt, fg: colors.textMuted },
    primary: { bg: colors.primarySoft, fg: colors.primary },
    success: { bg: 'rgba(61,163,93,0.16)', fg: colors.success },
    danger: { bg: 'rgba(229,72,77,0.16)', fg: colors.danger },
    warning: { bg: 'rgba(233,162,59,0.16)', fg: colors.warning },
    info: { bg: 'rgba(76,141,255,0.16)', fg: colors.info },
  };
  const c = map[tone];

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          backgroundColor: c.bg,
          borderRadius: radius.pill,
          paddingHorizontal: spacing.md,
          paddingVertical: 5,
          gap: 4,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={13} color={c.fg} /> : null}
      <AppText variant="caption" color={c.fg} weight="semibold">
        {label}
      </AppText>
    </View>
  );
}

export const STATUS_TONE: Record<AppointmentStatus, Tone> = {
  pendiente: 'warning',
  confirmada: 'info',
  completada: 'success',
  cancelada: 'danger',
  no_asistio: 'neutral',
};

export const STATUS_ICON: Record<AppointmentStatus, IconName> = {
  pendiente: 'pending',
  confirmada: 'checkCircle',
  completada: 'doubleCheck',
  cancelada: 'closeCircle',
  no_asistio: 'ban',
};
