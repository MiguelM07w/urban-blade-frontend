import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Button, Icon, ImageZoomModal, Screen, Skeleton, useToast } from '@/components';
import { useTheme } from '@/theme';
import { useBarbers, useDayAvailability, useServices } from '@/hooks/useCatalog';
import {
  useAvailableSlots,
  useCreateAppointment,
  useServiceQuote,
  useWaitTime,
} from '@/hooks/useAppointments';
import { useTrustScore } from '@/hooks/useEngagement';
import { useCurrentUserId } from '@/hooks/useProfile';
import { formatCurrency, formatLongDate, toApiDate } from '@/lib/format';
import { BookingStepper, type BookingStepDef } from '@/features/booking/BookingStepper';
import { StepFade } from '@/features/booking/StepFade';
import { ServiceCard } from '@/features/booking/ServiceCard';
import { BarberCard } from '@/features/booking/BarberCard';
import { DateCell } from '@/features/booking/DateStrip';
import { TimeSlotBoard } from '@/features/booking/TimeSlotBoard';
import { SummaryTicket } from '@/features/booking/SummaryTicket';
import { TextField } from '@/features/booking/TextField';
import { TrustWarningCard } from '@/features/booking/TrustWarningCard';
import { AnalogDayClock } from '@/features/schedule/AnalogDayClock';

