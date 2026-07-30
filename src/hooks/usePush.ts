import { useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { usersApi } from '@/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import {
  addNotificationResponseListener,
  configureNotifications,
  getPushToken,
} from '@/lib/notifications';

/** Enruta el toque de una notificación según su `data` y el rol del usuario. */
function handleNotificationData(data: Record<string, unknown>) {
  const role = useAuthStore.getState().user?.role;
  const base = role === 'barber' ? '/(barber)' : role === 'admin' ? '/(admin)' : '/(client)';
  const conversationId = data.conversationId as string | undefined;
  const appointmentId = data.appointmentId as string | undefined;
  const queueEntryId = data.queueEntryId as string | undefined;
  const orderId = data.orderId as string | undefined;
  const contactEmail = data.email as string | undefined; // aviso_admin: nuevo mensaje de contacto
  const ticketId = data.ticketId as string | undefined; // aviso_admin: cobro pendiente (cita o fila)
  const guestName = data.guestName as string | undefined;
  if (conversationId) {
    // El chat existe para los 3 roles; navegamos al hilo con el conversationId.
    router.push(`${base}/chat/${conversationId}` as never);
  } else if (ticketId && role === 'admin') {
    // Cobro pendiente (cita completada o atención de fila) — antes que queueEntryId
    // genérico, porque este lleva directo al cobro de ESE ticket.
    const qs = guestName ? `?ticketId=${ticketId}&guestName=${encodeURIComponent(guestName)}` : `?ticketId=${ticketId}`;
    router.push(`/(admin)/charges${qs}` as never);
  } else if (orderId) {
    // "Compra lista para recoger": cliente → su compra; staff → panel de pedidos.
    const orderHref = role === 'client' ? `/(client)/orders/${orderId}` : '/(admin)/orders';
    router.push(orderHref as never);
  } else if (queueEntryId) {
    // Turno en la fila / cliente nuevo en la fila / corte completado (admin).
    const queueHref =
      role === 'barber'
        ? '/(barber)/(tabs)/queue'
        : role === 'admin'
          ? '/(admin)/(tabs)/queue'
          : '/(client)/queue';
    router.push(queueHref as never);
  } else if (contactEmail && role === 'admin') {
    // Nuevo mensaje del formulario de contacto (aviso_admin).
    router.push('/(admin)/contact' as never);
  } else if (appointmentId) {
    // Las citas viven en la Agenda del barbero / Mis citas del cliente.
    const apptHref = role === 'barber' ? '/(barber)/(tabs)/agenda' : '/(client)/(tabs)/appointments';
    router.push(apptHref as never);
  }
}

/**
 * Registers push notifications for the signed-in user and wires notification taps
 * to navigation. Self-guards on auth; safe to call once in the client layout.
 */
export function usePushNotifications() {
  const userId = useAuthStore((s) => s.user?.id);
  const synced = useRef(false);

  // Configure handler + tap listener once.
  useEffect(() => {
    configureNotifications();
    const sub = addNotificationResponseListener(handleNotificationData);
    return () => sub.remove();
  }, []);

  // Register + sync the token once we have a user.
  useEffect(() => {
    if (!userId || synced.current) return;
    synced.current = true;
    (async () => {
      const token = await getPushToken();
      if (!token) return;
      try {
        await usersApi.updateFcmToken(userId, { fcmToken: token });
      } catch {
        // Non-fatal — token sync will retry next launch.
        synced.current = false;
      }
    })();
  }, [userId]);
}
