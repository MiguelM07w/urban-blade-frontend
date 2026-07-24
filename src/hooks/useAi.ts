import { useMutation, useQuery } from '@tanstack/react-query';
import { aiApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import type { AnalyzeDto, ShareWithBarberDto } from '@/types';

export function useHairstyles() {
  return useQuery({ queryKey: qk.ai.hairstyles, queryFn: aiApi.hairstyles });
}

export function useRecommendations(userId?: string) {
  return useQuery({
    queryKey: qk.ai.recommendations(userId ?? ''),
    queryFn: () => aiApi.recommendations(userId as string),
    enabled: !!userId,
  });
}

export function useAnalyze() {
  return useMutation({ mutationFn: (dto: AnalyzeDto) => aiApi.analyze(dto) });
}

export function useShareWithBarber() {
  return useMutation({ mutationFn: (dto: ShareWithBarberDto) => aiApi.shareWithBarber(dto) });
}
