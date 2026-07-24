import React, { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, View } from 'react-native';
import { useQueries } from '@tanstack/react-query';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Screen,
  SegmentedTabs,
  SkeletonList,
  STATUS_ICON,
  STATUS_TONE,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import {
  useAvailableSlots,
  useCancelAppointment,
  useConfirmAppointment,
  useMyAppointments,
  useRescheduleAppointment,
} from '@/hooks/useAppointments';
import { APPOINTMENT_STATUS_LABELS, type Appointment } from '@/types';
import { ReviewModal } from '@/features/reviews/ReviewModal';
import { useCurrentUserId } from '@/hooks/useProfile';
import { reviewsReadApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { formatLongDate, toApiDate } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function serviceName(a: Appointment): string {
  return typeof a.service === 'object' && a.service ? a.service.name : 'Servicio';
}
function barberName(a: Appointment): string {
  return typeof a.barber === 'object' && a.barber ? a.barber.user?.name ?? 'Barbero' : 'Barbero';
}
function barberId(a: Appointment): string {
  return typeof a.barber === 'object' && a.barber ? a.barber._id : a.barber;
}
function serviceId(a: Appointment): string {
  return typeof a.service === 'object' && a.service ? a.service._id : a.service;
}

export default function AppointmentsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const { upcoming, past, isLoading, isError, refetch } = useMyAppointments();

  const confirm = useConfirmAppointment();
  const cancel = useCancelAppointment();
  const [rescheduleFor, setRescheduleFor] = useState<Appointment | null>(null);
  const [reviewFor, setReviewFor] = useState<Appointment | null>(null);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());
  const userId = useCurrentUserId();

  const list = tab === 'upcoming' ? upcoming : past;

  // Detecta qué citas completadas ya reseñó ESTE cliente, consultando las reseñas de
  // sus barberos (persiste tras recargar, sin depender del estado local de la sesión).
  const completedBarberIds = useMemo(() => {
    const ids = new Set<string>();
    for (const a of past) if (a.status === 'completada') ids.add(barberId(a));
    return [...ids];
  }, [past]);
  const reviewQueries = useQueries({
    queries: completedBarberIds.map((bid) => ({
      queryKey: qk.reviews.byBarber(bid),
      queryFn: () => reviewsReadApi.byBarber(bid),
    })),
  });
  const serverReviewed = new Set<string>();
  for (const q of reviewQueries) {
    for (const r of q.data ?? []) {
      const cid = typeof r.client === 'object' && r.client ? r.client._id : r.client;
      if (cid === userId) serverReviewed.add(r.appointment);
    }
  }
  const isReviewed = (a: Appointment) => serverReviewed.has(a._id) || reviewedIds.has(a._id);

  const onConfirm = async (a: Appointment) => {
    try {
      await confirm.mutateAsync(a._id);
      toast.showSuccess('Cita confirmada (doble check).');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onCancel = (a: Appointment) => {
    Alert.alert('Cancelar cita', '¿Seguro que quieres cancelar esta cita?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancel.mutateAsync({ id: a._id, body: {} });
            toast.showSuccess('Cita cancelada.');
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <AppText variant="title" style={{ marginBottom: theme.spacing.lg }}>
        Mis citas
      </AppText>

      <SegmentedTabs
        segments={[
          { value: 'upcoming', label: 'Próximas' },
          { value: 'past', label: 'Pasadas' },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginBottom: theme.spacing.lg }}
      />

      {isLoading ? (
        <SkeletonList count={3} />
      ) : isError ? (
        <EmptyState icon="warning" title="No pudimos cargar tus citas" actionLabel="Reintentar" actionIcon="refresh" onAction={refetch} />
      ) : list.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={tab === 'upcoming' ? 'No tienes citas próximas' : 'Sin citas pasadas'}
          message={tab === 'upcoming' ? 'Reserva tu próximo corte desde la pestaña Reservar.' : undefined}
        />
      ) : (
        list.map((a) => {
          const canManage = a.status === 'pendiente' || a.status === 'confirmada';
          const canConfirm = a.status === 'pendiente' && !a.confirmedByClient;
          return (
            <Card key={a._id} style={{ marginBottom: theme.spacing.md }}>
              <View style={styles.cardHead}>
                <View style={{ flex: 1 }}>
                  <AppText variant="subtitle">{serviceName(a)}</AppText>
                  <AppText variant="caption" muted>
                    con {barberName(a)}
                  </AppText>
                </View>
                <Badge
                  label={APPOINTMENT_STATUS_LABELS[a.status]}
                  tone={STATUS_TONE[a.status]}
                  icon={STATUS_ICON[a.status]}
                />
              </View>

              <View style={styles.metaRow}>
                <Icon name="calendar" size={14} color={theme.colors.textMuted} />
                <AppText variant="caption" muted>
                  {formatLongDate(a.date)}
                </AppText>
              </View>
              <View style={styles.metaRow}>
                <Icon name="clock" size={14} color={theme.colors.textMuted} />
                <AppText variant="caption" muted>
                  {a.startTime}
                  {a.endTime ? ` – ${a.endTime}` : ''}
                </AppText>
              </View>
              {a.confirmedByClient ? (
                <View style={[styles.metaRow, { marginTop: 4 }]}>
                  <Icon name="doubleCheck" size={14} color={theme.colors.success} />
                  <AppText variant="caption" color={theme.colors.success}>
                    Confirmada por ti
                  </AppText>
                </View>
              ) : null}

              {canManage ? (
                <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
                  {canConfirm ? (
                    <Button title="Confirmar cita" icon="doubleCheck" size="sm" onPress={() => onConfirm(a)} />
                  ) : null}
                  <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                    <Button title="Reprogramar" icon="calendar" size="sm" variant="secondary" onPress={() => setRescheduleFor(a)} fullWidth={false} style={{ flex: 1 }} />
                    <Button title="Cancelar" icon="close" size="sm" variant="danger" onPress={() => onCancel(a)} fullWidth={false} style={{ flex: 1 }} />
                  </View>
                </View>
              ) : null}

              {/* Calificar: solo en citas completadas que aún no reseñaste */}
              {a.status === 'completada' ? (
                isReviewed(a) ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: theme.spacing.md,
                      alignSelf: 'flex-start',
                      backgroundColor: theme.colors.primarySoft,
                      borderRadius: theme.radius.sm,
                      paddingHorizontal: theme.spacing.md,
                      paddingVertical: 8,
                    }}
                  >
                    <Icon name="checkCircle" size={16} color={theme.colors.primary} />
                    <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                      Servicio valorado · ¡Gracias por tu reseña!
                    </AppText>
                  </View>
                ) : (
                  <Button
                    title="Calificar servicio"
                    icon="star"
                    size="sm"
                    variant="secondary"
                    onPress={() => setReviewFor(a)}
                    style={{ marginTop: theme.spacing.md }}
                  />
                )
              ) : null}
            </Card>
          );
        })
      )}

      <View style={{ height: theme.spacing.xxl }} />

      <RescheduleModal appointment={rescheduleFor} onClose={() => setRescheduleFor(null)} />
      <ReviewModal
        appointment={reviewFor}
        onClose={() => setReviewFor(null)}
        onReviewed={(id) => setReviewedIds((prev) => new Set(prev).add(id))}
      />
    </Screen>
  );
}

