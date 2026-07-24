import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contactApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import type { ContactDto } from '@/types';

/** Envía el formulario "Contáctanos" (POST /contact, público). */
export function useSendContact() {
  return useMutation({ mutationFn: (dto: ContactDto) => contactApi.send(dto) });
}

/** Admin: bandeja de mensajes de contacto (GET /contact). */
export function useContactMessages() {
  return useQuery({
    queryKey: qk.contact.all,
    queryFn: contactApi.list,
    refetchOnMount: 'always',
    refetchInterval: 60_000,
  });
}

/** Admin: marca un mensaje como leído (PATCH /contact/:id/read). */
export function useMarkContactRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contactApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.contact.all }),
  });
}
