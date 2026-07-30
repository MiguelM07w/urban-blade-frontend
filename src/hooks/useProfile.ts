import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { useAuthStore } from '@/stores/auth.store';
import type { UpdateUserDto } from '@/types';

export function useCurrentUserId() {
  return useAuthStore((s) => s.user?.id);
}

export function useUser(id?: string) {
  return useQuery({
    queryKey: qk.users.detail(id ?? ''),
    queryFn: () => usersApi.get(id as string),
    enabled: !!id,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const patchUser = useAuthStore((s) => s.patchUser);
  return useMutation({
    mutationFn: (body: UpdateUserDto) => usersApi.update(userId as string, body),
    onSuccess: async (user) => {
      // Keep the cached auth user (name/avatar) in sync with the profile edit.
      await patchUser({ name: user.name, avatar: user.avatar });
      if (userId) qc.invalidateQueries({ queryKey: qk.users.detail(userId) });
    },
  });
}

export function useFavorites(id?: string) {
  return useQuery({
    queryKey: qk.users.favorites(id ?? ''),
    queryFn: () => usersApi.favorites(id as string),
    enabled: !!id,
    refetchOnMount: 'always',
  });
}

export function useAddFavorite() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  return useMutation({
    mutationFn: (hairstyleId: string) => usersApi.addFavorite(userId as string, hairstyleId),
    onSuccess: () => {
      if (userId) qc.invalidateQueries({ queryKey: qk.users.favorites(userId) });
    },
  });
}

export function useCutHistory(id?: string) {
  return useQuery({
    queryKey: qk.users.history(id ?? ''),
    queryFn: () => usersApi.history(id as string),
    enabled: !!id,
  });
}

/** Admins con los que el barbero puede iniciar chat (equivalente a useBarbers() del cliente). */
export function useAdmins() {
  return useQuery({ queryKey: qk.users.admins, queryFn: usersApi.admins });
}
