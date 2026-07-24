import { http } from '@/api/client';
import type { GalleryItem, GalleryQuery, Paginated } from '@/types';

// Feed público de galería: cortes del catálogo + trabajos reales de barberos.
export const galleryApi = {
  list: (query: GalleryQuery = {}) =>
    http.get<Paginated<GalleryItem>>('/gallery', { params: query }),
};
