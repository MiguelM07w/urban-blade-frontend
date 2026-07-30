import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View, type NativeSyntheticEvent, type NativeScrollEvent } from 'react-native';
import {
  AppText,
  Button,
  DateField,
  Icon,
  Input,
  SegmentedTabs,
  Select,
  type SelectOption,
  Skeleton,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useAuthStore } from '@/stores/auth.store';
import { useBarbers, useDayAvailability, useServices } from '@/hooks/useCatalog';
import { useAvailableSlots } from '@/hooks/useAppointments';
import { useMyBarber, useWalkIn } from '@/hooks/useBarberDashboard';
import { formatDuration, toApiDate } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';
import { AnalogDayClock } from '@/features/schedule/AnalogDayClock';
import { TimeSlotBoard } from '@/features/booking/TimeSlotBoard';
import type { PaymentMethod } from '@/types';

const SCROLL_STEP = 220; // px que avanzan/retroceden los botones de scroll del modal

export interface WalkInPrefill {
  barberId?: string;
  serviceId?: string;
  clientId?: string;
  clientLabel?: string; // nombre a mostrar del cliente registrado (de la fila)
  guestName?: string;
}

export function WalkInModal({
  visible,
  onClose,
  prefill,
  onDone,
}: {
  visible: boolean;
  onClose: () => void;
  prefill?: WalkInPrefill;
  onDone?: () => void;
}) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const role = useAuthStore((s) => s.user?.role);
  const services = useServices();
  const barbers = useBarbers();
  const myBarber = useMyBarber();
  const walkIn = useWalkIn();

  const [serviceId, setServiceId] = useState<string | undefined>();
  const [barberId, setBarberId] = useState<string | undefined>();
  const [date, setDate] = useState(toApiDate(new Date()));
  const [time, setTime] = useState<string | undefined>();
  const [guestName, setGuestName] = useState('');
  const [clientId, setClientId] = useState<string | undefined>();
  const [clientLabel, setClientLabel] = useState<string | undefined>();
  const [method, setMethod] = useState<PaymentMethod>('efectivo');

  // El scroll táctil dentro del modal no se sentía suave — estos botones desplazan
  // el contenido de forma programática como alternativa, sin depender del gesto.
  const scrollRef = useRef<ScrollView>(null);
  const scrollYRef = useRef(0);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollYRef.current = e.nativeEvent.contentOffset.y;
  };
  const scrollBy = (delta: number) => {
    scrollRef.current?.scrollTo({ y: Math.max(0, scrollYRef.current + delta), animated: true });
  };

  // Mismo criterio de ocupado que available-slots: reloj visual + slots reales para elegir.
  // excludePast:false porque el walk-in registra atenciones que YA ocurrieron hoy
  // (se atendió a las 9am, se registra a las 4pm) — a diferencia de la reserva del cliente.
  const dayAvailability = useDayAvailability(barberId, date);
  const slots = useAvailableSlots(barberId, date, serviceId, { excludePast: false });

  // Inicializa al abrir: prefill + valores por defecto (ahora).
  useEffect(() => {
    if (!visible) return;
    setServiceId(prefill?.serviceId);
    setBarberId(prefill?.barberId ?? (role === 'barber' ? myBarber.barber?._id : undefined));
    setDate(toApiDate(new Date()));
    setTime(undefined);
    setClientId(prefill?.clientId);
    setClientLabel(prefill?.clientLabel);
    setGuestName(prefill?.guestName ?? '');
    setMethod('efectivo');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Si es barbero y aún no había cargado su perfil, prellena su propio id.
  useEffect(() => {
    if (visible && !barberId && role === 'barber' && myBarber.barber?._id) {
      setBarberId(myBarber.barber._id);
    }
  }, [visible, barberId, role, myBarber.barber?._id]);

  // Otro barbero/fecha/servicio → otros horarios válidos, reinicia la selección.
  useEffect(() => {
    setTime(undefined);
  }, [barberId, date, serviceId]);

  const serviceOptions = useMemo<SelectOption[]>(
    () =>
      (services.data ?? []).map((s) => ({
        label: s.name,
        value: s._id,
        sublabel: formatDuration(s.duration),
        icon: 'scissors',
      })),
    [services.data],
  );
  const barberOptions = useMemo<SelectOption[]>(() => {
    const list = role === 'barber' && myBarber.barber ? [myBarber.barber] : barbers.data ?? [];
    return list.map((b) => ({
      label: b.user?.name ?? 'Barbero',
      value: b._id,
      sublabel: b.specialty?.join(' · ') || undefined,
      icon: 'razor' as const,
    }));
  }, [role, myBarber.barber, barbers.data]);

  // Solo el admin cobra en el acto. El barbero registra la atención, pero el backend
  // deja el ticket PENDIENTE sin importar lo que se envíe — por eso ni le mostramos
  // el selector de método ni lo mandamos en el body.
  const isAdmin = role === 'admin';

  const onSubmit = async () => {
    if (!serviceId) return toast.show({ message: 'Elige un servicio.' });
    if (!barberId) return toast.show({ message: 'Elige un barbero.' });
    if (!time) return toast.show({ message: 'Elige una hora.' });
    try {
      await walkIn.mutateAsync({
        barber: barberId,
        service: serviceId,
        date,
        startTime: time,
        ...(clientId ? { client: clientId } : guestName.trim() ? { guestName: guestName.trim() } : {}),
        ...(isAdmin ? { paymentMethod: method } : {}),
      });
      toast.showSuccess(
        isAdmin
          ? 'Atención registrada. Cita completada, ticket y pago creados.'
          : 'Atención registrada. Ticket pendiente de cobro por el admin.',
      );
      onDone?.();
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={[styles.modalSheet, { maxHeight: '90%' }]} onPress={(e) => e.stopPropagation()}>
          {/* Handle */}
          <View
            style={{
              alignSelf: 'center',
              width: 44,
              height: 5,
              borderRadius: 3,
              backgroundColor: theme.colors.primary,
              opacity: 0.6,
              marginBottom: theme.spacing.md,
            }}
          />
          {/* Encabezado con badge */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                backgroundColor: theme.colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="doubleCheck" size={24} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Registrar atención</AppText>
              <AppText variant="caption" muted>
                Atención sin reserva por la app
              </AppText>
            </View>

            {/* Botones fijos para mover el scroll sin depender del gesto táctil
                (que no se sentía suave en este modal). */}
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <Pressable
                onPress={() => scrollBy(-SCROLL_STEP)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Desplazar hacia arriba"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Icon name="chevronUp" size={16} color={theme.colors.primary} />
              </Pressable>
              <Pressable
                onPress={() => scrollBy(SCROLL_STEP)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Desplazar hacia abajo"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Icon name="chevronDown" size={16} color={theme.colors.primary} />
              </Pressable>
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6, marginVertical: theme.spacing.md }} />

          <ScrollView
            ref={scrollRef}
            onScroll={onScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: '80%' }}
          >
            <Select
              label="Servicio"
              placeholder="Elige un servicio"
              leftIcon="scissors"
              value={serviceId}
              options={serviceOptions}
              onChange={setServiceId}
            />
            <Select
              label="Barbero"
              placeholder="Elige un barbero"
              leftIcon="person"
              value={barberId}
              options={barberOptions}
              onChange={setBarberId}
            />

            <DateField label="Fecha" value={date} onChange={setDate} />

            {barberId ? (
              <View style={{ marginBottom: theme.spacing.md }}>
                <View style={{ marginBottom: theme.spacing.md }}>
                  <AnalogDayClock availability={dayAvailability.data} loading={dayAvailability.isLoading} date={date} />
                </View>
                <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
                  Elige una hora
                </AppText>
                {slots.isLoading ? (
                  <Skeleton height={44} />
                ) : (slots.data?.length ?? 0) === 0 ? (
                  <AppText variant="body" muted>
                    No hay horarios para este día. Prueba con otra fecha.
                  </AppText>
                ) : (
                  <TimeSlotBoard slots={slots.data!} selected={time} onSelect={setTime} />
                )}
              </View>
            ) : (
              <AppText variant="caption" muted style={{ marginBottom: theme.spacing.md }}>
                Elige un barbero para ver sus horarios.
              </AppText>
            )}

            {/* Cliente */}
            {clientId ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.sm,
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.md,
                  padding: theme.spacing.md,
                  marginBottom: theme.spacing.md,
                }}
              >
                <Icon name="person" size={16} color={theme.colors.primary} />
                <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={{ flex: 1 }}>
                  {clientLabel ?? 'Cliente registrado'} · suma fidelización
                </AppText>
              </View>
            ) : (
              <Input
                label="Cliente sin cuenta (opcional)"
                placeholder="Nombre del invitado"
                value={guestName}
                onChangeText={setGuestName}
                leftIcon="person"
                autoCapitalize="words"
              />
            )}

            {isAdmin ? (
              <>
                <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
                  Método de pago
                </AppText>
                <SegmentedTabs
                  segments={[
                    { value: 'efectivo', label: 'Efectivo' },
                    { value: 'stripe', label: 'Tarjeta' },
                  ]}
                  value={method}
                  onChange={(v) => setMethod(v as PaymentMethod)}
                />
              </>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <Icon name="pending" size={16} color={theme.colors.textMuted} />
                <AppText variant="caption" muted style={{ flex: 1 }}>
                  El admin cobrará este servicio después (efectivo o tarjeta).
                </AppText>
              </View>
            )}
          </ScrollView>

          <Button
            title="Registrar atención"
            icon="check"
            loading={walkIn.isPending}
            onPress={onSubmit}
            style={{ marginTop: theme.spacing.md }}
          />
          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
