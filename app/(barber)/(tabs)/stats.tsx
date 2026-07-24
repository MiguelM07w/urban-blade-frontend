import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  AppText,
  Card,
  GradientHeader,
  Icon,
  Screen,
  SectionHeader,
  SegmentedTabs,
  Skeleton,
  SkeletonList,
  StatCard,
} from '@/components';
import { VStackChart, type Bucket } from '@/components/charts/BarCharts';
import { useTheme, useThemedStyles } from '@/theme';
import {
  useBarberAppointments,
  useBarberStatsData,
  useMyBarber,
} from '@/hooks/useBarberDashboard';
import { useServices } from '@/hooks/useCatalog';
import { earningsByBucket, earningsTotals, type Period } from '@/features/admin/analytics';
import { asArray } from '@/lib/collection';
import { formatCurrency } from '@/lib/format';
import type { Appointment } from '@/types';
import { makeBarberStyles } from '@/styles/barber.styles';

export default function BarberStatsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberStyles);
  const [period, setPeriod] = useState<Period>('day');

  const { barber, isLoading: loadingBarber } = useMyBarber();
  const stats = useBarberStatsData(barber?._id);
  // Citas del mes (para calcular ingresos) + servicios (para los precios).
  const appts = useBarberAppointments(barber?._id, 'month');
  const services = useServices();

  const s = stats.data;
  const completionRate = s && s.total > 0 ? Math.round((s.completadas / s.total) * 100) : 0;

  const apptItems = asArray<Appointment>(appts.data);
  const svc = services.data ?? [];
  const totals = useMemo(() => earningsTotals(apptItems, svc), [apptItems, svc]);
  const earningsChart: Bucket[] = useMemo(
    () =>
      earningsByBucket(apptItems, svc, period).map((b) => ({
        label: b.label,
        segments: [{ key: 'e', value: b.amount, color: theme.colors.primary }],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apptItems, svc, period],
  );

  const loadingEarnings = loadingBarber || appts.isLoading || services.isLoading;

  return (
    <Screen scroll padded={false} edges={['bottom']}>
      <GradientHeader title="Métricas" subtitle={barber?.user?.name ?? 'Tu desempeño'} />

      <View style={styles.content}>
        {loadingBarber || stats.isLoading ? (
          <SkeletonList count={2} />
        ) : (
          <>
            {/* Ganancias */}
            <SectionHeader title="Ganancias" icon="cash" />
            {loadingEarnings ? (
              <Skeleton height={80} radius={theme.radius.md} />
            ) : (
              <>
                <View style={styles.statsGrid}>
                  <StatCard icon="cash" value={formatCurrency(totals.day)} label="Hoy" tone="success" />
                  <StatCard icon="calendar" value={formatCurrency(totals.week)} label="Esta semana" tone="primary" />
                </View>
                <View style={[styles.statsGrid, { marginBottom: theme.spacing.md }]}>
                  <StatCard icon="stats" value={formatCurrency(totals.month)} label="Este mes" tone="info" />
                </View>

                <Card>
                  <SectionHeader title="Ingresos por periodo" icon="stats" />
                  <SegmentedTabs
                    segments={[
                      { value: 'day', label: 'Día' },
                      { value: 'week', label: 'Semana' },
                      { value: 'month', label: 'Mes' },
                    ]}
                    value={period}
                    onChange={setPeriod}
                    style={{ marginBottom: theme.spacing.md }}
                  />
                  <VStackChart buckets={earningsChart} formatValue={(n) => `$${Math.round(n)}`} />
                </Card>
              </>
            )}

            {/* Citas */}
            <SectionHeader title="Citas" icon="calendar" style={{ marginTop: theme.spacing.xl }} />
            <View style={styles.statsGrid}>
              <StatCard icon="calendar" value={s?.total ?? 0} label="Citas totales" tone="info" />
              <StatCard icon="doubleCheck" value={s?.completadas ?? 0} label="Completadas" tone="success" />
            </View>
            <View style={styles.statsGrid}>
              <StatCard icon="close" value={s?.canceladas ?? 0} label="Canceladas" tone="danger" />
              <StatCard icon="ban" value={s?.noAsistio ?? 0} label="No asistió" tone="warning" />
            </View>

            <Card style={{ marginTop: theme.spacing.md }}>
              <SectionHeader title="Tasa de finalización" icon="stats" />
              <AppText variant="display" color={theme.colors.primary}>
                {completionRate}%
              </AppText>
              <View
                style={{
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: theme.colors.surfaceAlt,
                  overflow: 'hidden',
                  marginTop: theme.spacing.sm,
                }}
              >
                <View
                  style={{
                    height: '100%',
                    width: `${completionRate}%`,
                    backgroundColor: theme.colors.primary,
                    borderRadius: 5,
                  }}
                />
              </View>
            </Card>

            <Card style={{ marginTop: theme.spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    backgroundColor: theme.colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="star" size={24} color={theme.colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="title">{barber?.rating?.toFixed(1) ?? '—'}</AppText>
                  <AppText variant="caption" muted>
                    Calificación · {barber?.totalReviews ?? 0} reseñas
                  </AppText>
                </View>
              </View>
            </Card>
          </>
        )}
      </View>
    </Screen>
  );
}
