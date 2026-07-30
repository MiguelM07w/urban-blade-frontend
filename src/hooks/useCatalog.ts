import { useQuery } from '@tanstack/react-query';
import { barbersApi, productsApi, promotionsApi, servicesApi } from '@/api/endpoints';
import { reviewsReadApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';

export function useServices() {
  // refetchOnMount 'always': refleja los cambios del admin (duración, imagen, precio).
  return useQuery({ queryKey: qk.services.all, queryFn: servicesApi.list, refetchOnMount: 'always' });
}

export function useFeaturedServices() {
  return useQuery({
    queryKey: qk.services.featured,
    queryFn: servicesApi.featured,
    // /featured devuelve un objeto (o null). Lo normalizamos SIEMPRE a Service[] para
    // que Inicio pueda mapearlo (y seguimos tolerando un array si el backend cambiara).
    select: (d) => (Array.isArray(d) ? d : d ? [d] : []),
    refetchOnMount: 'always',
    // El admin marca el "corte del mes" en otra sesión; refrescamos para reflejarlo
    // sin reiniciar la app aunque el cliente ya esté en Inicio.
    refetchInterval: 60_000,
  });
}

export function useService(id?: string) {
  return useQuery({
    queryKey: qk.services.detail(id ?? ''),
    queryFn: () => servicesApi.get(id as string),
    enabled: !!id,
  });
}

export function useBarbers() {
  return useQuery({ queryKey: qk.barbers.all, queryFn: barbersApi.list });
}

export function useBarber(id?: string) {
  return useQuery({
    queryKey: qk.barbers.detail(id ?? ''),
    queryFn: () => barbersApi.get(id as string),
    enabled: !!id,
  });
}

export function useBarberOfTheDay() {
  return useQuery({ queryKey: qk.barbers.ofTheDay, queryFn: barbersApi.ofTheDay });
}

export function useBarberPortfolio(id?: string) {
  return useQuery({
    queryKey: qk.barbers.portfolio(id ?? ''),
    queryFn: () => barbersApi.portfolio(id as string),
    enabled: !!id,
  });
}

export function useBarberStats(id?: string) {
  return useQuery({
    queryKey: qk.barbers.stats(id ?? ''),
    queryFn: () => barbersApi.stats(id as string),
    enabled: !!id,
  });
}

/** "Reloj" del día: para dibujar libre/ocupado/descanso con precisión. */
export function useDayAvailability(barberId?: string, date?: string) {
  return useQuery({
    queryKey: qk.barbers.dayAvailability(barberId ?? '', date ?? ''),
    queryFn: () => barbersApi.dayAvailability(barberId as string, date as string),
    enabled: !!barberId && !!date,
  });
}

export function useBarberReviews(id?: string) {
  return useQuery({
    queryKey: qk.reviews.byBarber(id ?? ''),
    queryFn: () => reviewsReadApi.byBarber(id as string),
    enabled: !!id,
  });
}

export function usePromotions() {
  return useQuery({ queryKey: qk.promotions.all, queryFn: promotionsApi.list });
}

export function useProducts() {
  return useQuery({ queryKey: qk.products.all, queryFn: productsApi.list });
}

export function useProduct(id?: string) {
  return useQuery({
    queryKey: qk.products.detail(id ?? ''),
    queryFn: () => productsApi.get(id as string),
    enabled: !!id,
  });
}
