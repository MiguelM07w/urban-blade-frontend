import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { galleryApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import type { GalleryQuery } from '@/types';

/** Feed público de galería (cortes + trabajos de barberos), filtrable y paginado. */
export function useGallery(query: GalleryQuery = {}) {
  return useQuery({
    queryKey: qk.gallery.list(query as Record<string, unknown>),
    queryFn: () => galleryApi.list(query),
    placeholderData: keepPreviousData, // evita parpadeo al cambiar filtros/página
  });
}