// "Julio 2026" — encabezado de mes sobre la tira de fechas.
function monthYearLabel(d: Date): string {
  const s = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const STEPS: BookingStepDef[] = [
  { icon: 'scissors', label: 'Servicio' },
  { icon: 'person', label: 'Barbero' },
  { icon: 'calendar', label: 'Fecha' },
  { icon: 'receipt', label: 'Confirmar' },
];

function nextDays(count: number): Date[] {
  const days: Date[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push(d);
  }
  return days;
}

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export default function BookScreen() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const params = useLocalSearchParams<{ serviceId?: string; barberId?: string }>();
  const userId = useCurrentUserId();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [serviceId, setServiceId] = useState<string | undefined>(params.serviceId);
  const [barberId, setBarberId] = useState<string | undefined>(params.barberId);
  const [date, setDate] = useState<string | undefined>();
  const [startTime, setStartTime] = useState<string | undefined>();
  const [notes, setNotes] = useState('');
  const [zoomImg, setZoomImg] = useState<{ uri: string; name: string } | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | undefined>();

  const services = useServices();
  const barbers = useBarbers();
  // Pásale el servicio: cada slot reserva el bloque completo de service.duration y
  // respeta el horario/descanso del barbero. Si cambia el servicio, se vuelve a pedir.
  const slots = useAvailableSlots(barberId, date, serviceId);
  // "Reloj" del día: mismo criterio de ocupado que available-slots, solo para dibujar.
  const dayAvailability = useDayAvailability(barberId, date);
  // Cotización con la mejor promoción vigente + el cupón aplicado (si hay).
  const quote = useServiceQuote(serviceId, appliedCoupon);
  const waitTime = useWaitTime();
  const trust = useTrustScore(userId);
  const create = useCreateAppointment();

  const days = useMemo(() => nextDays(14), []);
  const today = useMemo(() => new Date(), []);

  // Preselect from params (e.g. arriving from a service or barber detail).
  useEffect(() => {
    if (params.serviceId) setServiceId(params.serviceId);
    if (params.barberId) setBarberId(params.barberId);
  }, [params.serviceId, params.barberId]);

  const selectedService = services.data?.find((s) => s._id === serviceId);
  const selectedBarber = barbers.data?.find((b) => b._id === barberId);
  const canBook = trust.data?.canBook !== false;

  // Precio con TODOS los beneficios que el backend detecta solo para este usuario:
  // servicio gratis de fidelización (gana sobre todo) > cupón canjeado (auto) o
  // manual > promoción vigente (ej. "primera cita"). Se acumulan promo+cupón.
  const q = quote.data;
  const hasFreeService = !!q?.freeService;
  const hasAutoCoupon = !!q?.coupon?.autoApplied;
  const anyDiscount = !!q && q.finalPrice < q.basePrice - 0.001;
  const hasPromo = !!q && !!q.promotion && q.discount > 0;
  const totalSavings = q ? Math.max(0, q.basePrice - q.finalPrice) : 0;
  const promoLabel = q?.promotion
    ? q.promotion.type === 'servicio_gratis'
      ? `${q.promotion.title} · ¡Gratis!`
      : q.promotion.type === 'descuento' && q.promotion.discountValue != null
        ? `${q.promotion.title} · −${q.promotion.discountValue}%`
        : q.promotion.title
    : '';

  const goNext = () => {
    setDirection('forward');
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const goBack = () => {
    setDirection('back');
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = async () => {
    if (!serviceId || !barberId || !date || !startTime) return;
    try {
      await create.mutateAsync({
        barber: barberId,
        service: serviceId,
        date,
        startTime,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        // Solo enviamos el cupón si el backend confirmó que aplica (quote.coupon).
        ...(appliedCoupon && quote.data?.coupon ? { coupon: appliedCoupon } : {}),
      });
      toast.showSuccess('¡Cita reservada! Te esperamos.');
      // Reset and go to appointments.
      setStep(0);
      setDate(undefined);
      setStartTime(undefined);
      setNotes('');
      router.replace('/(client)/(tabs)/appointments');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll>
      {/* Encabezado */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
        <View
          style={{
            width: 46,
            height: 46,
            borderRadius: 15,
            backgroundColor: theme.colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="calendarCheck" size={22} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="title">Reservar cita</AppText>
          <AppText variant="caption" muted>
            {STEPS[step].label} · paso {step + 1} de {STEPS.length}
          </AppText>
        </View>
      </View>

      <View style={{ marginBottom: theme.spacing.xl }}>
        <BookingStepper steps={STEPS} activeIndex={step} />
      </View>

      {!canBook ? (
        <TrustWarningCard message="Tu Trust Score limita nuevas reservas por ahora. Revisa tu puntaje para ver cómo mejorarlo." />
      ) : null}

      <StepFade stepKey={step} direction={direction}>
        {/* Paso 0: servicio */}
        {step === 0 ? (
          <View>
            {services.isLoading ? (
              <Skeleton height={80} />
            ) : (
              services.data?.map((s) => (
                <ServiceCard
                  key={s._id}
                  service={s}
                  selected={s._id === serviceId}
                  onSelect={() => {
                    setServiceId(s._id);
                    setStartTime(undefined); // otra duración → otros horarios válidos
                  }}
                  onZoom={(uri, name) => setZoomImg({ uri, name })}
                />
              ))
            )}
            {serviceId && (hasFreeService || hasAutoCoupon || hasPromo) ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  alignSelf: 'flex-start',
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.sm,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: 6,
                  marginTop: theme.spacing.sm,
                }}
              >
                <Icon name="gift" size={14} color={theme.colors.primary} />
                <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                  {hasFreeService
                    ? 'Este servicio te sale gratis por fidelización'
                    : hasAutoCoupon
                      ? `Cupón ${q!.coupon!.code} (canjeado) se aplicará solo`
                      : `Promo aplicable: ${promoLabel}`}
                </AppText>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Paso 1: barbero */}
        {step === 1 ? (
          <View>
            {barbers.isLoading ? (
              <Skeleton height={140} />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {barbers.data?.map((b) => (
                  <BarberCard
                    key={b._id}
                    barber={b}
                    selected={b._id === barberId}
                    onSelect={() => {
                      setBarberId(b._id);
                      setStartTime(undefined); // otro barbero → otro horario/descanso
                    }}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        ) : null}

        {/* Paso 2: fecha y hora */}
        {step === 2 ? (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.sm }}>
              <AppText variant="label" muted>
                Elige un día
              </AppText>
              <AppText variant="caption" muted>
                {monthYearLabel(date ? new Date(`${date}T00:00:00`) : today)}
              </AppText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: theme.spacing.md }}>
              {days.map((d) => {
                const iso = toApiDate(d);
                return (
                  <DateCell
                    key={iso}
                    date={d}
                    selected={iso === date}
                    isToday={isSameDay(d, today)}
                    onPress={() => {
                      setDate(iso);
                      setStartTime(undefined);
                    }}
                  />
                );
              })}
            </ScrollView>

            {date ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  alignSelf: 'flex-start',
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: 6,
                  marginBottom: theme.spacing.xl,
                }}
              >
                <Icon name="calendarCheck" size={13} color={theme.colors.primary} />
                <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                  Reservando para {formatLongDate(date)}
                </AppText>
              </View>
            ) : null}

            {date ? (
              <>
                <View style={{ marginBottom: theme.spacing.lg }}>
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
                  <TimeSlotBoard slots={slots.data!} selected={startTime} onSelect={setStartTime} />
                )}
              </>
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: theme.spacing.xl,
                  borderRadius: theme.radius.lg,
                  borderWidth: 1.5,
                  borderColor: theme.colors.border,
                  borderStyle: 'dashed',
                }}
              >
                <Icon name="calendar" size={22} color={theme.colors.textMuted} />
                <AppText variant="caption" muted style={{ marginTop: 6 }}>
                  Elige un día para ver los horarios
                </AppText>
              </View>
            )}
          </View>
        ) : null}

        {/* Paso 3: confirmar */}
        {step === 3 ? (
          <View>
            <SummaryTicket service={selectedService} barber={selectedBarber} date={date} time={startTime} quote={q} />

            {/* Beneficios: servicio gratis > cupón (canjeado o manual) > input para canjear uno nuevo */}
            <View style={{ marginTop: theme.spacing.lg }}>
              {hasFreeService ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.sm,
                    padding: theme.spacing.md,
                  }}
                >
                  <Icon name="gift" size={16} color={theme.colors.primary} />
                  <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={{ flex: 1 }}>
                    Servicio gratis por fidelización — no se cobra este corte.
                  </AppText>
                </View>
              ) : hasAutoCoupon ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="cash" size={14} color={theme.colors.success} />
                  <AppText variant="caption" color={theme.colors.success} style={{ flex: 1 }}>
                    Cupón {q!.coupon!.code} (canjeado en Fidelización) aplicado · −{formatCurrency(q!.coupon!.discount)}
                  </AppText>
                </View>
              ) : q?.coupon ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="cash" size={14} color={theme.colors.success} />
                  <AppText variant="caption" color={theme.colors.success} style={{ flex: 1 }}>
                    Cupón {q.coupon.code} aplicado · −{formatCurrency(q.coupon.discount)}
                  </AppText>
                  <Pressable
                    hitSlop={6}
                    onPress={() => {
                      setAppliedCoupon(undefined);
                      setCouponInput('');
                    }}
                  >
                    <AppText variant="caption" color={theme.colors.danger}>
                      Quitar
                    </AppText>
                  </Pressable>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <TextField
                      placeholder="Código de cupón (opcional)"
                      value={couponInput}
                      onChangeText={setCouponInput}
                      autoCapitalize="characters"
                      icon="gift"
                    />
                  </View>
                  <Pressable
                    onPress={() => setAppliedCoupon(couponInput.trim() || undefined)}
                    disabled={!couponInput.trim()}
                    style={{
                      height: 52,
                      paddingHorizontal: theme.spacing.lg,
                      borderRadius: theme.radius.md,
                      borderWidth: 1.5,
                      borderColor: theme.colors.primary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: couponInput.trim() ? 1 : 0.4,
                    }}
                  >
                    {appliedCoupon && quote.isFetching ? (
                      <ActivityIndicator color={theme.colors.primary} size="small" />
                    ) : (
                      <AppText color={theme.colors.primary} weight="semibold">
                        Aplicar
                      </AppText>
                    )}
                  </Pressable>
                </View>
              )}
              {appliedCoupon && q?.couponError ? (
                <AppText variant="caption" color={theme.colors.danger} style={{ marginTop: 4 }}>
                  {q.couponError}
                </AppText>
              ) : null}
            </View>

            {anyDiscount ? (
              <AppText variant="caption" muted style={{ marginTop: theme.spacing.sm }}>
                Ahorras {formatCurrency(totalSavings)}. Precio estimado; se confirma al completar la cita.
              </AppText>
            ) : null}

            {waitTime.data ? (
              <AppText variant="caption" muted style={{ marginTop: theme.spacing.md }}>
                Tiempo de espera estimado hoy: ~{waitTime.data.estimatedWaitMinutes} min
              </AppText>
            ) : null}

            <View style={{ marginTop: theme.spacing.lg }}>
              <TextField
                label="Notas (opcional)"
                placeholder="¿Algo que deba saber tu barbero?"
                value={notes}
                onChangeText={setNotes}
                multiline
                style={{ height: 90, textAlignVertical: 'top' }}
              />
            </View>
          </View>
        ) : null}
      </StepFade>

      {/* Navegación */}
      <View style={{ marginTop: theme.spacing.xl }}>
        {step < 3 ? (
          <Button
            title="Continuar"
            iconRight="arrowForward"
            onPress={goNext}
            disabled={
              (step === 0 && !serviceId) ||
              (step === 1 && !barberId) ||
              (step === 2 && (!date || !startTime)) ||
              !canBook
            }
          />
        ) : (
          <Button title="Confirmar reserva" icon="check" onPress={submit} loading={create.isPending} disabled={!canBook} />
        )}
        {step > 0 ? (
          <Button title="Atrás" variant="ghost" onPress={goBack} style={{ marginTop: theme.spacing.md }} />
        ) : null}
      </View>

      <ImageZoomModal uri={zoomImg?.uri} visible={!!zoomImg} onClose={() => setZoomImg(null)} title={zoomImg?.name} />

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
