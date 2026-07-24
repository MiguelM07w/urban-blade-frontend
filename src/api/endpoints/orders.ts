import { http } from '@/api/client';
import type { CounterSaleDto, CreateOrderDto, Order, OrderStripeIntent } from '@/types';

// Compra de productos (BOPIS: recoger en el local). Reutiliza Stripe (webhook propio).
export const ordersApi = {
  // --- Cliente ---
  create: (body: CreateOrderDto) => http.post<Order>('/orders', body),
  me: () => http.get<Order[]>('/orders/me'),
  get: (id: string) => http.get<Order>(`/orders/${id}`),
  // Efectivo (paga al recoger): reserva y descuenta stock, queda "pagada".
  payCash: (id: string) => http.patch<Order>(`/orders/${id}/pay-cash`, {}),
  // Tarjeta por adelantado: crea el intento; se cobra con el SDK y confirma por webhook.
  payStripe: (id: string) => http.post<OrderStripeIntent>(`/orders/${id}/pay-stripe`, {}),

  // --- Staff ---
  counterSale: (body: CounterSaleDto) => http.post<Order>('/orders/counter-sale', body),
  ready: (id: string) => http.patch<Order>(`/orders/${id}/ready`, {}),
  pickedUp: (id: string) => http.patch<Order>(`/orders/${id}/picked-up`, {}),
  cancel: (id: string) => http.patch<Order>(`/orders/${id}/cancel`, {}),
  all: () => http.get<Order[]>('/orders'),
};
