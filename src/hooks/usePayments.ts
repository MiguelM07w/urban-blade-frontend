import { useCallback, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useStripe } from '@stripe/stripe-react-native';
import { paymentsApi, ticketsApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { useAuthStore } from '@/stores/auth.store';
import { STRIPE_ENABLED } from '@/lib/env';
import type { Payment } from '@/types';

/**
 * Cola de cobro (admin): tickets aún no pagados — citas completadas y atenciones de
 * fila. Fuente de verdad de "qué falta cobrar" (no depende solo del push).
 */
export function usePendingTickets() {
  return useQuery({
    queryKey: qk.tickets.pending,
    queryFn: ticketsApi.pending,
    refetchOnMount: 'always',
    refetchInterval: 20_000,
  });
}

/** Historial de pagos del cliente. */
export function usePaymentHistory(clientId?: string) {
  return useQuery({
    queryKey: qk.payments.byClient(clientId ?? ''),
    queryFn: () => paymentsApi.byClient(clientId as string),
    enabled: !!clientId,
    refetchOnMount: 'always',
  });
}

/** Cobro en efectivo. SOLO admin (el backend rechaza con 403 a barbero/cliente). */
export function useCashCharge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: string) => paymentsApi.cash({ ticket: ticketId, method: 'efectivo' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.payments.all });
      qc.invalidateQueries({ queryKey: qk.tickets.pending });
    },
  });
}

/** Todos los pagos (admin), recientes primero. */
export function useAllPayments() {
  return useQuery({ queryKey: qk.payments.all, queryFn: paymentsApi.all, refetchOnMount: 'always' });
}

/**
 * Reembolso (admin): tarjeta → devuelve en Stripe; efectivo → solo cambia estado. El
 * ticket vuelve a "pendiente" en el backend; invalidamos también las queries del
 * CLIENTE dueño del pago (`payment.client`) para que su recibo se refresque al toque,
 * no solo la lista de pagos del admin.
 */
export function useRefundPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payment: Payment) => paymentsApi.updateStatus(payment._id, { status: 'reembolsado' }),
    onSuccess: (_res, payment) => {
      qc.invalidateQueries({ queryKey: qk.payments.all });
      qc.invalidateQueries({ queryKey: qk.payments.byClient(payment.client) });
      qc.invalidateQueries({ queryKey: qk.tickets.byClient(payment.client) });
      // El ticket vuelve a "pendiente" tras el reembolso: reaparece en la cola de cobro.
      qc.invalidateQueries({ queryKey: qk.tickets.pending });
    },
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// El webhook de Stripe normalmente confirma en segundos; toleramos hasta ~18s antes de
// dejar el pago como "pending" (el usuario puede reintentar la verificación manualmente).
const POLL_ATTEMPTS = 12;
const POLL_INTERVAL_MS = 1500;

export type PayPhase = 'idle' | 'processing' | 'confirming';
export type PayResult = 'paid' | 'pending';

/** Pregunta GET /payments/:id repetidamente hasta ver 'pagado' (o agota los intentos). */
async function pollUntilPaid(paymentId: string): Promise<PayResult> {
  for (let i = 0; i < POLL_ATTEMPTS; i++) {
    const p = await paymentsApi.get(paymentId);
    if (p.status === 'pagado') return 'paid';
    await sleep(POLL_INTERVAL_MS);
  }
  return 'pending';
}

/**
 * Pago con tarjeta (Stripe): intent → PaymentSheet → confirmación por webhook.
 * La FUENTE DE VERDAD es el estado del pago (`GET /payments/:id`), NUNCA el resultado
 * de `presentPaymentSheet`. Tras el sheet sin error, hacemos polling hasta ver 'pagado'.
 *
 * SOLO admin: `POST /payments/stripe/intent` rechaza con 403 a barbero y cliente — el
 * cobro está centralizado en el admin/recepción. Pásale siempre `targetClientId` (el
 * dueño del ticket, no el admin logueado) para que la invalidación posterior refresque
 * las pantallas correctas.
 */
export function usePayTicket(targetClientId?: string) {
  const qc = useQueryClient();
  const ownUserId = useAuthStore((s) => s.user?.id);
  const clientId = targetClientId ?? ownUserId;
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [phase, setPhase] = useState<PayPhase>('idle');
  const [lastPaymentId, setLastPaymentId] = useState<string | undefined>();

  const invalidate = useCallback(
    (ticketId: string) => {
      if (clientId) {
        qc.invalidateQueries({ queryKey: qk.payments.byClient(clientId) });
        qc.invalidateQueries({ queryKey: qk.tickets.byClient(clientId) });
      }
      qc.invalidateQueries({ queryKey: qk.tickets.receipt(ticketId) });
      qc.invalidateQueries({ queryKey: qk.tickets.pending });
    },
    [qc, clientId],
  );

  const mutation = useMutation({
    mutationFn: async (ticketId: string): Promise<PayResult> => {
      setPhase('processing');
      // 1) Intento de pago en el backend. SOLO este endpoint para tarjeta — nunca POST /payments
      // (ese es exclusivo de efectivo y crearía el pago con method 'efectivo').
      const intent = await paymentsApi.stripeIntent({ ticket: ticketId });
      setLastPaymentId(intent.paymentId);

      // 2) Cobro en el móvil con el SDK de Stripe (la tarjeta NO pasa por el backend).
      const init = await initPaymentSheet({
        paymentIntentClientSecret: intent.clientSecret,
        merchantDisplayName: 'Urban Blade',
      });
      if (init.error) throw new Error(init.error.message);

      const present = await presentPaymentSheet();
      if (present.error) {
        // Propagamos el `code` para que la UI distinga la cancelación del usuario.
        throw Object.assign(new Error(present.error.message || 'Pago cancelado'), {
          code: present.error.code,
        });
      }

      // 3) Confirmación por webhook: NUNCA asumimos "pagado" solo porque el sheet no dio error.
      setPhase('confirming');
      return pollUntilPaid(intent.paymentId);
    },
    onSettled: (_data, _err, ticketId) => {
      setPhase('idle');
      invalidate(ticketId);
    },
  });

  /**
   * Reintenta la confirmación sin repetir el cobro (para cuando el webhook tardó más de
   * lo esperado y el pago quedó "pending" tras el sheet).
   */
  const recheck = useCallback(
    async (ticketId: string): Promise<PayResult> => {
      if (!lastPaymentId) return 'pending';
      setPhase('confirming');
      const res = await pollUntilPaid(lastPaymentId);
      setPhase('idle');
      invalidate(ticketId);
      return res;
    },
    [lastPaymentId, invalidate],
  );

  return {
    pay: mutation.mutateAsync,
    recheck,
    isProcessing: mutation.isPending,
    phase,
    enabled: STRIPE_ENABLED,
  };
}
