import { http } from '@/api/client';
import { toApiDateTime } from '@/lib/format';
import type {
  Appointment,
  Barber,
  BarberStats,
  DayAvailability,
  Product,
  Promotion,
  Review,
  ScheduleItemDto,
  ScheduleSlot,
  Service,
  UpdateBarberDto,
} from '@/types';

export type BarberPeriod = 'day' | 'week' | 'month';

export const servicesApi = {
  list: () => http.get<Service[]>('/services'),
  // OJO: /featured devuelve UN solo servicio (o null), no un array. El hook lo normaliza.
  featured: () => http.get<Service | Service[] | null>('/services/featured'),
  get: (id: string) => http.get<Service>(`/services/${id}`),
};

export const barbersApi = {
  list: () => http.get<Barber[]>('/barbers'),
  // Perfil del barbero en sesión (trae su `_id` y `user` poblado). 404 si no es barbero.
  meProfile: () => http.get<Barber>('/barbers/me/profile'),
  get: (id: string) => http.get<Barber>(`/barbers/${id}`),
  // Barbero: edita su perfil profesional (bio, especialidades, experiencia).
  updateProfile: (id: string, body: UpdateBarberDto) =>
    http.patch<Barber>(`/barbers/${id}`, body),
  ofTheDay: () => http.get<Barber>('/barbers/barber-of-the-day'),
  portfolio: (id: string) => http.get<string[]>(`/barbers/${id}/portfolio`),
  schedule: (id: string) => http.get<ScheduleSlot[]>(`/barbers/${id}/schedule`),
  stats: (id: string) => http.get<BarberStats>(`/barbers/${id}/stats`),
  // "Reloj" del día: franjas de trabajo + bloques ocupados exactos (para dibujar).
  // Ancla `date` a mediodía UTC (igual que available-slots) para que el servidor no
  // lo interprete como el día anterior.
  dayAvailability: (id: string, date: string) =>
    http.get<DayAvailability>(`/barbers/${id}/day-availability`, {
      params: { date: toApiDateTime(date) },
    }),
  // Barbero: su agenda por periodo (día/semana/mes).
  appointments: (id: string, period: BarberPeriod) =>
    http.get<Appointment[]>(`/barbers/${id}/appointments`, { params: { period } }),
  // Barbero: añade una imagen (URL de Cloudinary) al portafolio.
  addPortfolio: (id: string, imageUrl: string) =>
    http.post<Barber>(`/barbers/${id}/portfolio`, { imageUrl }),
  // Barbero: quita una imagen del portafolio (por su URL). Requiere endpoint DELETE en el backend.
  removePortfolio: (id: string, imageUrl: string) =>
    http.delete<Barber>(`/barbers/${id}/portfolio`, { data: { imageUrl } }),
  // Barbero: actualiza su horario.
  updateSchedule: (id: string, schedule: ScheduleItemDto[]) =>
    http.patch<Barber>(`/barbers/${id}/schedule`, { schedule }),
};

export const productsApi = {
  list: () => http.get<Product[]>('/products'),
  get: (id: string) => http.get<Product>(`/products/${id}`),
};

export const promotionsApi = {
  list: () => http.get<Promotion[]>('/promotions'),
  get: (id: string) => http.get<Promotion>(`/promotions/${id}`),
};

export const reviewsApi = {
  list: () => http.get<Review[]>('/reviews'),
  byBarber: (barberId: string) => http.get<Review[]>(`/reviews/barber/${barberId}`),
};
