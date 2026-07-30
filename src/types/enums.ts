// Domain enums — use these exact string values everywhere (they mirror the backend).

export type Role = 'client' | 'barber' | 'admin';

export type HairType = 'liso' | 'ondulado' | 'rizado' | 'muy_rizado';

export type FaceType =
  | 'ovalado'
  | 'redondo'
  | 'cuadrado'
  | 'rectangular'
  | 'diamante'
  | 'corazon';

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmada'
  | 'completada'
  | 'cancelada'
  | 'no_asistio';

export type ServiceCategory = 'corte' | 'barba' | 'combo' | 'tratamiento' | 'otro';

/** Acción que movió el trust score (ver historial). */
export type TrustScoreAction =
  | 'no_asistio'
  | 'cancelacion_tardia'
  | 'cancelacion_normal'
  | 'cita_completada';

export type LoyaltyLevel = 'bronce' | 'plata' | 'oro' | 'platino';

export type NotificationType =
  | 'recordatorio_cita'
  | 'confirmacion_reserva'
  | 'cancelacion_cita'
  | 'ticket_completado'
  | 'lista_de_espera'
  | 'promocion'
  | 'recordatorio_corte'
  | 'doble_check'
  | 'alerta_trust_score'
  | 'nuevo_estilo'
  | 'nuevo_mensaje'
  | 'aviso_admin' // avisos internos al admin (contacto, corte de fila completado)
  | 'fila_nuevo_cliente'; // cliente con app entró a la fila virtual del barbero

export type DayOfWeek =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export type AuthProvider = 'email' | 'google' | 'apple';

export type HairstyleCategory = 'clasico' | 'moderno' | 'fade' | 'texturizado' | 'otro';

export type RecurringType = 'semanal' | 'quincenal' | 'mensual';

export type CancelledBy = 'client' | 'barber' | 'system' | null;

export type ProductCategory = 'shampoo' | 'cera' | 'aceite' | 'crema' | 'otro';

export type PromotionType = 'descuento' | 'servicio_gratis' | 'combo';

// A QUÉ aplica el descuento en el precio (distinto de targetAudience = a quién se notifica).
export type PromotionScope = 'todos' | 'categoria' | 'servicios' | 'primera_cita';

export type WaitingListStatus = 'esperando' | 'notificado' | 'reservado' | 'expirado';

export type MessageType = 'text' | 'image';

export type CouponDiscountType = 'porcentaje' | 'monto_fijo' | 'servicio_gratis';

export type PromotionTargetAudience = 'todos' | 'nivel_oro' | 'nivel_platino' | 'nuevos_clientes';

export type PaymentStatus = 'pendiente' | 'pagado' | 'reembolsado';

export type PaymentMethod = 'efectivo' | 'stripe';

// Compra de productos (Orders / BOPIS).
export type OrderStatus = 'pendiente_pago' | 'pagada' | 'lista' | 'recogida' | 'cancelada';
export type OrderChannel = 'online' | 'mostrador';

// Fila virtual (walk-in queue).
export type QueueStatus = 'esperando' | 'llamado' | 'atendido' | 'cancelado' | 'expirado';

// Galería: origen de cada imagen del feed.
export type GalleryItemType = 'hairstyle' | 'barber_work';

// Registro de auditoría (admin): acciones sensibles registradas por el backend.
export type AuditAction =
  | 'login_success'
  | 'login_failed'
  | 'password_reset'
  | 'user_created'
  | 'user_role_changed'
  | 'user_blocked'
  | 'user_unblocked'
  | 'user_deleted'
  | 'appointment_cancelled'
  | 'appointment_status_changed'
  | 'service_updated'
  | 'promotion_created'
  | 'coupon_created'
  | 'trust_score_restored';

export type AuditOutcome = 'success' | 'failure';

// --- Human-readable labels for enums shown in the UI (Spanish) ---

export const HAIR_TYPE_LABELS: Record<HairType, string> = {
  liso: 'Liso',
  ondulado: 'Ondulado',
  rizado: 'Rizado',
  muy_rizado: 'Muy rizado',
};

export const FACE_TYPE_LABELS: Record<FaceType, string> = {
  ovalado: 'Ovalado',
  redondo: 'Redondo',
  cuadrado: 'Cuadrado',
  rectangular: 'Rectangular',
  diamante: 'Diamante',
  corazon: 'Corazón',
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
  no_asistio: 'No asistió',
};

