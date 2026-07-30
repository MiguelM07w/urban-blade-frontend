import { http } from '@/api/client';
import type {
  AdminCreateUserDto,
  Appointment,
  AuditLog,
  AuditLogQuery,
  BarberOfTheDayDto,
  BarbershopConfig,
  BroadcastDto,
  Coupon,
  CreateCouponDto,
  CreateProductDto,
  CreatePromotionDto,
  CreateServiceDto,
  NotifyPromotionDto,
  Paginated,
  Product,
  Promotion,
  SendNotificationDto,
  Service,
  UpdateConfigDto,
  UpdateProductDto,
  UpdateServiceDto,
  User,
} from '@/types';
import type { Barber, Role } from '@/types';

// Operaciones exclusivas de administrador. Todas requieren rol admin en el backend.
export const adminApi = {
  // --- Usuarios (listado paginado) ---
  users: (page = 1, limit = 20) =>
    http.get<Paginated<User>>('/users', { params: { page, limit } }),
  // Alta de staff con rol (admin). NO inicia sesión; si role==='barber' crea su perfil Barber.
  createUser: (body: AdminCreateUserDto) => http.post<User>('/admin/users', body),
  deleteUser: (id: string) => http.delete<unknown>(`/users/${id}`),
  // Cambiar rol (admin). Ascender a 'barber' crea/reactiva su perfil Barber automáticamente.
  changeUserRole: (id: string, role: Role) =>
    http.patch<User>(`/admin/users/${id}/role`, { role }),
  // Bloquear (blockedUntil ISO opcional; omitir = permanente) / desbloquear.
  blockUser: (id: string, blockedUntil?: string) =>
    http.patch<User>(`/admin/users/${id}/block`, blockedUntil ? { blockedUntil } : {}),
  unblockUser: (id: string) => http.patch<User>(`/admin/users/${id}/unblock`, {}),

  // --- Citas (paginado, para reportes) ---
  appointments: (page = 1, limit = 20) =>
    http.get<Paginated<Appointment>>('/appointments', { params: { page, limit } }),

  // --- Servicios ---
  createService: (body: CreateServiceDto) => http.post<Service>('/services', body),
  updateService: (id: string, body: UpdateServiceDto) => http.patch<Service>(`/services/${id}`, body),
  // Soft delete (mismo patrón que productos): deja de listarse en GET /services.
  deleteService: (id: string) => http.delete<null>(`/services/${id}`),

  // --- Productos ---
  createProduct: (body: CreateProductDto) => http.post<Product>('/products', body),
  updateProduct: (id: string, body: UpdateProductDto) => http.patch<Product>(`/products/${id}`, body),
  // Soft delete: marca isActive:false y deja de listarse en GET /products.
  deleteProduct: (id: string) => http.delete<null>(`/products/${id}`),

  // --- Promociones ---
  createPromotion: (body: CreatePromotionDto) => http.post<Promotion>('/promotions', body),
  notifyPromotion: (body: NotifyPromotionDto) => http.post<unknown>('/promotions/notify', body),

  // --- Cupones ---
  createCoupon: (body: CreateCouponDto) => http.post<Coupon>('/loyalty/coupons', body),

  // --- Barberos ---
  setBarberOfTheDay: (id: string, body: BarberOfTheDayDto) =>
    http.patch<Barber>(`/barbers/${id}/barber-of-the-day`, body),

  // --- Config barbería ---
  updateConfig: (body: UpdateConfigDto) => http.patch<BarbershopConfig>('/config', body),

  // --- Notificaciones ---
  broadcast: (body: BroadcastDto) => http.post<unknown>('/notifications/broadcast', body),
  sendNotification: (body: SendNotificationDto) => http.post<unknown>('/notifications/send', body),

  // --- Auditoría (registro de acciones sensibles, más recientes primero) ---
  auditLogs: (query: AuditLogQuery = {}) =>
    http.get<Paginated<AuditLog>>('/audit-logs', { params: query }),
};
