import React, { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Icon, useToast } from '@/components';
import { useTheme } from '@/theme';
import { usePayTicket } from '@/hooks/usePayments';
import { formatCurrency } from '@/lib/format';
import type { Payment, Ticket } from '@/types';

/** Botón "Pagar con tarjeta" para un ticket pendiente de pago (flujo Stripe). */
export function PayTicketButton({
  ticket,
  payment,
  onPaid,
}: {
  ticket: Ticket;
  /**
   * Pago vinculado (verificación extra): si ya está "pagado" ahí, ocultamos el botón
   * aunque el ticket aún no lo refleje (p. ej. el webhook acaba de confirmar y el
   * campo del ticket todavía no se refrescó). NO se usa para lo contrario: un pago
   * "reembolsado" nunca oculta ni bloquea — tras un reembolso el ticket vuelve a
   * "pendiente" y hay que poder cobrar de nuevo.
   */
  payment?: Payment;
  onPaid?: () => void;
}) {
  const theme = useTheme();
  const toast = useToast();
  const { pay, recheck, isProcessing, phase, enabled } = usePayTicket();
  // El sheet puede salir bien pero el webhook tardar más de lo esperado: dejamos ver
  // un aviso con opción de reintentar la verificación (sin volver a cobrar la tarjeta).
  const [awaitingWebhook, setAwaitingWebhook] = useState(false);

  // Hay que cobrar salvo que el ticket YA diga "pagado", o que el Payment vinculado
  // confirme "pagado" (verificación extra, útil si el ticket aún no se refrescó).
  const alreadyPaid = ticket.paymentStatus === 'pagado' || payment?.status === 'pagado';
  if (alreadyPaid) return null;

  const amount = typeof ticket.price === 'number' ? ticket.price : ticket.total;

  if (!enabled) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: theme.spacing.md }}>
        <Icon name="warning" size={16} color={theme.colors.textMuted} />
        <AppText variant="caption" muted style={{ flex: 1 }}>
          El pago con tarjeta no está disponible por ahora. Puedes pagar en la barbería.
        </AppText>
      </View>
    );
  }

  const onPress = async () => {
    try {
      const res = await pay(ticket._id);
      if (res === 'paid') {
        setAwaitingWebhook(false);
        toast.showSuccess('¡Pago realizado! Gracias.');
        onPaid?.();
      } else {
        setAwaitingWebhook(true);
        toast.show({ message: 'Cobro realizado. Confirmando el pago, puede tardar unos segundos.' });
      }
    } catch (e) {
      // El usuario canceló el PaymentSheet → no es un error que mostrar.
      if ((e as { code?: string })?.code === 'Canceled') return;
      toast.showError(e);
    }
  };

  const onRecheck = async () => {
    try {
      const res = await recheck(ticket._id);
      if (res === 'paid') {
        setAwaitingWebhook(false);
        toast.showSuccess('¡Pago confirmado! Gracias.');
        onPaid?.();
      } else {
        toast.show({ message: 'Todavía procesando. Intenta de nuevo en un momento.' });
      }
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <View>
      <Button
        title={
          phase === 'confirming'
            ? 'Confirmando pago…'
            : `Pagar con tarjeta${typeof amount === 'number' ? ` · ${formatCurrency(amount)}` : ''}`
        }
        icon="cash"
        loading={isProcessing}
        onPress={onPress}
        style={{ marginTop: theme.spacing.md }}
      />
      {awaitingWebhook && !isProcessing ? (
        <View style={{ marginTop: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="pending" size={14} color={theme.colors.textMuted} />
            <AppText variant="caption" muted style={{ flex: 1 }}>
              El cobro se realizó; confirmando el pago con el banco.
            </AppText>
          </View>
          <Button
            title="Verificar de nuevo"
            variant="ghost"
            icon="refresh"
            size="sm"
            fullWidth={false}
            onPress={onRecheck}
            style={{ marginTop: 4 }}
          />
        </View>
      ) : null}
    </View>
  );
}
