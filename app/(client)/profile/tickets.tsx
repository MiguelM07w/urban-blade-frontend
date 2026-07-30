import React, { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import {
  AppText,
  BackHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  errorMessage,
  Icon,
  Loading,
  Screen,
  SkeletonList,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import { useReceipt, useTickets } from '@/hooks/useEngagement';
import { usePaymentHistory } from '@/hooks/usePayments';
import { asArray } from '@/lib/collection';
import { formatCurrency, formatLongDate } from '@/lib/format';
import {
  PAYMENT_METHOD_LABELS,
  type Appointment,
  type Payment,
  type PaymentMethod,
  type Service,
  type Ticket,
} from '@/types';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

// --- Cruce ticket ↔ pago real ---
// El ticket trae `paymentMethod`/`paymentStatus` propios, pero el registro `Payment`
// (POST /payments o /payments/stripe/intent) es la FUENTE DE VERDAD del método real:
// si el backend deja el campo del ticket desactualizado (p. ej. tras un pago con
// tarjeta), preferimos siempre el dato del Payment vinculado cuando esté disponible.
//
// OJO: el campo propio del Ticket usa "tarjeta" (no "stripe") para pagos con tarjeta —
// es un valor distinto al enum `PaymentMethod` del `Payment` ("efectivo" | "stripe").
// Este resolutor de etiqueta tolera ambos.
function methodLabel(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (raw === 'tarjeta') return 'Tarjeta';
  return PAYMENT_METHOD_LABELS[raw as PaymentMethod] ?? raw;
}

const paymentTicketId = (p: Payment): string | undefined => {
  const t = p.ticket;
  if (typeof t === 'string') return t;
  return t && typeof t === 'object' ? (t as { _id?: string })._id : undefined;
};
const paymentTicketNumber = (p: Payment): string | undefined => {
  const t = p.ticket;
  return t && typeof t === 'object' ? (t as { ticketNumber?: string }).ticketNumber : undefined;
};

/** El pago más relevante para este ticket: el pagado más reciente, o el más reciente. */
function resolvePayment(payments: Payment[], t: Ticket): Payment | undefined {
  const matches = payments.filter(
    (p) => paymentTicketId(p) === t._id || (!!t.ticketNumber && paymentTicketNumber(p) === t.ticketNumber),
  );
  if (matches.length === 0) return undefined;
  matches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return matches.find((p) => p.status === 'pagado') ?? matches[0];
}

// --- Resolutores defensivos: el ticket puede traer los datos en distintas ubicaciones ---
const svcName = (s: string | Service | undefined): string =>
  typeof s === 'object' && s ? s.name : 'Servicio';

// Precio desde el servicio poblado (mismo origen que se ve al reservar).
const svcPrice = (s: string | Service | undefined): number | undefined =>
  typeof s === 'object' && s && typeof s.price === 'number' ? s.price : undefined;

const ticketAppt = (t: Ticket): Appointment | undefined =>
  typeof t.appointment === 'object' && t.appointment ? t.appointment : undefined;

const ticketBarber = (t: Ticket): string | undefined =>
  typeof t.barber === 'object' && t.barber ? t.barber.user?.name : undefined;

const ticketDate = (t: Ticket): string =>
  t.serviceDate ?? t.date ?? ticketAppt(t)?.date ?? t.completedAt ?? t.createdAt;
const ticketTime = (t: Ticket): string | undefined => t.startTime ?? ticketAppt(t)?.startTime;

// Etiqueta de la promoción aplicada, congelada en el ticket (o vacío si no hubo).
function promoTitleLabel(t: Ticket): string {
  const p = t.appliedPromotion;
  if (!p) return 'Promoción';
  if (p.type === 'descuento' && typeof p.discountValue === 'number') {
    return `${p.title} (−${p.discountValue}%)`;
  }
  if (p.type === 'servicio_gratis') return `${p.title} (gratis)`;
  return p.title;
}

// Etiqueta del cupón aplicado, congelado en el ticket.
function couponTitleLabel(t: Ticket): string {
  const c = t.appliedCoupon;
  if (!c) return 'Cupón';
  if (c.discountType === 'porcentaje') return `Cupón ${c.code} (−${c.discountValue}%)`;
  if (c.discountType === 'servicio_gratis') return `Cupón ${c.code} (gratis)`;
  return `Cupón ${c.code}`;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

// Cada línea trae su precio ORIGINAL (del servicio poblado) y, si existe, el CARGADO
// (precio final de la línea que persiste el backend, ya con descuento).
function ticketLines(t: Ticket): Array<{ name: string; original: number; charged?: number }> {
  if (t.services?.length) {
    return t.services.map((s) => {
      const charged = typeof s.price === 'number' && s.price > 0 ? s.price : undefined;
      const original = svcPrice(s.service) ?? charged ?? 0;
      return { name: svcName(s.service), original, charged };
    });
  }
  if (t.service) {
    const charged = typeof t.price === 'number' && t.price > 0 ? t.price : undefined;
    const original = t.basePrice ?? svcPrice(t.service) ?? charged ?? 0;
    return [{ name: svcName(t.service), original, charged }];
  }
  return [];
}

/**
 * Precio ORIGINAL (sin descuento). Prioriza el campo congelado `basePrice`; si es un
 * ticket viejo cae a `subtotal`, a la suma de precios de servicio, o al precio final.
 */
function originalTotal(t: Ticket): number {
  if (typeof t.basePrice === 'number' && t.basePrice > 0) return t.basePrice;
  if (typeof t.subtotal === 'number' && t.subtotal > 0) return t.subtotal;
  const sum = ticketLines(t).reduce((acc, l) => acc + (l.original || 0), 0);
  return sum > 0 ? sum : finalTotal(t);
}

/** Precio FINAL (lo cobrado, con descuento): `price` (actual), o `total` (viejo), o líneas. */
function finalTotal(t: Ticket): number {
  if (typeof t.price === 'number' && t.price >= 0 && (t.price > 0 || t.discount)) return t.price;
  if (typeof t.total === 'number' && t.total > 0) return t.total;
  const sumCharged = ticketLines(t).reduce((acc, l) => acc + (l.charged ?? 0), 0);
  if (sumCharged > 0) return sumCharged;
  const sumOriginal = ticketLines(t).reduce((acc, l) => acc + (l.original || 0), 0);
  return sumOriginal > 0 ? sumOriginal : t.total ?? t.price ?? 0;
}

/** Monto descontado: `discount` congelado, o la diferencia original − final. */
function discountAmount(t: Ticket): number {
  if (typeof t.discount === 'number' && t.discount > 0) return round2(t.discount);
  return round2(Math.max(0, originalTotal(t) - finalTotal(t)));
}

/** Vista de recibo completa, reutilizada en la lista y en el modal de detalle. */
function ReceiptView({ t, payment }: { t: Ticket; payment?: Payment }) {
  const theme = useTheme();
  const lines = ticketLines(t);
  const barber = ticketBarber(t);
  const time = ticketTime(t);
  const original = originalTotal(t);
  const final = finalTotal(t);
  const discount = discountAmount(t); // total (promo + cupón)
  const couponDiscount = t.appliedCoupon?.discount ?? 0;
  // El descuento de promo = total − cupón (el ticket solo trae el descuento total a nivel raíz).
  const promoDiscount = round2(Math.max(0, discount - couponDiscount));
  const showDiscount = discount > 0.005 && final < original;

  // El TICKET manda para saber si hay que cobrar: tras un reembolso, `t.paymentStatus`
  // vuelve a "pendiente" aunque el `Payment` que lo originó quede "reembolsado" para
  // siempre (correctamente). Por eso NUNCA usamos `payment.status` para esta decisión —
  // solo lo usamos para mostrar el método cuando el ticket SÍ está pagado.
  const paymentStatus = t.paymentStatus;
  const paidPayment = paymentStatus === 'pagado' && payment?.status === 'pagado' ? payment : undefined;
  // Método: si está pagado, preferimos el Payment vinculado (más fiable); si no hay match,
  // usamos el propio campo del ticket (se conserva tras un reembolso: refleja cómo se
  // cobró originalmente).
  const paymentMethod = paidPayment?.method ?? t.paymentMethod;
  // Aviso informativo (no bloquea el repago): el último cobro de este ticket fue reembolsado.
  const wasRefunded = paymentStatus === 'pendiente' && payment?.status === 'reembolsado';

  const metaRow = (icon: 'razor' | 'calendar' | 'clock' | 'cash', text: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
      <Icon name={icon} size={14} color={theme.colors.textMuted} />
      <AppText variant="caption" muted>
        {text}
      </AppText>
    </View>
  );

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="receipt" size={18} color={theme.colors.primary} />
          <View>
            <AppText variant="subtitle">Recibo</AppText>
            {t.ticketNumber ? (
              <AppText variant="caption" muted>
                {t.ticketNumber}
              </AppText>
            ) : null}
          </View>
        </View>
        {paymentStatus ? (
          <Badge
            label={paymentStatus === 'pagado' ? 'Pagado' : 'Pendiente'}
            tone={paymentStatus === 'pagado' ? 'success' : 'warning'}
            icon={paymentStatus === 'pagado' ? 'doubleCheck' : 'clock'}
          />
        ) : t.status ? (
          <Badge label={t.status} tone="success" icon="doubleCheck" />
        ) : null}
      </View>

      {wasRefunded ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: theme.spacing.sm }}>
          <Icon name="refresh" size={13} color={theme.colors.textMuted} />
          <AppText variant="caption" muted>
            Se reembolsó un cobro anterior por {methodLabel(payment?.method)}.
          </AppText>
        </View>
      ) : null}

      {lines.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
          <AppText variant="body" style={{ flex: 1, paddingRight: theme.spacing.md }}>
            {l.name}
          </AppText>
          <AppText variant="body" weight="semibold">
            {formatCurrency(l.original)}
          </AppText>
        </View>
      ))}

      <View style={{ marginTop: theme.spacing.sm }}>
        {barber ? metaRow('razor', `con ${barber}`) : null}
        {metaRow('calendar', formatLongDate(ticketDate(t)))}
        {time ? metaRow('clock', time) : null}
        {methodLabel(paymentMethod) ? metaRow('cash', `Pago: ${methodLabel(paymentMethod)}`) : null}
      </View>

      <View
        style={{
          marginTop: theme.spacing.md,
          paddingTop: theme.spacing.md,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
        }}
      >
        {showDiscount ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
              <AppText variant="body" muted>
                Subtotal
              </AppText>
              <AppText variant="body" muted>
                {formatCurrency(original)}
              </AppText>
            </View>
            {/* Línea de promoción (si hubo) */}
            {t.appliedPromotion || promoDiscount > 0.005 ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <AppText variant="body" color={theme.colors.success} style={{ flex: 1, paddingRight: theme.spacing.md }}>
                  {promoTitleLabel(t)}
                </AppText>
                <AppText variant="body" weight="semibold" color={theme.colors.success}>
                  −{formatCurrency(promoDiscount)}
                </AppText>
              </View>
            ) : null}
            {/* Línea de cupón (si hubo) */}
            {t.appliedCoupon ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <AppText variant="body" color={theme.colors.success} style={{ flex: 1, paddingRight: theme.spacing.md }}>
                  {couponTitleLabel(t)}
                </AppText>
                <AppText variant="body" weight="semibold" color={theme.colors.success}>
                  −{formatCurrency(couponDiscount)}
                </AppText>
              </View>
            ) : null}
            {/* Si no hay desglose por línea (ticket viejo), muestra el descuento total */}
            {!t.appliedPromotion && !t.appliedCoupon ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                <AppText variant="body" color={theme.colors.success} style={{ flex: 1, paddingRight: theme.spacing.md }}>
                  Descuento
                </AppText>
                <AppText variant="body" weight="semibold" color={theme.colors.success}>
                  −{formatCurrency(discount)}
                </AppText>
              </View>
            ) : null}
          </>
        ) : null}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: showDiscount ? theme.spacing.sm : 0,
          }}
        >
          <AppText variant="subtitle">Total</AppText>
          <AppText variant="title" color={theme.colors.primary}>
            {formatCurrency(final)}
          </AppText>
        </View>
      </View>
    </View>
  );
}

