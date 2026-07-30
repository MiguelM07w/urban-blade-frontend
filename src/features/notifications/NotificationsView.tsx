import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  BackHeader,
  Button,
  Card,
  EmptyState,
  errorMessage,
  Icon,
  type IconName,
  Screen,
  SkeletonList,
  useToast,
} from '@/components';
import { useTheme } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useEngagement';
import type { ChatHrefBase } from '@/hooks/useChat';
import { asArray } from '@/lib/collection';
import { formatRelativeTime } from '@/lib/format';
import { LOYALTY_LEVEL_LABELS, type AppNotification, type NotificationType } from '@/types';

// Icono por tipo de notificación.
const TYPE_ICON: Record<NotificationType, IconName> = {
  recordatorio_cita: 'calendar',
  confirmacion_reserva: 'checkCircle',
  cancelacion_cita: 'closeCircle',
  ticket_completado: 'receipt',
  lista_de_espera: 'time',
  promocion: 'gift',
  recordatorio_corte: 'scissors',
  doble_check: 'doubleCheck',
  alerta_trust_score: 'shield',
  nuevo_estilo: 'sparkles',
  nuevo_mensaje: 'chat',
  aviso_admin: 'mail',
  fila_nuevo_cliente: 'pending',
};

const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

interface Props {
  hrefBase: ChatHrefBase;
  /** A dónde llevan las notificaciones de cita (cliente: Mis citas; barbero: Agenda). */
  appointmentsHref: string;
}

