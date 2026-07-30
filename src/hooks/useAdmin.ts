import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import type {
  AdminCreateUserDto,
  AuditLogQuery,
  BarberOfTheDayDto,
  BroadcastDto,
  CreateCouponDto,
  CreateProductDto,
  CreatePromotionDto,
  CreateServiceDto,
  NotifyPromotionDto,
  Role,
  UpdateConfigDto,
  UpdateProductDto,
  UpdateServiceDto,
} from '@/types';

// --- Usuarios ---
export function useAdminUsers(page = 1, limit = 20) {
  return useQuery({
    queryKey: qk.admin.users(page, limit),
    queryFn: () => adminApi.users(page, limit),
  });
}

// Al crear/actualizar/eliminar usuarios, refrescamos también las listas de barberos:
// un usuario ascendido a "barber" debe aparecer en Reservar y en el chat.
function invalidateUsersAndBarbers(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['admin', 'users'] });
  qc.invalidateQueries({ queryKey: qk.barbers.all });
  qc.invalidateQueries({ queryKey: qk.barbers.ofTheDay });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AdminCreateUserDto) => adminApi.createUser(body),
    onSuccess: () => invalidateUsersAndBarbers(qc),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => invalidateUsersAndBarbers(qc),
  });
}

export function useAdminChangeRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => adminApi.changeUserRole(id, role),
    onSuccess: () => invalidateUsersAndBarbers(qc),
  });
}

export function useAdminBlockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, block, blockedUntil }: { id: string; block: boolean; blockedUntil?: string }) =>
      block ? adminApi.blockUser(id, blockedUntil) : adminApi.unblockUser(id),
    onSuccess: () => invalidateUsersAndBarbers(qc),
  });
}

// --- Citas (reportes) ---
export function useAdminAppointments(page = 1, limit = 20) {
  return useQuery({
    queryKey: qk.admin.appointments(page, limit),
    queryFn: () => adminApi.appointments(page, limit),
  });
}

// --- Servicios ---
export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateServiceDto) => adminApi.createService(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.services.all });
      qc.invalidateQueries({ queryKey: qk.services.featured });
    },
  });
}
export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateServiceDto }) =>
      adminApi.updateService(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.services.all });
      qc.invalidateQueries({ queryKey: qk.services.featured });
    },
  });
}
export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteService(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.services.all });
      qc.invalidateQueries({ queryKey: qk.services.featured });
    },
  });
}

// --- Productos ---
export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProductDto) => adminApi.createProduct(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}
export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateProductDto }) =>
      adminApi.updateProduct(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}
export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}

// --- Promociones ---
export function useCreatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreatePromotionDto) => adminApi.createPromotion(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.promotions.all }),
  });
}
export function useNotifyPromotion() {
  return useMutation({ mutationFn: (body: NotifyPromotionDto) => adminApi.notifyPromotion(body) });
}

// --- Cupones ---
export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCouponDto) => adminApi.createCoupon(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.loyalty.coupons }),
  });
}

// --- Barberos ---
export function useSetBarberOfTheDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: BarberOfTheDayDto }) =>
      adminApi.setBarberOfTheDay(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.barbers.all });
      qc.invalidateQueries({ queryKey: qk.barbers.ofTheDay });
    },
  });
}

// --- Config ---
export function useUpdateConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateConfigDto) => adminApi.updateConfig(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.config.root });
      qc.invalidateQueries({ queryKey: qk.config.map });
    },
  });
}

// --- Notificaciones ---
export function useBroadcast() {
  return useMutation({ mutationFn: (body: BroadcastDto) => adminApi.broadcast(body) });
}

// --- Auditoría ---
export function useAuditLogs(query: AuditLogQuery) {
  return useQuery({
    queryKey: qk.admin.auditLogs(query as Record<string, unknown>),
    queryFn: () => adminApi.auditLogs(query),
    placeholderData: keepPreviousData, // evita parpadeo al cambiar de página/filtro
  });
}
