import { useQuery } from '@tanstack/react-query';
import { configApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';

export function useConfig() {
  return useQuery({ queryKey: qk.config.root, queryFn: configApi.get, staleTime: 5 * 60_000 });
}

export function useConfigMap() {
  return useQuery({ queryKey: qk.config.map, queryFn: configApi.map, staleTime: 5 * 60_000 });
}
