import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import type { CreateReviewDto } from '@/types';

/**
 * Crea una reseña de una cita completada. El backend recalcula solo el rating y
 * totalReviews del barbero, así que invalidamos su perfil + reseñas para reflejarlo.
 */
export function useCreateReview(barberId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateReviewDto) => reviewsApi.create(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.reviews.all });
      qc.invalidateQueries({ queryKey: qk.barbers.all });
      qc.invalidateQueries({ queryKey: qk.barbers.ofTheDay });
      if (barberId) {
        qc.invalidateQueries({ queryKey: qk.reviews.byBarber(barberId) });
        qc.invalidateQueries({ queryKey: qk.barbers.detail(barberId) });
      }
    },
  });
}
