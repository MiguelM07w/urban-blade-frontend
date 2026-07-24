import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import {
  AppText,
  Button,
  DateField,
  Icon,
  Input,
  SegmentedTabs,
  Select,
  type SelectOption,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useAuthStore } from '@/stores/auth.store';
import { useBarbers, useServices } from '@/hooks/useCatalog';
import { useMyBarber, useWalkIn } from '@/hooks/useBarberDashboard';
import { formatDuration, toApiDate } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';
import type { PaymentMethod } from '@/types';

export interface WalkInPrefill {
  barberId?: string;
  serviceId?: string;
  clientId?: string;
  clientLabel?: string; // nombre a mostrar del cliente registrado (de la fila)
  guestName?: string;
}

function nowTime(): string {
  const d = new Date();
  let h = d.getHours();
  let m = Math.round(d.getMinutes() / 5) * 5;
  if (m === 60) {
    m = 0;
    h = (h + 1) % 24;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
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
  const [time, setTime] = useState(nowTime());
  const [guestName, setGuestName] = useState('');
  const [clientId, setClientId] = useState<string | undefined>();
  const [clientLabel, setClientLabel] = useState<string | undefined>();
  const [method, setMethod] = useState<PaymentMethod>('efectivo');

  // Inicializa al abrir: prefill + valores por defecto (ahora).
  useEffect(() => {
    if (!visible) return;
    setServiceId(prefill?.serviceId);
    setBarberId(prefill?.barberId ?? (role === 'barber' ? myBarber.barber?._id : undefined));
    setDate(toApiDate(new Date()));
    setTime(nowTime());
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

  const timeValid = /^\d{2}:\d{2}$/.test(time);

  const onSubmit = async () => {
    if (!serviceId) return toast.show({ message: 'Elige un servicio.' });
    if (!barberId) return toast.show({ message: 'Elige un barbero.' });
    if (!timeValid) return toast.show({ message: 'Hora inválida (HH:mm).' });
    try {
      await walkIn.mutateAsync({
        barber: barberId,
        service: serviceId,
        date,
        startTime: time,
        ...(clientId ? { client: clientId } : guestName.trim() ? { guestName: guestName.trim() } : {}),
        paymentMethod: method,
      });
      toast.showSuccess('Atención registrada. Cita completada, ticket y pago creados.');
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
          </View>
          <View style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6, marginVertical: theme.spacing.md }} />

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: '80%' }}>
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

            <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
              <View style={{ flex: 1.4 }}>
                <DateField label="Fecha" value={date} onChange={setDate} />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="Hora" value={time} onChangeText={setTime} placeholder="HH:mm" keyboardType="numbers-and-punctuation" />
              </View>
            </View>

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
