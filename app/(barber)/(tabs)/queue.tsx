import React from 'react';
import { Screen } from '@/components';
import { QueuePanel } from '@/features/queue/QueuePanel';

export default function BarberQueueScreen() {
  return (
    <Screen scroll>
      <QueuePanel />
    </Screen>
  );
}
