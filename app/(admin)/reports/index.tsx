import React, { useMemo } from 'react';
import { Share, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Badge, Button, Card, SectionHeader, Skeleton, StatCard, STATUS_TONE, useToast } from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useAdminAppointments, useAdminUsers } from '@/hooks/useAdmin';
import { APPOINTMENT_STATUS_LABELS, type Appointment, type AppointmentStatus } from '@/types';

const STATUSES: AppointmentStatus[] = ['pendiente', 'confirmada', 'completada', 'cancelada', 'no_asistio'];

function toCsv(items: Appointment[]): string {
  const header = 'fecha,inicio,fin,estado,cliente,servicio,barbero';
  const val = (v: unknown) => (typeof v === 'object' && v && '_id' in v ? (v as { _id: string })._id : String(v ?? ''));
  const rows = items.map((a) =>
    [a.date, a.startTime, a.endTime, a.status, val(a.client), val(a.service), val(a.barber)].join(','),
  );
  return [header, ...rows].join('\n');
}

export default function AdminReports() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const users = useAdminUsers(1, 1);
  const appts = useAdminAppointments(1, 100); // muestra hasta 100 para el reporte

  const counts = useMemo(() => {
    const c: Record<AppointmentStatus, number> = {
      pendiente: 0,
      confirmada: 0,
      completada: 0,
      cancelada: 0,
      no_asistio: 0,
    };
    for (const a of appts.data?.items ?? []) c[a.status] += 1;
    return c;
  }, [appts.data]);

  const onExport = async () => {
    const items = appts.data?.items ?? [];
    if (items.length === 0) return toast.show({ message: 'No hay datos para exportar.' });
    try {
      await Share.share({ title: 'Reporte de citas (CSV)', message: toCsv(items) });
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen title="Reportes" subtitle="Métricas y exportación" onBack={() => router.back()}>
      {appts.isLoading ? (
        <Skeleton height={90} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
            <StatCard icon="person" value={users.data?.total ?? 0} label="Usuarios" tone="info" />
            <StatCard icon="calendar" value={appts.data?.total ?? 0} label="Citas totales" tone="primary" />
          </View>

          <Card style={{ marginBottom: theme.spacing.lg }}>
            <SectionHeader title="Citas por estado" icon="stats" />
            {STATUSES.map((s) => (
              <View
                key={s}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: theme.spacing.sm }}
              >
                <Badge label={APPOINTMENT_STATUS_LABELS[s]} tone={STATUS_TONE[s]} />
                <AppText variant="subtitle">{counts[s]}</AppText>
              </View>
            ))}
            <AppText variant="caption" muted style={{ marginTop: theme.spacing.sm }}>
              Basado en las últimas {appts.data?.items.length ?? 0} citas.
            </AppText>
          </Card>

          <Button title="Exportar CSV" icon="share" onPress={onExport} />
          <View style={{ height: theme.spacing.xxl }} />
        </>
      )}
    </AdminScreen>
  );
}
