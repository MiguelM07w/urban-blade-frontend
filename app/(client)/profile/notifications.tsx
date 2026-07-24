import React from 'react';
import { NotificationsView } from '@/features/notifications/NotificationsView';

export default function ClientNotificationsScreen() {
  return <NotificationsView hrefBase="/(client)" appointmentsHref="/(client)/(tabs)/appointments" />;
}