/** Bandeja de notificaciones reutilizable por cliente y barbero. */
export function NotificationsView({ hrefBase, appointmentsHref }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const userId = useCurrentUserId();
  const { data, isLoading, isError, error, refetch } = useNotifications(userId);
  const markRead = useMarkNotificationRead(userId);
  const markAllRead = useMarkAllNotificationsRead(userId);
  const remove = useDeleteNotification(userId);

  const items = asArray<AppNotification>(data);
  const isClient = hrefBase === '/(client)';
  const unreadIds = items.filter((n) => !n.isRead).map((n) => n._id);

  const onMarkAllRead = () => {
    if (!unreadIds.length) return;
    markAllRead.mutate(unreadIds, { onError: (e) => toast.showError(e) });
  };

  const onOpen = (n: AppNotification) => {
    if (!n.isRead) markRead.mutate(n._id);
    const conversationId = str(n.data?.conversationId);
    const appointmentId = str(n.data?.appointmentId);
    const queueEntryId = str(n.data?.queueEntryId);
    const orderId = str(n.data?.orderId);
    const contactEmail = str(n.data?.email); // aviso_admin: nuevo mensaje de contacto
    const ticketId = str(n.data?.ticketId); // aviso_admin: cobro pendiente (cita o fila)
    const isPoints = num(n.data?.pointsEarned) !== undefined;

    if (conversationId) {
      router.push(`${hrefBase}/chat/${conversationId}` as never);
    } else if (ticketId && hrefBase === '/(admin)') {
      // Cobro pendiente — antes que queueEntryId genérico: lleva directo al cobro.
      const guestName = str(n.data?.guestName);
      const qs = guestName ? `?ticketId=${ticketId}&guestName=${encodeURIComponent(guestName)}` : `?ticketId=${ticketId}`;
      router.push(`/(admin)/charges${qs}` as never);
    } else if (queueEntryId) {
      // Turno en la fila (cliente), cliente nuevo en la fila (barbero), o corte
      // completado (admin) — misma fila virtual, tres destinatarios distintos.
      const queueHref = hrefBase === '/(client)' ? '/(client)/queue' : `${hrefBase}/(tabs)/queue`;
      router.push(queueHref as never);
    } else if (orderId) {
      // Compra de productos lista para recoger.
      const orderHref = isClient ? `/(client)/orders/${orderId}` : '/(admin)/orders';
      router.push(orderHref as never);
    } else if (contactEmail && hrefBase === '/(admin)') {
      router.push('/(admin)/contact' as never);
    } else if (isClient && n.type === 'ticket_completado') {
      router.push('/(client)/profile/tickets');
    } else if (isClient && isPoints) {
      router.push('/(client)/loyalty');
    } else if (appointmentId) {
      router.push(appointmentsHref as never);
    }
  };

  // Encabezado propio, compacto y transparente (sin barra nativa): la pantalla ya
  // no muestra el header del Stack (headerShown: false en cada layout de rol).
  const header = <BackHeader title="Notificaciones" />;

  if (isLoading) {
    return (
      <Screen scroll>
        {header}
        <SkeletonList count={4} />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen scroll>
        {header}
        <EmptyState icon="warning" title="No pudimos cargar tus notificaciones" message={errorMessage(error)} actionLabel="Reintentar" actionIcon="refresh" onAction={() => refetch()} />
      </Screen>
    );
  }
  if (items.length === 0) {
    return (
      <Screen scroll>
        {header}
        <EmptyState icon="bell" title="Sin notificaciones" message="Aquí verás reservas, cambios y novedades." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      {header}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: theme.spacing.lg,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surfaceAlt,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <AppText variant="caption" muted>
          {unreadIds.length > 0
            ? `${unreadIds.length} sin leer`
            : 'Todo al día'}
        </AppText>
        <Button
          title="Marcar todas leídas"
          icon="doubleCheck"
          variant="secondary"
          size="sm"
          fullWidth={false}
          disabled={unreadIds.length === 0}
          loading={markAllRead.isPending}
          onPress={onMarkAllRead}
        />
      </View>

      {items.map((n) => {
        const d = (n.data ?? {}) as Record<string, unknown>;
        const pointsEarned = num(d.pointsEarned);
        const cycleProgress = num(d.cycleProgress);
        const rewardCycle = num(d.rewardCycle) ?? 100;
        const totalPoints = num(d.totalPoints);
        const level = str(d.level);
        const isPoints = pointsEarned !== undefined;
        // aviso_admin cubre dos avisos distintos (cobro pendiente vs. mensaje de contacto);
        // distinguimos el ícono por la forma del `data`, no solo por `type`.
        const isPendingCharge = n.type === 'aviso_admin' && !!str(d.ticketId);
        const icon: IconName = isPoints ? 'medal' : isPendingCharge ? 'cash' : TYPE_ICON[n.type] ?? 'bell';
        const ratio = cycleProgress !== undefined ? Math.max(0, Math.min(1, cycleProgress / rewardCycle)) : 0;

        return (
          <Card
            key={n._id}
            onPress={() => onOpen(n)}
            style={{ marginBottom: theme.spacing.md, borderColor: n.isRead ? theme.colors.border : theme.colors.primary }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.md }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: theme.colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={icon} size={20} color={theme.colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {!n.isRead ? (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary }} />
                  ) : null}
                  <AppText weight="semibold" style={{ flex: 1 }}>
                    {n.title}
                  </AppText>
                </View>
                <AppText variant="caption" muted style={{ marginTop: 2 }}>
                  {n.body}
                </AppText>

                {cycleProgress !== undefined ? (
                  <View style={{ marginTop: theme.spacing.sm }}>
                    <View style={{ height: 8, borderRadius: 4, backgroundColor: theme.colors.surfaceAlt, overflow: 'hidden' }}>
                      <View style={{ height: '100%', width: `${ratio * 100}%`, backgroundColor: theme.colors.primary, borderRadius: 4 }} />
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                      <AppText variant="caption" color={theme.colors.primary} weight="semibold">
                        {pointsEarned !== undefined ? `+${pointsEarned} pts · ` : ''}
                        {cycleProgress}/{rewardCycle}
                      </AppText>
                      {totalPoints !== undefined ? (
                        <AppText variant="caption" muted>
                          {totalPoints} pts{level ? ` · ${LOYALTY_LEVEL_LABELS[level as never] ?? level}` : ''}
                        </AppText>
                      ) : null}
                    </View>
                  </View>
                ) : null}

                <AppText variant="caption" muted style={{ marginTop: 6 }}>
                  {formatRelativeTime(n.createdAt)}
                </AppText>
              </View>
              <Pressable hitSlop={8} onPress={() => remove.mutate(n._id, { onError: (e) => toast.showError(e) })}>
                <Icon name="trash" size={18} color={theme.colors.textMuted} />
              </Pressable>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
