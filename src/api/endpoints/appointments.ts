import { http } from '@/api/client';
import { toApiDateTime } from '@/lib/format';
import type {
  Appointment,
  AppointmentQuote,
  CancelAppointmentDto,
  CreateAppointmentDto,
  RescheduleAppointmentDto,
  UpdateAppointmentStatusDto,
  WalkInDto,
} from '@/types';

export const appointmentsApi = {
  // Anclamos `date` a mediodía UTC (igual que en available-slots): así el servidor no
  // interpreta el día como el anterior y no rechaza la cita con "fuera de horario".
  create: (body: CreateAppointmentDto) =>
    http.post<Appointment>('/appointments', { ...body, date: toApiDateTime(body.date) }),
  availableSlots: (barber: string, date: string, service?: string) =>
    http.get<string[]>('/appointments/available-slots', {
      // Con `service`, cada slot reserva el bloque completo de service.duration
      // (respeta duración y descansos del barbero). Sin él, el backend usa bloques de 30 min.
      // `date` va anclada a mediodía UTC para que el servidor no la lea como el día
      // anterior (bug de zona horaria que dejaba el lunes como domingo → sin horarios).
      params: { barber, date: toApiDateTime(date), ...(service ? { service } : {}) },
    }),
  // Precio del servicio con la MEJOR promoción vigente aplicada (cliente del token).
  // Con `coupon`, el backend valida el cupón y lo descuenta también.
  quote: (service: string, coupon?: string) =>
    http.get<AppointmentQuote>('/appointments/quote', {
      params: { service, ...(coupon ? { coupon } : {}) },
    }),
  waitTime: () => http.get<{ estimatedWaitMinutes: number }>('/appointments/wait-time'),
  cancel: (id: string, body: CancelAppointmentDto) =>
    http.patch<Appointment>(`/appointments/${id}/cancel`, body),
  confirm: (id: string) => http.patch<Appointment>(`/appointments/${id}/confirm`, {}),
  reschedule: (id: string, body: RescheduleAppointmentDto) =>
    http.patch<Appointment>(`/appointments/${id}/reschedule`, {
      ...body,
      date: toApiDateTime(body.date),
    }),
  // Barbero: cambia el estado de una cita.
  updateStatus: (id: string, body: UpdateAppointmentStatusDto) =>
    http.patch<Appointment>(`/appointments/${id}/status`, body),
  // Staff: registra una atención directa (walk-in) ya ocurrida → cita completada + ticket + pago.
  // Anclamos la fecha a mediodía UTC (igual que create) para evitar el desfase de zona horaria.
  walkIn: (body: WalkInDto) =>
    http.post<Appointment>('/appointments/walk-in', { ...body, date: toApiDateTime(body.date) }),
};
