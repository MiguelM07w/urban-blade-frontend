import React from 'react';
import { NotificationsView } from '@/features/notifications/NotificationsView';

export default function AdminNotificationsScreen() {
  // El admin recibe sobre todo mensajes de chat (navegan por conversationId). Las
  // notificaciones con cita, si las hubiera, llevan al panel.
  return <NotificationsView hrefBase="/(admin)" appointmentsHref="/(admin)/(tabs)/dashboard" />;
}
