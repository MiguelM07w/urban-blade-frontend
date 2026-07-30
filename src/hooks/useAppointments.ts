import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appointmentsApi, usersApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { isToday, minutesOfDay, nowMinutesLocal } from '@/lib/format';
import { useAuthStore } from '@/stores/auth.store';
import type {
  Appointment,
  AppointmentStatus,
  CancelAppointmentDto,
  CreateAppointmentDto,
  RescheduleAppointmentDto,
} from '@/types';

const UPCOMING: AppointmentStatus[] = ['pendiente', 'confirmada'];

/**
 * The documented source for a client's appointments is GET /users/:id/history,
 * which returns Appointment[] (past + upcoming). We split it client-side.
 */
export function useMyAppointments() {
  const userId = useAuthStore((s) => s.user?.id);
  const query = useQuery({
    queryKey: qk.users.history(userId ?? ''),
    queryFn: () => usersApi.history(userId as string),
    enabled: !!userId,
  });

  const { upcoming, past } = useMemo(() => {
    const items = query.data ?? [];
    const up: Appointment[] = [];
    const pa: Appointment[] = [];
    for (const a of items) {
      if (UPCOMING.includes(a.status)) up.push(a);
      else pa.push(a);
    }
    const byDate = (a: Appointment, b: Appointment) =>
      new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime();
    return { upcoming: up.sort(byDate), past: pa.sort(byDate).reverse() };
  }, [query.data]);

  return { ...query, upcoming, past };
}

/**
 * `excludePast` (default true) quita del listado las horas de hoy que ya pasaron —
 * correcto para la reserva del cliente. El walk-in registra atenciones que YA
 * ocurrieron (se atendió a las 9am, se registra a las 4pm), así que ese flujo debe
 * pasar `excludePast: false` para seguir ofreciendo horas de hoy ya transcurridas.
 */
export function useAvailableSlots(
  barberId?: string,
  date?: string,
  serviceId?: string,
  opts?: { excludePast?: boolean },
) {
  const excludePast = opts?.excludePast ?? true;
  return useQuery({
    queryKey: qk.appointments.slots(barberId ?? '', date ?? '', serviceId),
    queryFn: () => appointmentsApi.availableSlots(barberId as string, date as string, serviceId),
    enabled: !!barberId && !!date,
    select: (slots) =>
      excludePast && date && isToday(date) ? slots.filter((s) => minutesOfDay(s) > nowMinutesLocal()) : slots,
  });
}

/**
 * Cotización del precio del servicio con la mejor promoción vigente PARA ESTE CLIENTE
 * (respeta uso único por usuario y "primera cita"). Se refresca al montar porque la
 * elegibilidad puede cambiar (p. ej. tras reservar, o cuando el barbero completa la cita).
 */
export function useServiceQuote(serviceId?: string, coupon?: string) {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: qk.appointments.quote(serviceId ?? '', userId ?? '', coupon),
    queryFn: () => appointmentsApi.quote(serviceId as string, coupon),
    enabled: !!serviceId && !!userId,
    refetchOnMount: 'always',
  });
}

export function useWaitTime() {
  return useQuery({ queryKey: qk.appointments.waitTime, queryFn: appointmentsApi.waitTime });
}

function useInvalidateAppointments() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  return () => {
    if (userId) qc.invalidateQueries({ queryKey: qk.users.history(userId) });
    qc.invalidateQueries({ queryKey: qk.appointments.all });
  };
}

export function useCreateAppointment() {
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: (dto: CreateAppointmentDto) => appointmentsApi.create(dto),
    onSuccess: () => invalidate(),
  });
}

export function useCancelAppointment() {
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CancelAppointmentDto }) =>
      appointmentsApi.cancel(id, body),
    onSuccess: () => invalidate(),
  });
}

export function useConfirmAppointment() {
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: (id: string) => appointmentsApi.confirm(id),
    onSuccess: () => invalidate(),
  });
}

export function useRescheduleAppointment() {
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: RescheduleAppointmentDto }) =>
      appointmentsApi.reschedule(id, body),
    onSuccess: () => invalidate(),
  });
}
