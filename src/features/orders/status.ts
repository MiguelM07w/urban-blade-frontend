import type { IconName } from '@/components';
import type { OrderStatus } from '@/types';

type Tone = 'warning' | 'info' | 'success' | 'neutral' | 'danger';

export function orderTone(s: OrderStatus): Tone {
  switch (s) {
    case 'pendiente_pago':
      return 'warning';
    case 'pagada':
      return 'info';
    case 'lista':
      return 'success';
    case 'recogida':
      return 'neutral';
    case 'cancelada':
      return 'danger';
  }
}

export function orderIcon(s: OrderStatus): IconName {
  switch (s) {
    case 'pendiente_pago':
      return 'clock';
    case 'pagada':
      return 'pending';
    case 'lista':
      return 'checkCircle';
    case 'recogida':
      return 'doubleCheck';
    case 'cancelada':
      return 'closeCircle';
  }
}
