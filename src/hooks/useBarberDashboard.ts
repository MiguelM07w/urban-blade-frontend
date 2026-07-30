import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appointmentsApi, barbersApi, type BarberPeriod } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { useAuthStore } from '@/stores/auth.store';
import type { ScheduleItemDto, UpdateAppointmentStatusDto, UpdateBarberDto, WalkInDto } from '@/types';

/**
 * Perfil del barbero en sesión vía el endpoint dedicado `GET /barbers/me/profile`.
 * Es la fuente fiable de `barber._id` (y `barber.user._id`) para editar perfil/horario.
 */
export function useMyBarberProfile() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: qk.barbers.me,
    queryFn: barbersApi.meProfile,
    enabled: !!user && user.role !== 'client',
    refetchOnMount: 'always',
  });
}

/**
 * Encuentra el documento Barber del usuario logueado. No hay endpoint "me" de barbero,
 * así que listamos /barbers y emparejamos por id/email del usuario en sesión.
 */
export function useMyBarber() {
  const user = useAuthStore((s) => s.user);
  const query = useQuery({ queryKey: qk.barbers.all, queryFn: barbersApi.list });

  const barber = useMemo(() => {
    if (!user || !query.data) return undefined;
    return query.data.find((b) => b.user?._id === user.id || b.user?.email === user.email);
  }, [user, query.data]);

  return { ...query, barber };
}

export function useBarberAppointments(barberId: string | undefined, period: BarberPeriod) {
  return useQuery({
    queryKey: qk.barbers.appointments(barberId ?? '', period),
    queryFn: () => barbersApi.appointments(barberId as string, period),
    enabled: !!barberId,
    refetchOnMount: 'always', // trae lo último al abrir la agenda
    refetchInterval: 20_000, // aparecen las citas recién agendadas por el cliente
  });
}

export function useBarberStatsData(barberId?: string) {
  return useQuery({
    queryKey: qk.barbers.stats(barberId ?? ''),
    queryFn: () => barbersApi.stats(barberId as string),
    enabled: !!barberId,
  });
}

export function useBarberScheduleData(barberId?: string) {
  return useQuery({
    queryKey: qk.barbers.schedule(barberId ?? ''),
    queryFn: () => barbersApi.schedule(barberId as string),
    enabled: !!barberId,
  });
}

export function useBarberPortfolioData(barberId?: string) {
  return useQuery({
    queryKey: qk.barbers.portfolio(barberId ?? ''),
    queryFn: () => barbersApi.portfolio(barberId as string),
    enabled: !!barberId,
  });
}

export function useUpdateAppointmentStatus(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAppointmentStatusDto }) =>
      appointmentsApi.updateStatus(id, body),
    onSuccess: () => {
      if (barberId) {
        // Invalida todas las agendas (día/semana/mes) y las estadísticas del barbero.
        qc.invalidateQueries({ queryKey: ['barbers', barberId, 'appointments'] });
        qc.invalidateQueries({ queryKey: qk.barbers.stats(barberId) });
      }
    },
  });
}

/**
 * Registro de atención directa (walk-in) por el staff. Invalida agenda/slots/stats del
 * barbero y los pagos; también la fila por si se encadenó desde una entrada.
 */
export function useWalkIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: WalkInDto) => appointmentsApi.walkIn(body),
    onSuccess: (_res, body) => {
      qc.invalidateQueries({ queryKey: ['barbers', body.barber, 'appointments'] });
      qc.invalidateQueries({ queryKey: qk.barbers.stats(body.barber) });
      qc.invalidateQueries({ queryKey: ['appointments', 'available-slots', body.barber] });
      qc.invalidateQueries({ queryKey: qk.payments.all });
      qc.invalidateQueries({ queryKey: qk.queue.all });
    },
  });
}

export function useAddPortfolio(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (imageUrl: string) => barbersApi.addPortfolio(barberId as string, imageUrl),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.barbers.me });
      if (barberId) {
        qc.invalidateQueries({ queryKey: qk.barbers.portfolio(barberId) });
        qc.invalidateQueries({ queryKey: qk.barbers.detail(barberId) });
      }
    },
  });
}

export function useRemovePortfolio(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (imageUrl: string) => barbersApi.removePortfolio(barberId as string, imageUrl),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.barbers.me });
      // La foto se refleja también en el cliente (barbero destacado / detalle), refréscalo.
      qc.invalidateQueries({ queryKey: qk.barbers.all });
      qc.invalidateQueries({ queryKey: qk.barbers.ofTheDay });
      if (barberId) {
        qc.invalidateQueries({ queryKey: qk.barbers.portfolio(barberId) });
        qc.invalidateQueries({ queryKey: qk.barbers.detail(barberId) });
      }
    },
  });
}

export function useUpdateSchedule(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (schedule: ScheduleItemDto[]) =>
      barbersApi.updateSchedule(barberId as string, schedule),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.barbers.me });
      if (barberId) {
        qc.invalidateQueries({ queryKey: qk.barbers.schedule(barberId) });
        // El "reloj" (day-availability) queda cacheado por fecha; sin esto seguiría
        // mostrando el horario viejo hasta que expire el staleTime (60s).
        qc.invalidateQueries({ queryKey: ['barbers', barberId, 'day-availability'] });
      }
    },
  });
}

/** Barbero: edita su perfil profesional (bio, especialidades, experiencia). */
export function useUpdateBarberProfile(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateBarberDto) => barbersApi.updateProfile(barberId as string, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.barbers.me });
      if (barberId) {
        qc.invalidateQueries({ queryKey: qk.barbers.detail(barberId) });
        qc.invalidateQueries({ queryKey: qk.barbers.all });
      }
    },
  });
}
