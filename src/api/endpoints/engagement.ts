import { http } from '@/api/client';
import type {
  AppNotification,
  CashPaymentDto,
  Coupon,
  CreateReviewDto,
  CreateWaitingListDto,
  Loyalty,
  LoyaltyHistoryEntry,
  Payment,
  RedeemCouponDto,
  Review,
  StripeIntentDto,
  StripeIntentResult,
  Ticket,
  TrustScore,
  TrustScoreHistoryEntry,
  UpdatePaymentStatusDto,
  ValidateReferralDto,
  WaitingList,
} from '@/types';

export const trustScoreApi = {
  get: (userId: string) => http.get<TrustScore>(`/trust-score/${userId}`),
  history: (userId: string) =>
    http.get<TrustScoreHistoryEntry[]>(`/trust-score/${userId}/history`),
};

export const loyaltyApi = {
  get: (userId: string) => http.get<Loyalty>(`/loyalty/${userId}`),
  history: (userId: string) => http.get<LoyaltyHistoryEntry[]>(`/loyalty/${userId}/history`),
  coupons: () => http.get<Coupon[]>('/loyalty/coupons'),
  // A) Cupón de descuento del admin (VERANO20…). SOLO cupones van por /redeem.
  redeem: (body: RedeemCouponDto) => http.post<unknown>('/loyalty/redeem', body),
  // B) Código de referido de otro usuario: validar (feedback) y aplicar (otorga +30 al dueño).
  validateReferral: (body: ValidateReferralDto) =>
    http.post<{ valid: boolean; referrerId: string | null }>('/loyalty/referral/validate', body),
  applyReferral: (body: ValidateReferralDto) =>
    http.post<{ referrerId: string; pointsAwarded: number }>('/loyalty/referral/apply', body),
  // C) Canjear un servicio gratis acumulado (baja freeServicesEarned en 1).
  redeemFreeService: () => http.post<Loyalty>('/loyalty/redeem-free-service', {}),
};

export const notificationsApi = {
  byUser: (userId: string) => http.get<AppNotification[]>(`/notifications/${userId}`),
  markRead: (id: string) => http.patch<AppNotification>(`/notifications/${id}/read`, {}),
  remove: (id: string) => http.delete<unknown>(`/notifications/${id}`),
};

export const ticketsApi = {
  byClient: (clientId: string) => http.get<Ticket[]>(`/tickets/client/${clientId}`),
  receipt: (id: string) => http.get<Ticket>(`/tickets/${id}/receipt`),
  // Admin: cola de cobro — tickets aún no pagados (citas completadas + atenciones de fila).
  pending: () => http.get<Ticket[]>('/tickets', { params: { paymentStatus: 'pendiente' } }),
};

export const paymentsApi = {
  byClient: (clientId: string) => http.get<Payment[]>(`/payments/client/${clientId}`),
  get: (id: string) => http.get<Payment>(`/payments/${id}`),
  // Cliente: pide el intento de pago con tarjeta (luego se cobra con el SDK de Stripe).
  stripeIntent: (body: StripeIntentDto) =>
    http.post<StripeIntentResult>('/payments/stripe/intent', body),
  // Staff: registra pago en efectivo (queda "pagado").
  cash: (body: CashPaymentDto) => http.post<Payment>('/payments', body),
  // Admin: todos los pagos (recientes primero) + cambiar estado (reembolso).
  all: () => http.get<Payment[]>('/payments'),
  updateStatus: (id: string, body: UpdatePaymentStatusDto) =>
    http.patch<Payment>(`/payments/${id}/status`, body),
};

export const waitingListApi = {
  create: (body: CreateWaitingListDto) => http.post<WaitingList>('/waiting-list', body),
  byClient: (clientId: string) => http.get<WaitingList[]>(`/waiting-list/client/${clientId}`),
  remove: (id: string) => http.delete<unknown>(`/waiting-list/${id}`),
};

export const reviewsApi = {
  create: (body: CreateReviewDto) => http.post<Review>('/reviews', body),
};
