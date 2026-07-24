import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  errorMessage,
  GradientHeader,
  Icon,
  type IconName,
  IconButton,
  Screen,
  SegmentedTabs,
  SkeletonList,
  STATUS_ICON,
  STATUS_TONE,
  useToast,
} from '@/components';
import type { BarberPeriod } from '@/api/endpoints';
import { useTheme, useThemedStyles } from '@/theme';
import {
  useBarberAppointments,
  useMyBarber,
  useUpdateAppointmentStatus,
} from '@/hooks/useBarberDashboard';
import { APPOINTMENT_STATUS_LABELS, type Appointment, type AppointmentStatus } from '@/types';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { CobrarEfectivoModal } from '@/features/payments/CobrarEfectivoModal';
import { WalkInModal } from '@/features/walkin/WalkInModal';
import { asArray } from '@/lib/collection';
import { formatLongDate } from '@/lib/format';
import { makeBarberStyles } from '@/styles/barber.styles';

type NewStatus = 'confirmada' | 'completada' | 'cancelada' | 'no_asistio';
interface Action {
  label: string;
  icon: IconName;
  status: NewStatus;
  variant: 'primary' | 'secondary' | 'danger';
  confirm?: boolean;
}

function actionsFor(status: AppointmentStatus): Action[] {
  switch (status) {
    case 'pendiente':
      return [
        { label: 'Confirmar', icon: 'check', status: 'confirmada', variant: 'primary' },
        { label: 'Cancelar', icon: 'close', status: 'cancelada', variant: 'danger', confirm: true },
      ];
    case 'confirmada':
      return [
        { label: 'Completar', icon: 'doubleCheck', status: 'completada', variant: 'primary' },
        { label: 'No asistió', icon: 'ban', status: 'no_asistio', variant: 'secondary', confirm: true },
        { label: 'Cancelar', icon: 'close', status: 'cancelada', variant: 'danger', confirm: true },
      ];
    default:
      return [];
  }
}

function clientName(a: Appointment): string {
  return typeof a.client === 'object' && a.client ? a.client.name : 'Cliente';
}
function serviceName(a: Appointment): string {
  return typeof a.service === 'object' && a.service ? a.service.name : 'Servicio';
}

const PERIOD_LABEL: Record<BarberPeriod, string> = { day: 'Hoy', week: 'Esta semana', month: 'Este mes' };

