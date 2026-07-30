import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Avatar, Card, ListRow, SectionHeader, SegmentedTabs, Skeleton, StatCard } from '@/components';
import { ChartLegend, HBarChart, VStackChart, type Bucket } from '@/components/charts/BarCharts';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { useTheme } from '@/theme';
import { useSession } from '@/hooks/useAuth';
import { useBarbers, useProducts, usePromotions, useServices } from '@/hooks/useCatalog';
import { useAdminAppointments, useAdminUsers } from '@/hooks/useAdmin';
import {
  appointmentsByBucket,
  countByStatus,
  revenueByBarber,
  STATUS_ORDER,
  topRequestedServices,
  usersByBucket,
  type Period,
} from '@/features/admin/analytics';
import { formatCurrency } from '@/lib/format';
import type { AppointmentStatus } from '@/types';

export default function AdminDashboard() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useSession();
  const [period, setPeriod] = useState<Period>('day');

  // Traemos una muestra (100) para calcular las gráficas; el total viene en la respuesta.
  const users = useAdminUsers(1, 100);
  const appts = useAdminAppointments(1, 100);
  const services = useServices();
  const barbers = useBarbers();
  const products = useProducts();
  const promos = usePromotions();

  const num = (v?: number) => (v ?? 0).toString();

  // Paleta de estados (colores de estado del tema) + etiquetas.
  const STATUS_META: Record<AppointmentStatus, { label: string; color: string }> = {
    pendiente: { label: 'Pendientes', color: theme.colors.warning },
    confirmada: { label: 'Confirmadas', color: theme.colors.info },
    completada: { label: 'Completadas', color: theme.colors.success },
    cancelada: { label: 'Canceladas', color: theme.colors.danger },
    no_asistio: { label: 'No asistió', color: theme.colors.tabInactive },
  };

  const apptItems = appts.data?.items ?? [];
  const userItems = users.data?.items ?? [];

  const apptChart: Bucket[] = useMemo(
    () =>
      appointmentsByBucket(apptItems, period).map((b) => ({
        label: b.label,
        segments: STATUS_ORDER.map((s) => ({ key: s, value: b.byStatus[s], color: STATUS_META[s].color })),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apptItems, period],
  );

  const userChart: Bucket[] = useMemo(
    () =>
      usersByBucket(userItems, period).map((b) => ({
        label: b.label,
        segments: [{ key: 'u', value: b.count, color: theme.colors.primary }],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userItems, period],
  );

  const statusRows = useMemo(() => {
    const counts = countByStatus(apptItems);
    return STATUS_ORDER.map((s) => ({ label: STATUS_META[s].label, value: counts[s], color: STATUS_META[s].color }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apptItems]);

  const legend = STATUS_ORDER.map((s) => ({ label: STATUS_META[s].label, color: STATUS_META[s].color }));

  // Magnitud (ranking) → un solo tono por gráfica (no arcoíris).
  const serviceRows = useMemo(
    () => topRequestedServices(apptItems, services.data ?? []).map((r) => ({ ...r, color: theme.colors.primary })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apptItems, services.data],
  );
  const revenueRows = useMemo(
    () =>
      revenueByBarber(apptItems, services.data ?? [], barbers.data ?? []).map((r) => ({
        ...r,
        color: theme.colors.success,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apptItems, services.data, barbers.data],
  );

  const loadingCharts = appts.isLoading || users.isLoading;
  const loadingCatalog = services.isLoading || barbers.isLoading;

  return (
    <AdminScreen
      title="Panel"
      subtitle="Resumen y analíticas"
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <NotificationBell onPress={() => router.push('/(admin)/notifications' as never)} />
          <Pressable
            onPress={() => router.push('/(admin)/(tabs)/settings' as never)}
            accessibilityRole="button"
            accessibilityLabel="Cambiar foto de perfil"
          >
            <Avatar uri={user?.avatar} name={user?.name} size={44} ring />
          </Pressable>
        </View>
      }
    >
      {/* Métricas rápidas */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.md }}>
        <StatCard icon="person" value={num(users.data?.total)} label="Usuarios" tone="info" />
        <StatCard icon="calendar" value={num(appts.data?.total)} label="Citas" tone="primary" />
      </View>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.md }}>
        <StatCard icon="scissors" value={num(services.data?.length)} label="Servicios" tone="success" />
        <StatCard icon="razor" value={num(barbers.data?.length)} label="Barberos" tone="warning" />
      </View>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.xl }}>
        <StatCard icon="store" value={num(products.data?.length)} label="Productos" tone="info" />
        <StatCard icon="gift" value={num(promos.data?.length)} label="Promociones" tone="danger" />
      </View>

      {/* Filtro de periodo (aplica a las gráficas de tiempo) */}
      <SegmentedTabs
        segments={[
          { value: 'day', label: 'Día' },
          { value: 'week', label: 'Semana' },
          { value: 'month', label: 'Mes' },
        ]}
        value={period}
        onChange={setPeriod}
        style={{ marginBottom: theme.spacing.lg }}
      />

      {/* Citas por periodo (apiladas por estado) */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Citas agendadas" icon="calendar" />
        {loadingCharts ? (
          <Skeleton height={150} radius={theme.radius.md} />
        ) : (
          <>
            <VStackChart buckets={apptChart} />
            <ChartLegend items={legend} />
          </>
        )}
      </Card>

      {/* Distribución por estado */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Citas por estado" icon="stats" />
        {loadingCharts ? <Skeleton height={120} radius={theme.radius.md} /> : <HBarChart rows={statusRows} />}
      </Card>

      {/* Servicios más pedidos */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Servicios más pedidos" icon="scissors" />
        {loadingCharts || loadingCatalog ? (
          <Skeleton height={120} radius={theme.radius.md} />
        ) : serviceRows.length > 0 ? (
          <HBarChart rows={serviceRows} />
        ) : (
          <AppText variant="body" muted>
            Aún no hay citas registradas.
          </AppText>
        )}
      </Card>

      {/* Ganancias por barbero (citas completadas) */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Ganancias por barbero" icon="cash" />
        {loadingCharts || loadingCatalog ? (
          <Skeleton height={120} radius={theme.radius.md} />
        ) : revenueRows.length > 0 ? (
          <HBarChart rows={revenueRows} formatValue={formatCurrency} />
        ) : (
          <AppText variant="body" muted>
            Sin citas completadas todavía.
          </AppText>
        )}
      </Card>

      {/* Usuarios nuevos por periodo */}
      <Card style={{ marginBottom: theme.spacing.xl }}>
        <SectionHeader title="Usuarios nuevos" icon="person" />
        {loadingCharts ? (
          <Skeleton height={150} radius={theme.radius.md} />
        ) : (
          <VStackChart buckets={userChart} />
        )}
      </Card>

      {/* Accesos rápidos */}
      <AppText variant="subtitle" style={{ marginBottom: theme.spacing.md }}>
        Accesos rápidos
      </AppText>
      <View style={{ gap: theme.spacing.sm }}>
        <ListRow icon="person" title="Usuarios" subtitle="Bloquear, rol y eliminar" onPress={() => router.push('/(admin)/users' as never)} />
        <ListRow icon="scissors" title="Servicios" subtitle="Crear y editar" onPress={() => router.push('/(admin)/services' as never)} />
        <ListRow icon="stats" title="Reportes" subtitle="Exportar CSV" onPress={() => router.push('/(admin)/reports' as never)} />
      </View>
    </AdminScreen>
  );
}
