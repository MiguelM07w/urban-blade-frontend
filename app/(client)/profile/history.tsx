import React from 'react';
import { View } from 'react-native';
import { AppText, Badge, Card, EmptyState, Icon, Screen, SkeletonList, STATUS_ICON, STATUS_TONE } from '@/components';
import { useTheme } from '@/theme';
import { useCurrentUserId, useCutHistory } from '@/hooks/useProfile';
import { APPOINTMENT_STATUS_LABELS, type Appointment } from '@/types';
import { formatShortDate } from '@/lib/format';

function label(a: Appointment, key: 'service' | 'barber'): string {
  const v = a[key];
  if (typeof v !== 'object' || !v) return key === 'service' ? 'Servicio' : 'Barbero';
  return key === 'service' ? (v as { name: string }).name : (v as { user?: { name?: string } }).user?.name ?? 'Barbero';
}

export default function HistoryScreen() {
  const theme = useTheme();
  const userId = useCurrentUserId();
  const { data, isLoading } = useCutHistory(userId);

  if (isLoading) {
    return (
      <Screen>
        <SkeletonList count={4} />
      </Screen>
    );
  }
  if (!data || data.length === 0) {
    return (
      <Screen>
        <EmptyState icon="history" title="Aún no tienes historial" message="Tus cortes aparecerán aquí." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: theme.spacing.lg }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="history" size={20} color={theme.colors.primary} />
        </View>
        <View>
          <AppText variant="subtitle">Tu historial de cortes</AppText>
          <AppText variant="caption" muted>
            {data.length} cita{data.length !== 1 ? 's' : ''}
          </AppText>
        </View>
      </View>

      {data.map((a) => (
        <Card key={a._id} style={{ marginBottom: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={STATUS_ICON[a.status] ?? 'scissors'} size={18} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle" numberOfLines={1}>
                {label(a, 'service')}
              </AppText>
              <AppText variant="caption" muted numberOfLines={1}>
                con {label(a, 'barber')} · {formatShortDate(a.date)} · {a.startTime}
              </AppText>
            </View>
            <Badge label={APPOINTMENT_STATUS_LABELS[a.status]} tone={STATUS_TONE[a.status]} />
          </View>
        </Card>
      ))}
      <View style={{ height: theme.spacing.xl }} />
    </Screen>
  );
}
