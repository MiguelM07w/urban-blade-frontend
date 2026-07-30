import { http } from '@/api/client';
import type { JoinQueueDto, QueueEntry } from '@/types';

// Fila virtual (walk-in). Todos los endpoints requieren autenticación.
export const queueApi = {
  // Unirse a la fila. Cliente que se une a sí mismo NO envía `client`; el staff puede
  // registrar a otro (`client`) o a un invitado (`guestName`).
  join: (body: JoinQueueDto) => http.post<QueueEntry>('/queue', body),
  // Mi lugar (cliente). `null` si no estoy en la fila.
  me: () => http.get<QueueEntry | null>('/queue/me'),
  // Fila completa (staff).
  list: () => http.get<QueueEntry[]>('/queue'),
  // Salir de la fila (dueño de la entrada o staff).
  leave: (id: string) => http.delete<null>(`/queue/${id}`),
  // Staff: llamar al cliente (es su turno) → le llega push "Es tu turno".
  call: (id: string) => http.patch<QueueEntry>(`/queue/${id}/call`, {}),
  // Staff: marcar atendido (sale de la fila, el resto avanza). NO cobra: genera
  // cita completada + ticket PENDIENTE (el admin lo cobra después). `barberId` solo
  // hace falta si la entrada era "cualquiera" y quien marca es admin sin perfil propio.
  served: (id: string, barberId?: string) =>
    http.patch<null>(`/queue/${id}/served`, barberId ? { barberId } : {}),
};
