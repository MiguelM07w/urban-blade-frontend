import React, { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { AppText, Button, Icon, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCashCharge, usePayTicket } from '@/hooks/usePayments';
import { formatCurrency } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';
import type { Ticket } from '@/types';

const amountOf = (t: Ticket): number => (typeof t.price === 'number' ? t.price : t.total ?? 0);
const clientIdOf = (t: Ticket): string | undefined =>
  typeof t.client === 'object' && t.client ? t.client._id : (t.client as string | undefined);
const clientNameOf = (t: Ticket): string | undefined =>
  typeof t.client === 'object' && t.client ? t.client.name : undefined;

interface Props {
  ticket: Ticket | null;
  /** Nombre a mostrar si se conoce por fuera del ticket (p. ej. `guestName` de una notificación). */
  displayName?: string;
  onClose: () => void;
  onPaid?: () => void;
}

/**
 * Cobro de un ticket pendiente — SOLO admin (POST /payments y /payments/stripe/intent
 * rechazan con 403 a barbero/cliente). Reemplaza la vieja "Caja" del barbero: aquí el
 * ticket llega directo (de la cola de cobro o de una notificación), no hay que
 * resolverlo a partir de una cita.
 */
export function CobrarTicketModal({ ticket, displayName, onClose, onPaid }: Props) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const clientId = ticket ? clientIdOf(ticket) : undefined;
  const charge = useCashCharge();
  const stripe = usePayTicket(clientId);
  const [awaitingWebhook, setAwaitingWebhook] = useState(false);

  const open = !!ticket;
  const amount = ticket ? amountOf(ticket) : undefined;
  const name = displayName ?? (ticket ? clientNameOf(ticket) : undefined);

  // Reinicia el aviso "confirmando" al abrir para otro ticket.
  useEffect(() => {
    if (open) setAwaitingWebhook(false);
  }, [open, ticket?._id]);

  const onCharge = async () => {
    if (!ticket) return;
    try {
      await charge.mutateAsync(ticket._id);
      toast.showSuccess('Cobro en efectivo registrado. Ticket pagado.');
      onPaid?.();
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  const onCard = async () => {
    if (!ticket) return;
    try {
      const res = await stripe.pay(ticket._id);
      if (res === 'paid') {
        toast.showSuccess('¡Pago con tarjeta realizado! Ticket pagado.');
        onPaid?.();
        onClose();
      } else {
        // El cobro se hizo pero el webhook aún no confirmó: no cerramos el modal para
        // poder verificar de nuevo sin perder el ticket de vista.
        setAwaitingWebhook(true);
        toast.show({ message: 'Cobro realizado. Confirmando el pago, puede tardar unos segundos.' });
      }
    } catch (e) {
      // El cliente canceló el PaymentSheet → no es un error que mostrar.
      if ((e as { code?: string })?.code === 'Canceled') return;
      toast.showError(e);
    }
  };

  const onRecheck = async () => {
    if (!ticket) return;
    try {
      const res = await stripe.recheck(ticket._id);
      if (res === 'paid') {
        setAwaitingWebhook(false);
        toast.showSuccess('¡Pago confirmado! Ticket pagado.');
        onPaid?.();
        onClose();
      } else {
        toast.show({ message: 'Todavía procesando. Intenta de nuevo en un momento.' });
      }
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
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
              <Icon name="cash" size={22} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Cobro del servicio</AppText>
              {name ? (
                <AppText variant="caption" muted numberOfLines={1}>
                  {name}
                </AppText>
              ) : null}
            </View>
          </View>

          <View style={{ marginTop: theme.spacing.lg }}>
            <View style={{ alignItems: 'center', paddingVertical: theme.spacing.md }}>
              <AppText variant="caption" muted>
                Total a cobrar
              </AppText>
              <AppText
                color={theme.colors.primary}
                style={{ fontFamily: theme.fonts.heading, fontSize: 44, lineHeight: 50 }}
              >
                {typeof amount === 'number' ? formatCurrency(amount) : '—'}
              </AppText>
              {ticket?.ticketNumber ? (
                <AppText variant="caption" muted>
                  {ticket.ticketNumber}
                </AppText>
              ) : null}
            </View>

            {stripe.enabled ? (
              <Button
                title={stripe.phase === 'confirming' ? 'Confirmando pago…' : 'Pagar con tarjeta'}
                icon="cash"
                loading={stripe.isProcessing}
                onPress={onCard}
              />
            ) : null}

            {awaitingWebhook ? (
              <View style={{ marginTop: theme.spacing.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="pending" size={14} color={theme.colors.textMuted} />
                  <AppText variant="caption" muted style={{ flex: 1 }}>
                    El cobro con tarjeta se realizó; confirmando con el banco.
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
            ) : (
              <Button
                title="Cobrar en efectivo"
                icon="cash"
                variant={stripe.enabled ? 'secondary' : 'primary'}
                loading={charge.isPending}
                onPress={onCharge}
                style={{ marginTop: stripe.enabled ? theme.spacing.sm : 0 }}
              />
            )}
          </View>

          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
