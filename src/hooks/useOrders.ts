import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useStripe } from '@stripe/stripe-react-native';
import { ordersApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { STRIPE_ENABLED } from '@/lib/env';
import type { CounterSaleDto, CreateOrderDto } from '@/types';

// --- Cliente ---

export function useMyOrders() {
  return useQuery({ queryKey: qk.orders.mine, queryFn: ordersApi.me, refetchOnMount: 'always' });
}

export function useOrder(id?: string) {
  return useQuery({
    queryKey: qk.orders.detail(id ?? ''),
    queryFn: () => ordersApi.get(id as string),
    enabled: !!id,
  });
}

function useInvalidateOrders() {
  const qc = useQueryClient();
  return (id?: string) => {
    qc.invalidateQueries({ queryKey: qk.orders.all });
    qc.invalidateQueries({ queryKey: qk.orders.mine });
    if (id) qc.invalidateQueries({ queryKey: qk.orders.detail(id) });
    qc.invalidateQueries({ queryKey: qk.products.all }); // el stock cambió
  };
}

export function useCreateOrder() {
  const invalidate = useInvalidateOrders();
  return useMutation({
    mutationFn: (body: CreateOrderDto) => ordersApi.create(body),
    onSuccess: (order) => invalidate(order._id),
  });
}

export function usePayOrderCash() {
  const invalidate = useInvalidateOrders();
  return useMutation({
    mutationFn: (id: string) => ordersApi.payCash(id),
    onSuccess: (order) => invalidate(order._id),
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export type OrderPayResult = 'paid' | 'pending';

/**
 * Pago con tarjeta de una orden: pay-stripe → PaymentSheet → confirmación por webhook.
 * La fuente de verdad es la orden: refrescamos GET /orders/:id hasta status 'pagada'.
 */
export function usePayOrderStripe() {
  const invalidate = useInvalidateOrders();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [confirming, setConfirming] = useState(false);

  const mutation = useMutation({
    mutationFn: async (orderId: string): Promise<OrderPayResult> => {
      const intent = await ordersApi.payStripe(orderId);
      const init = await initPaymentSheet({
        paymentIntentClientSecret: intent.clientSecret,
        merchantDisplayName: 'Urban Blade',
      });
      if (init.error) throw new Error(init.error.message);
      const present = await presentPaymentSheet();
      if (present.error) {
        throw Object.assign(new Error(present.error.message || 'Pago cancelado'), {
          code: present.error.code,
        });
      }
      setConfirming(true);
      for (let i = 0; i < 10; i++) {
        const o = await ordersApi.get(orderId);
        if (o.status !== 'pendiente_pago' && o.paymentStatus === 'pagado') return 'paid';
        await sleep(1500);
      }
      return 'pending';
    },
    onSettled: (_d, _e, orderId) => {
      setConfirming(false);
      invalidate(orderId);
    },
  });

  return {
    pay: mutation.mutateAsync,
    isProcessing: mutation.isPending,
    confirming,
    enabled: STRIPE_ENABLED,
  };
}

// --- Staff ---

export function useAllOrders() {
  return useQuery({ queryKey: qk.orders.all, queryFn: ordersApi.all, refetchOnMount: 'always' });
}

export function useCounterSale() {
  const invalidate = useInvalidateOrders();
  return useMutation({
    mutationFn: (body: CounterSaleDto) => ordersApi.counterSale(body),
    onSuccess: () => invalidate(),
  });
}

export function useOrderReady() {
  const invalidate = useInvalidateOrders();
  return useMutation({ mutationFn: (id: string) => ordersApi.ready(id), onSuccess: (o) => invalidate(o._id) });
}

export function useOrderPickedUp() {
  const invalidate = useInvalidateOrders();
  return useMutation({ mutationFn: (id: string) => ordersApi.pickedUp(id), onSuccess: (o) => invalidate(o._id) });
}

export function useCancelOrder() {
  const invalidate = useInvalidateOrders();
  return useMutation({ mutationFn: (id: string) => ordersApi.cancel(id), onSuccess: (o) => invalidate(o._id) });
}
