import { http } from '@/api/client';
import type { BarbershopConfig } from '@/types';

export const configApi = {
  get: () => http.get<BarbershopConfig>('/config'),
  map: () => http.get<BarbershopConfig>('/config/map'),
  waitTime: () => http.get<{ estimatedWaitMinutes: number }>('/config/wait-time'),
};
