import { http } from '@/api/client';
import type { ContactDto, ContactMessage } from '@/types';

// Formulario "Contáctanos". `send` es público; `list`/`markRead` son de admin.
export const contactApi = {
  send: (body: ContactDto) => http.post<{ success: boolean }>('/contact', body),
  list: () => http.get<ContactMessage[]>('/contact'),
  markRead: (id: string) => http.patch<ContactMessage>(`/contact/${id}/read`, {}),
};
