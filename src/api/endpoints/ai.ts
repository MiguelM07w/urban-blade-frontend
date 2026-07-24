import { http } from '@/api/client';
import type {
  AiAnalyzeResult,
  AnalyzeDto,
  Hairstyle,
  ShareWithBarberDto,
  ShareWithBarberResult,
} from '@/types';

export const aiApi = {
  analyze: (body: AnalyzeDto) => http.post<AiAnalyzeResult>('/ai/analyze', body),
  hairstyles: () => http.get<Hairstyle[]>('/ai/hairstyles'),
  recommendations: (userId: string) => http.get<Hairstyle[]>(`/ai/recommendations/${userId}`),
  shareWithBarber: (body: ShareWithBarberDto) =>
    http.post<ShareWithBarberResult>('/ai/share-with-barber', body),
};
