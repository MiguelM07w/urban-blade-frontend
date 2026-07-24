import React, { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppText, Button, Icon, Loading, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { ticketsApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { useCashCharge, usePayTicket } from '@/hooks/usePayments';
import { formatCurrency } from '@/lib/format';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';
import type { Appointment, Ticket } from '@/types';

const apptIdOf = (t: Ticket): string | undefined => {
  const ap = t.appointment;
  return typeof ap === 'object' && ap ? ap._id : (ap as string | undefined);
};
const amountOf = (t: Ticket): number => (typeof t.price === 'number' ? t.price : t.total ?? 0);

const clientIdOf = (a: Appointment): string | undefined =>
  typeof a.client === 'object' && a.client ? a.client._id : (a.client as string | undefined);
const clientNameOf = (a: Appointment): string =>
  typeof a.client === 'object' && a.client ? a.client.name : 'Cliente';

/**
 * "Caja": cobra en efectivo el ticket de una cita completada. Resuelve el ticket
 * pendiente del cliente para esa cita y registra el pago (POST /payments).
 */
export function CobrarEfectivoModal({
  appointment,
  onClose,
  onPaid,
}: {
  appointment: Appointment | null;
  onClose: () => void;
  onPaid?: () => void;
}) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const qc = useQueryClient();
  const charge = useCashCharge();
  const open = !!appointment;
  const clientId = appointment ? clientIdOf(appointment) : undefined;
  // Le pasamos el id del CLIENTE dueño del ticket (no el del staff logueado): si no, la
  // invalidación tras el pago refrescaría las queries del staff y esta Caja no vería el
  // cambio reflejado.
  const stripe = usePayTicket(clientId);
  const [awaitingWebhook, setAwaitingWebhook] = useState(false);

  // Reinicia el aviso "confirmando" al abrir el modal para otra cita/cliente.
  useEffect(() => {
    if (open) setAwaitingWebhook(false);
  }, [open, appointment?._id]);

  const tickets = useQuery({
    queryKey: qk.tickets.byClient(clientId ?? ''),
    queryFn: () => ticketsApi.byClient(clientId as string),
    enabled: open && !!clientId,
  });

  const ticket = (tickets.data ?? []).find((t) => apptIdOf(t) === appointment?._id);
  const paid = ticket?.paymentStatus === 'pagado';
  const amount = ticket ? amountOf(ticket) : undefined;

  const refreshClient = () => {
    if (clientId) {
      qc.invalidateQueries({ queryKey: qk.tickets.byClient(clientId) });
      qc.invalidateQueries({ queryKey: qk.payments.byClient(clientId) });
    }
  };

  const onCharge = async () => {
    if (!ticket) return;
    try {
      await charge.mutateAsync(ticket._id);
      refreshClient();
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
      refreshClient();
      if (res === 'paid') {
        toast.showSuccess('¡Pago con tarjeta realizado! Ticket pagado.');
        onPaid?.();
        onClose();
      } else {
        // El cobro se hizo pero el webhook aún no confirmó: no cerramos el modal para
        // que el staff pueda verificar de nuevo sin perder el ticket de vista.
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
      refreshClient();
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
          {/* Encabezado "caja" */}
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
              {appointment ? (
                <AppText variant="caption" muted numberOfLines={1}>
                  {clientNameOf(appointment)}
                </AppText>
              ) : null}
            </View>
          </View>

          <View style={{ marginTop: theme.spacing.lg }}>
            {tickets.isLoading ? (
              <Loading label="Buscando recibo…" />
            ) : !ticket ? (
              <AppText variant="body" muted>
                No encontramos el recibo de esta cita todavía. Refresca en unos segundos o verifica que
                la cita esté completada.
              </AppText>
            ) : paid ? (
              <View style={{ alignItems: 'center', paddingVertical: theme.spacing.md }}>
                <Icon name="checkCircle" size={40} color={theme.colors.success} />
                <AppText variant="subtitle" style={{ marginTop: theme.spacing.sm }}>
                  Este ticket ya está pagado
                </AppText>
              </View>
            ) : (
              <>
                {/* Monto a cobrar, protagonista */}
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
                  {ticket.ticketNumber ? (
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
                  // Ocultamos "Cobrar en efectivo" mientras se confirma la tarjeta: evita
                  // registrar un segundo pago (efectivo) por error sobre el mismo ticket.
                  <Button
                    title="Cobrar en efectivo"
                    icon="cash"
                    variant={stripe.enabled ? 'secondary' : 'primary'}
                    loading={charge.isPending}
                    onPress={onCharge}
                    style={{ marginTop: stripe.enabled ? theme.spacing.sm : 0 }}
                  />
                )}
              </>
            )}
          </View>

          <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