export default function BarberAgendaScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberStyles);
  const toast = useToast();
  // Por defecto "Mes": muestra todas las citas del mes (incluidas las próximas por
  // confirmar). "Día" solo trae las de hoy y ocultaba las citas futuras.
  const [period, setPeriod] = useState<BarberPeriod>('month');
  const [chargeAppt, setChargeAppt] = useState<Appointment | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const router = useRouter();

  const { barber, isLoading: loadingBarber } = useMyBarber();
  const barberId = barber?._id;
  const appts = useBarberAppointments(barberId, period);
  const updateStatus = useUpdateAppointmentStatus(barberId);

  const SUCCESS_MSG: Record<NewStatus, string> = {
    confirmada: 'Cita confirmada.',
    completada: 'Servicio completado. Se notificó al cliente con su recibo.',
    cancelada: 'Cita cancelada.',
    no_asistio: 'Marcada como “no asistió”.',
  };

  const apply = async (a: Appointment, status: NewStatus) => {
    try {
      await updateStatus.mutateAsync({ id: a._id, body: { status } });
      toast.showSuccess(SUCCESS_MSG[status]);
    } catch (e) {
      toast.showError(e);
    }
  };

  const onAction = (a: Appointment, action: Action) => {
    if (action.confirm) {
      Alert.alert(action.label, `¿Marcar esta cita como "${action.label}"?`, [
        { text: 'No', style: 'cancel' },
        { text: 'Sí', style: 'destructive', onPress: () => apply(a, action.status) },
      ]);
    } else {
      apply(a, action.status);
    }
  };

  // El endpoint puede devolver un array o un objeto paginado { items }; coaccionamos.
  const list = asArray<Appointment>(appts.data);

  return (
    <Screen scroll padded={false} edges={['bottom']} gradient>
      <GradientHeader
        title="Agenda"
        subtitle={formatLongDate(new Date().toISOString())}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <NotificationBell onPress={() => router.push('/(barber)/notifications')} />
            <IconButton icon="refresh" variant="soft" size={40} onPress={() => appts.refetch()} />
          </View>
        }
      >
        <SegmentedTabs
          segments={[
            { value: 'day', label: 'Día' },
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mes' },
          ]}
          value={period}
          onChange={setPeriod}
        />
      </GradientHeader>

      <View style={styles.content}>
        <Button
          title="Registrar atención"
          icon="check"
          variant="secondary"
          onPress={() => setWalkInOpen(true)}
          style={{ marginBottom: theme.spacing.md }}
        />
        {loadingBarber || appts.isLoading ? (
          <SkeletonList count={3} />
        ) : !barberId ? (
          <EmptyState icon="warning" title="No encontramos tu perfil de barbero" message="Contacta al administrador." />
        ) : appts.isError ? (
          <EmptyState
            icon="warning"
            title="No pudimos cargar tus citas"
            message={errorMessage(appts.error)}
            actionLabel="Reintentar"
            actionIcon="refresh"
            onAction={() => appts.refetch()}
          />
        ) : list.length === 0 ? (
          <EmptyState icon="calendar" title={`Sin citas · ${PERIOD_LABEL[period]}`} message="Cuando tengas reservas aparecerán aquí." />
        ) : (
          list.map((a) => {
            const actions = actionsFor(a.status);
            return (
              <Card key={a._id} style={{ marginBottom: theme.spacing.md }}>
                <View style={styles.timePill}>
                  <Icon name="clock" size={14} color={theme.colors.primary} />
                  <AppText variant="label" color={theme.colors.primary}>
                    {a.startTime}
                    {a.endTime ? ` – ${a.endTime}` : ''}
                  </AppText>
                </View>

                <View style={styles.apptHead}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="subtitle">{clientName(a)}</AppText>
                    <View style={styles.metaRow}>
                      <Icon name="scissors" size={13} color={theme.colors.textMuted} />
                      <AppText variant="caption" muted>
                        {serviceName(a)}
                      </AppText>
                    </View>
                    {period !== 'day' ? (
                      <View style={styles.metaRow}>
                        <Icon name="calendar" size={13} color={theme.colors.textMuted} />
                        <AppText variant="caption" muted>
                          {formatLongDate(a.date)}
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                  <Badge
                    label={APPOINTMENT_STATUS_LABELS[a.status]}
                    tone={STATUS_TONE[a.status]}
                    icon={STATUS_ICON[a.status]}
                  />
                </View>

                {a.notes ? (
                  <AppText variant="caption" muted style={{ marginTop: 4, fontStyle: 'italic' }}>
                    “{a.notes}”
                  </AppText>
                ) : null}

                {actions.length > 0 ? (
                  <View style={styles.actions}>
                    {actions.map((act) => (
                      <Button
                        key={act.status}
                        title={act.label}
                        icon={act.icon}
                        size="sm"
                        variant={act.variant}
                        fullWidth={false}
                        style={{ flexGrow: 1, minWidth: 100 }}
                        onPress={() => onAction(a, act)}
                      />
                    ))}
                  </View>
                ) : null}

                {a.status === 'completada' ? (
                  // Rótulo neutro: la cita puede ya estar pagada (p. ej. registrada como
                  // walk-in con tarjeta) o el método real puede ser tarjeta, no efectivo.
                  // El modal que abre ya distingue "ya pagado" y ofrece ambos métodos.
                  <Button
                    title="Cobro del servicio"
                    icon="cash"
                    variant="secondary"
                    size="sm"
                    fullWidth={false}
                    style={{ marginTop: theme.spacing.md, alignSelf: 'flex-start' }}
                    onPress={() => setChargeAppt(a)}
                  />
                ) : null}
              </Card>
            );
          })
        )}
      </View>

      <CobrarEfectivoModal
        appointment={chargeAppt}
        onClose={() => setChargeAppt(null)}
        onPaid={() => appts.refetch()}
      />

      <WalkInModal visible={walkInOpen} onClose={() => setWalkInOpen(false)} onDone={() => appts.refetch()} />
    </Screen>
  );
}
