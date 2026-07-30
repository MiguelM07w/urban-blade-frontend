import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  loyaltyApi,
  notificationsApi,
  ticketsApi,
  trustScoreApi,
} from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { asArray } from '@/lib/collection';
import { useCurrentUserId } from '@/hooks/useProfile';
import type { AppNotification, RedeemCouponDto, ValidateReferralDto } from '@/types';

// --- Trust score ---
export function useTrustScore(userId?: string) {
  return useQuery({
    queryKey: qk.trustScore.detail(userId ?? ''),
    queryFn: () => trustScoreApi.get(userId as string),
    enabled: !!userId,
  });
}

export function useTrustScoreHistory(userId?: string) {
  return useQuery({
    queryKey: qk.trustScore.history(userId ?? ''),
    queryFn: () => trustScoreApi.history(userId as string),
    enabled: !!userId,
  });
}

// --- Loyalty ---
export function useLoyalty(userId?: string) {
  return useQuery({
    queryKey: qk.loyalty.detail(userId ?? ''),
    queryFn: () => loyaltyApi.get(userId as string),
    enabled: !!userId,
    refetchOnMount: 'always', // refleja puntos/visitas recién actualizados
  });
}

export function useCoupons() {
  return useQuery({ queryKey: qk.loyalty.coupons, queryFn: loyaltyApi.coupons });
}

export function useRedeemCoupon(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: RedeemCouponDto) => loyaltyApi.redeem(body),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.loyalty.detail(userId) });
    },
  });
}

export function useValidateReferral() {
  return useMutation({ mutationFn: (body: ValidateReferralDto) => loyaltyApi.validateReferral(body) });
}

/** Aplica el código de referido de un amigo (el dueño del código gana +30 puntos). */
export function useApplyReferral(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ValidateReferralDto) => loyaltyApi.applyReferral(body),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.loyalty.detail(userId) });
    },
  });
}

/** Canjea un servicio gratis acumulado (baja freeServicesEarned en 1). */
export function useRedeemFreeService(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => loyaltyApi.redeemFreeService(),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.loyalty.detail(userId) });
    },
  });
}

// --- Notifications ---
export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: qk.notifications.byUser(userId ?? ''),
    queryFn: () => notificationsApi.byUser(userId as string),
    enabled: !!userId,
    refetchOnMount: 'always',
    refetchInterval: 30_000, // mantiene al día el contador de la campana
  });
}

export function useMarkNotificationRead(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.notifications.byUser(userId) });
    },
  });
}

// No hay endpoint de "marcar todas" en el backend; se marca cada una sin leer en
// paralelo y se invalida una sola vez al terminar.
export function useMarkAllNotificationsRead(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => Promise.all(ids.map((id) => notificationsApi.markRead(id))),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.notifications.byUser(userId) });
    },
  });
}

/**
 * Cuenta de MENSAJES de chat sin leer para el usuario actual. Se apoya en las
 * notificaciones persistidas de tipo `nuevo_mensaje` (una por mensaje recibido),
 * así el badge funciona aunque el usuario no esté conectado ni dentro del chat.
 */
export function useUnreadMessageCount(): number {
  const userId = useCurrentUserId();
  const { data } = useNotifications(userId);
  return asArray<AppNotification>(data).filter(
    (n) => n && !n.isRead && n.type === 'nuevo_mensaje',
  ).length;
}

export function useDeleteNotification(userId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.remove(id),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.notifications.byUser(userId) });
    },
  });
}

// --- Tickets ---
export function useTickets(clientId?: string) {
  return useQuery({
    queryKey: qk.tickets.byClient(clientId ?? ''),
    queryFn: () => ticketsApi.byClient(clientId as string),
    enabled: !!clientId,
    refetchOnMount: 'always', // muestra el recibo apenas el barbero completa el servicio
  });
}

/** Detalle completo de un recibo (GET /tickets/:id/receipt) — trae todos los datos. */
export function useReceipt(ticketId?: string) {
  return useQuery({
    queryKey: qk.tickets.receipt(ticketId ?? ''),
    queryFn: () => ticketsApi.receipt(ticketId as string),
    enabled: !!ticketId,
  });
}