function RescheduleModal({ appointment, onClose }: { appointment: Appointment | null; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const reschedule = useRescheduleAppointment();
  const [date, setDate] = useState<string | undefined>();
  const [startTime, setStartTime] = useState<string | undefined>();

  const days = useMemo(() => {
    const arr: Date[] = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, []);

  // Reprograma respetando la duración del mismo servicio (bloque completo + descansos).
  const slots = useAvailableSlots(
    appointment ? barberId(appointment) : undefined,
    date,
    appointment ? serviceId(appointment) : undefined,
  );

  const submit = async () => {
    if (!appointment || !date || !startTime) return;
    try {
      await reschedule.mutateAsync({ id: appointment._id, body: { date, startTime } });
      toast.showSuccess('Cita reprogramada.');
      setDate(undefined);
      setStartTime(undefined);
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={!!appointment} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.lg }}>
            Reprogramar cita
          </AppText>
          <ScrollView>
            <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
              Nueva fecha
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.spacing.lg }}>
              {days.map((d) => {
                const iso = toApiDate(d);
                const active = iso === date;
                return (
                  <Pressable
                    key={iso}
                    style={[styles.dateChip, active && styles.selected]}
                    onPress={() => {
                      setDate(iso);
                      setStartTime(undefined);
                    }}
                  >
                    <AppText variant="caption" muted>{DOW[d.getDay()]}</AppText>
                    <AppText weight="bold" style={{ marginTop: 2 }}>{d.getDate()}</AppText>
                  </Pressable>
                );
              })}
            </ScrollView>

            {date ? (
              slots.isLoading ? (
                <AppText variant="caption" muted>Cargando horarios…</AppText>
              ) : (slots.data?.length ?? 0) === 0 ? (
                <AppText variant="caption" muted>Sin horarios para este día.</AppText>
              ) : (
                <View style={styles.slotGrid}>
                  {slots.data!.map((s) => {
                    const active = s === startTime;
                    return (
                      <Pressable key={s} style={[styles.slot, active && styles.selected]} onPress={() => setStartTime(s)}>
                        <AppText color={active ? theme.colors.primary : theme.colors.text}>{s}</AppText>
                      </Pressable>
                    );
                  })}
                </View>
              )
            ) : null}
          </ScrollView>

          <Button
            title="Guardar cambios"
            onPress={submit}
            loading={reschedule.isPending}
            disabled={!date || !startTime}
            style={{ marginTop: theme.spacing.lg }}
          />
          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
