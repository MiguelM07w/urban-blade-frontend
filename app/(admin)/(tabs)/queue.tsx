import React from 'react';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { QueuePanel } from '@/features/queue/QueuePanel';

export default function AdminQueueScreen() {
  return (
    <AdminScreen title="Fila virtual" subtitle="Walk-ins de hoy">
      <QueuePanel showHeader={false} />
    </AdminScreen>
  );
}
