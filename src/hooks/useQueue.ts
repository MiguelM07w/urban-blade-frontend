import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queueApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { useAuthStore } from '@/stores/auth.store';
import type { JoinQueueDto } from '@/types';

/**
 * Mi lugar en la fila (cliente). Se refresca solo cada 30s y al montar, porque la
 * posición/espera cambian cuando el staff hace avanzar la fila. `null` = no estoy en la fila.
 */
export function useMyQueue() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: qk.queue.mine,
    queryFn: queueApi.me,
    enabled: !!userId,
    refetchOnMount: 'always',
    refetchInterval: 30_000,
  });
}

/** Fila completa (staff). Refresco frecuente para reflejar el avance en vivo. */
export function useQueueList(enabled = true) {
  return useQuery({
    queryKey: qk.queue.all,
    queryFn: queueApi.list,
    enabled,
    refetchOnMount: 'always',
    refetchInterval: 20_000,
  });
}

function useInvalidateQueue() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: qk.queue.all });
    qc.invalidateQueries({ queryKey: qk.queue.mine });
  };
}

export function useJoinQueue() {
  const invalidate = useInvalidateQueue();
  return useMutation({
    mutationFn: (body: JoinQueueDto) => queueApi.join(body),
    onSuccess: () => invalidate(),
  });
}

export function useLeaveQueue() {
  const invalidate = useInvalidateQueue();
  return useMutation({
    mutationFn: (id: string) => queueApi.leave(id),
    onSuccess: () => invalidate(),
  });
}

export function useCallQueue() {
  const invalidate = useInvalidateQueue();
  return useMutation({
    mutationFn: (id: string) => queueApi.call(id),
    onSuccess: () => invalidate(),
  });
}

/**
 * Marcar atendido: NO cobra (deja un ticket pendiente que el admin cobrará después).
 * `barberId` solo es necesario si la entrada era "cualquiera" y quien marca es admin.
 */
export function useServeQueue() {
  const invalidate = useInvalidateQueue();
  return useMutation({
    mutationFn: ({ id, barberId }: { id: string; barberId?: string }) => queueApi.served(id, barberId),
    onSuccess: () => invalidate(),
  });
}