export default function TicketsScreen() {
  const theme = useTheme();
  const userId = useCurrentUserId();
  const { data, isLoading, isError, error, refetch } = useTickets(userId);
  const { data: paymentsData } = usePaymentHistory(userId);
  const payments = asArray<Payment>(paymentsData);
  const items = asArray<Ticket>(data);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Recibos" />
        <SkeletonList count={4} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen scroll>
        <BackHeader title="Recibos" />
        <EmptyState icon="warning" title="No pudimos cargar tus recibos" message={errorMessage(error)} actionLabel="Reintentar" actionIcon="refresh" onAction={() => refetch()} />
      </Screen>
    );
  }
  if (items.length === 0) {
    return (
      <Screen scroll>
        <BackHeader title="Recibos" />
        <EmptyState icon="receipt" title="Sin recibos" message="Tu recibo aparecerá aquí cuando el barbero complete tu servicio." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <BackHeader title="Recibos" />

      {items.map((t) => (
        <Card key={t._id} style={{ marginBottom: theme.spacing.md }} onPress={() => setSelectedId(t._id)}>
          <ReceiptView t={t} payment={resolvePayment(payments, t)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: theme.spacing.sm }}>
            <AppText variant="caption" color={theme.colors.primary} weight="semibold">
              Ver detalle
            </AppText>
            <Icon name="chevronRight" size={14} color={theme.colors.primary} />
          </View>
        </Card>
      ))}

      <ReceiptModal ticketId={selectedId} onClose={() => setSelectedId(null)} />
    </Screen>
  );
}

function ReceiptModal({ ticketId, onClose }: { ticketId: string | null; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const userId = useCurrentUserId();
  const { data, isLoading, isError, error } = useReceipt(ticketId ?? undefined);
  const { data: paymentsData } = usePaymentHistory(userId);
  const payment = data ? resolvePayment(asArray<Payment>(paymentsData), data) : undefined;

  return (
    <Modal visible={!!ticketId} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          {isLoading ? (
            <Loading label="Cargando recibo…" />
          ) : isError ? (
            <AppText variant="body" muted>
              {errorMessage(error)}
            </AppText>
          ) : data ? (
            <>
              <ReceiptView t={data} payment={payment} />
              {data.paymentStatus === 'pendiente' ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.spacing.sm,
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: theme.radius.md,
                    padding: theme.spacing.md,
                    marginTop: theme.spacing.lg,
                  }}
                >
                  <Icon name="cash" size={18} color={theme.colors.primary} />
                  <AppText variant="caption" muted style={{ flex: 1 }}>
                    Este ticket está pendiente de pago. Págalo en la barbería con el
                    admin/recepción (efectivo o tarjeta).
                  </AppText>
                </View>
              ) : null}
            </>
          ) : null}
          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
