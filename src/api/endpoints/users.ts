import { http } from '@/api/client';
import type {
  AdminSummary,
  Appointment,
  FcmTokenDto,
  Hairstyle,
  UpdateUserDto,
  User,
} from '@/types';

export const usersApi = {
  get: (id: string) => http.get<User>(`/users/${id}`),
  update: (id: string, body: UpdateUserDto) => http.patch<User>(`/users/${id}`, body),
  history: (id: string) => http.get<Appointment[]>(`/users/${id}/history`),
  favorites: (id: string) => http.get<Hairstyle[]>(`/users/${id}/favorites`),
  addFavorite: (id: string, hairstyleId: string) =>
    http.post<User>(`/users/${id}/favorites/${hairstyleId}`, {}),
  updateFcmToken: (id: string, body: FcmTokenDto) =>
    http.patch<User>(`/users/${id}/fcm-token`, body),
  /** Admins activos visibles para admin/barbero (para que el barbero inicie el chat). */
  admins: () => http.get<AdminSummary[]>('/users/admins'),
};
