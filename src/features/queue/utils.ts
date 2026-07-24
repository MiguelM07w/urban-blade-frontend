import type { Barber, QueueEntry, QueueStatus, Service } from '@/types';

/** El servicio de la entrada, ya sea poblado o resuelto contra la lista de servicios. */
export function resolveService(entry: QueueEntry, services?: Service[]): Service | undefined {
  if (entry.service && typeof entry.service === 'object') return entry.service as Service;
  return services?.find((s) => s._id === entry.service);
}

/** Nombre del barbero preferido (o "Primer disponible" si eligió cualquiera). */
export function barberLabel(entry: QueueEntry, barbers?: Barber[]): string {
  const b = entry.barber;
  if (!b) return 'Primer disponible';
  if (typeof b === 'object') return b.user?.name ?? b.name ?? 'Barbero';
  return barbers?.find((x) => x._id === b)?.user?.name ?? 'Barbero';
}

/** Nombre a mostrar del cliente (poblado, invitado, o genérico). */
export function clientLabel(entry: QueueEntry): string {
  if (entry.client && typeof entry.client === 'object') return entry.client.name;
  if (entry.guestName) return entry.guestName;
  return 'Cliente';
}

export function isGuest(entry: QueueEntry): boolean {
  return entry.client == null && !!entry.guestName;
}

/** Una entrada está "viva" en la fila mientras espera o fue llamada. */
export function isActiveStatus(status: QueueStatus): boolean {
  return status === 'esperando' || status === 'llamado';
}

/** Texto humano para la espera estimada. */
export function waitLabel(minutes: number): string {
  if (minutes <= 0) return 'Ya casi';
  if (minutes < 60) return `~${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `~${h} h ${m} min` : `~${h} h`;
}
