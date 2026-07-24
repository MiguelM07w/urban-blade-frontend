import React from 'react';
import { NotificationsView } from '@/features/notifications/NotificationsView';

export default function BarberNotificationsScreen() {
  // Las notificaciones de cita del barbero llevan a su Agenda.
  return <NotificationsView hrefBase="/(barber)" appointmentsHref="/(barber)/(tabs)/agenda" />;
}