export const TRUST_SCORE_ACTION_LABELS: Record<TrustScoreAction, string> = {
  no_asistio: 'No asististe a una cita',
  cancelacion_tardia: 'Cancelación tardía',
  cancelacion_normal: 'Cancelación a tiempo',
  cita_completada: 'Cita completada',
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  login_success: 'Inicio de sesión',
  login_failed: 'Intento de acceso fallido',
  password_reset: 'Recuperación de contraseña',
  user_created: 'Usuario creado',
  user_role_changed: 'Rol de usuario cambiado',
  user_blocked: 'Usuario bloqueado',
  user_unblocked: 'Usuario desbloqueado',
  user_deleted: 'Usuario eliminado',
  appointment_cancelled: 'Cita cancelada',
  appointment_status_changed: 'Estado de cita cambiado',
  service_updated: 'Servicio actualizado',
  promotion_created: 'Promoción creada',
  coupon_created: 'Cupón creado',
  trust_score_restored: 'Trust score restaurado',
};

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  corte: 'Corte',
  barba: 'Barba',
  combo: 'Combo',
  tratamiento: 'Tratamiento',
  otro: 'Otro',
};

export const LOYALTY_LEVEL_LABELS: Record<LoyaltyLevel, string> = {
  bronce: 'Bronce',
  plata: 'Plata',
  oro: 'Oro',
  platino: 'Platino',
};

export const HAIR_TYPE_OPTIONS = Object.keys(HAIR_TYPE_LABELS) as HairType[];
export const FACE_TYPE_OPTIONS = Object.keys(FACE_TYPE_LABELS) as FaceType[];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  shampoo: 'Shampoo',
  cera: 'Cera',
  aceite: 'Aceite',
  crema: 'Crema',
  otro: 'Otro',
};

export const PROMOTION_TYPE_LABELS: Record<PromotionType, string> = {
  descuento: 'Descuento',
  servicio_gratis: 'Servicio gratis',
  combo: 'Combo',
};

export const PROMOTION_AUDIENCE_LABELS: Record<PromotionTargetAudience, string> = {
  todos: 'Todos',
  nivel_oro: 'Nivel oro',
  nivel_platino: 'Nivel platino',
  nuevos_clientes: 'Nuevos clientes',
};

export const PROMOTION_SCOPE_LABELS: Record<PromotionScope, string> = {
  todos: 'Todos los servicios',
  categoria: 'Una categoría',
  servicios: 'Servicios específicos',
  primera_cita: 'Primera cita',
};

export const COUPON_DISCOUNT_LABELS: Record<CouponDiscountType, string> = {
  porcentaje: 'Porcentaje',
  monto_fijo: 'Monto fijo',
  servicio_gratis: 'Servicio gratis',
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  recordatorio_cita: 'Recordatorio de cita',
  confirmacion_reserva: 'Confirmación de reserva',
  cancelacion_cita: 'Cancelación de cita',
  ticket_completado: 'Ticket completado',
  lista_de_espera: 'Lista de espera',
  promocion: 'Promoción',
  recordatorio_corte: 'Recordatorio de corte',
  doble_check: 'Doble check',
  alerta_trust_score: 'Alerta trust score',
  nuevo_estilo: 'Nuevo estilo',
  nuevo_mensaje: 'Nuevo mensaje',
  aviso_admin: 'Aviso administrativo',
  fila_nuevo_cliente: 'Nuevo cliente en la fila',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pendiente: 'Pendiente',
  pagado: 'Pagado',
  reembolsado: 'Reembolsado',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  stripe: 'Tarjeta',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente_pago: 'Pendiente de pago',
  pagada: 'Pagada · en preparación',
  lista: 'Lista para recoger',
  recogida: 'Recogida',
  cancelada: 'Cancelada',
};

export const QUEUE_STATUS_LABELS: Record<QueueStatus, string> = {
  esperando: 'En espera',
  llamado: 'Es tu turno',
  atendido: 'Atendido',
  cancelado: 'Cancelado',
  expirado: 'Turno perdido',
};

export const PRODUCT_CATEGORY_OPTIONS = Object.keys(PRODUCT_CATEGORY_LABELS) as ProductCategory[];
export const PROMOTION_TYPE_OPTIONS = Object.keys(PROMOTION_TYPE_LABELS) as PromotionType[];
export const PROMOTION_AUDIENCE_OPTIONS = Object.keys(
  PROMOTION_AUDIENCE_LABELS,
) as PromotionTargetAudience[];
export const PROMOTION_SCOPE_OPTIONS = Object.keys(PROMOTION_SCOPE_LABELS) as PromotionScope[];
export const COUPON_DISCOUNT_OPTIONS = Object.keys(COUPON_DISCOUNT_LABELS) as CouponDiscountType[];
