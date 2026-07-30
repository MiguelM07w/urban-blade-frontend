// Request body shapes. Send ONLY declared fields — the backend rejects unknown
// properties (forbidNonWhitelisted). PATCH bodies are optional subsets.

import type {
  AuditAction,
  CouponDiscountType,
  DayOfWeek,
  FaceType,
  GalleryItemType,
  HairType,
  HairstyleCategory,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  PromotionScope,
  PromotionTargetAudience,
  PromotionType,
  RecurringType,
  Role,
  ServiceCategory,
} from './enums';

// --- Auth ---

export interface RegisterDto {
  name: string;
  email: string;
  password: string; // min 6
  phone?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface GoogleAuthDto {
  idToken: string;
}

export interface RefreshDto {
  refreshToken: string;
}

export interface ForgotPasswordDto {
  email: string;
}

// Paso 2 del flujo de recuperación: valida el código sin consumirlo (sigue vivo
// para el paso 3). 200 { valid: true } si es correcto; 401 si es inválido/expiró.
export interface VerifyResetCodeDto {
  email: string;
  code: string;
}

// El backend acepta DOS formas de identificar la solicitud (manda solo UNA):
//   (A) recomendada — código de 6 dígitos que llega al correo, junto con el email.
//   (B) compatibilidad — el token JWT del enlace/deep link antiguo.
export type ResetPasswordDto = { email: string; code: string; newPassword: string } | { token: string; newPassword: string };

// --- Users ---

export interface UpdateUserDto {
  name?: string;
  phone?: string;
  avatar?: string;
  hairType?: HairType;
  faceType?: FaceType;
}

export interface FcmTokenDto {
  fcmToken: string;
}

/** Formulario público "Contáctanos" (POST /contact). */
export interface ContactDto {
  name: string;
  email: string;
  message: string;
  phone?: string;
}

// --- Appointments ---

export interface CreateAppointmentDto {
  barber: string;
  service: string;
  date: string; // ISO date
  startTime: string; // "HH:mm"
  isRecurring?: boolean;
  recurringType?: RecurringType;
  notes?: string;
  styleSelected?: string;
  coupon?: string; // código de cupón a aplicar (se congela en el ticket al completar)
}

export interface CancelAppointmentDto {
  cancelReason?: string;
}

export interface RescheduleAppointmentDto {
  date: string;
  startTime: string;
}

export interface UpdateAppointmentStatusDto {
  status: 'confirmada' | 'completada' | 'cancelada' | 'no_asistio';
  cancelReason?: string;
}

/**
 * Registro de atención directa / walk-in (staff): crea de golpe una cita completada +
 * ticket + pago y ocupa el slot. Cliente = `client` (con cuenta) o `guestName` (invitado),
 * o ninguno (anónimo).
 */
export interface WalkInDto {
  barber: string;
  service: string;
  date: string; // ISO date (YYYY-MM-DD)
  startTime: string; // "HH:mm"
  client?: string;
  guestName?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

// --- Reviews ---

export interface CreateReviewDto {
  appointment: string;
  rating: number; // 1..5
  comment?: string;
  photos?: string[];
}

export interface UpdateReviewDto {
  rating?: number;
  comment?: string;
  photos?: string[];
}

// --- Loyalty ---

export interface RedeemCouponDto {
  code: string;
}

export interface ValidateReferralDto {
  referralCode: string;
}

// --- Waiting list ---

export interface CreateWaitingListDto {
  barber?: string;
  service: string;
  preferredDate: string;
  preferredTimeRange?: { start: string; end: string };
}

// --- Pagos ---

/** Pedir el intento de pago con tarjeta (POST /payments/stripe/intent). */
export interface StripeIntentDto {
  ticket: string;
}

/** Registrar pago en efectivo (staff). El monto/cliente salen del ticket. */
export interface CashPaymentDto {
  ticket: string;
  method?: 'efectivo';
  notes?: string;
}

/** Cambiar estado de un pago (admin): reembolso, etc. */
export interface UpdatePaymentStatusDto {
  status: PaymentStatus;
}

// --- Compra de productos (Orders) ---

export interface OrderItemInput {
  product: string;
  quantity: number;
}

/** Crear la compra (carrito). Solo product + quantity; el backend congela nombre/precio. */
export interface CreateOrderDto {
  items: OrderItemInput[];
}

/** Venta en mostrador (staff): con cuenta (client) o invitado (guestName). */
export interface CounterSaleDto {
  items: OrderItemInput[];
  client?: string;
  guestName?: string;
  paymentMethod?: 'efectivo';
}

// --- Fila virtual (walk-in queue) ---

/**
 * Unirse a la fila. Un cliente que se une a sí mismo envía SOLO `service` (+ `barber`
 * opcional). El staff puede registrar a otra persona con cuenta (`client`) o a un
 * invitado sin cuenta (`guestName`/`guestPhone`). No mezclar `client` con `guestName`.
 */
export interface JoinQueueDto {
  service: string; // requerido: define la duración
  barber?: string; // preferido; omitir = cualquiera
  client?: string; // SOLO staff: registrar a otro usuario con cuenta
  guestName?: string; // SOLO staff: invitado sin cuenta
  guestPhone?: string;
}

// --- Galería ---

/** Filtros del feed público GET /gallery (todos opcionales). */
export interface GalleryQuery {
  type?: GalleryItemType;
  faceType?: FaceType;
  hairType?: HairType;
  category?: HairstyleCategory;
  barber?: string;
  trending?: boolean;
  page?: number;
  limit?: number;
}

// --- Auditoría (admin) ---

/** Filtros de GET /audit-logs (todos opcionales). */
export interface AuditLogQuery {
  page?: number;
  limit?: number;
  action?: AuditAction;
  actor?: string;
}

// --- AI ---

export interface AnalyzeDto {
  faceType: FaceType;
  hairType: HairType;
  selfieUrl?: string;
}

export interface ShareWithBarberDto {
  barber: string;
  hairstyle: string;
}

// --- Chat ---

export interface CreateConversationDto {
  participants: string[]; // >= 2 ids
  appointment?: string;
}

export interface SendMessageDto {
  conversation: string;
  type?: 'text' | 'image';
  content?: string;
  imageUrl?: string;
}

// --- Barber schedule (self-service, if ever used client-side) ---

export interface ScheduleItemDto {
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isAvailable?: boolean;
}

/** Perfil profesional del barbero (PATCH /barbers/:barberId). El email/identidad va por /users. */
export interface UpdateBarberDto {
  bio?: string;
  specialty?: string[];
  experience?: number;
}

// ─────────────────────────── ADMIN ───────────────────────────

// Servicios
export interface CreateServiceDto {
  name: string;
  description?: string;
  price: number; // >= 0
  duration: number; // minutos, >= 1
  category: ServiceCategory;
  image?: string;
  isMonthlyFeatured?: boolean;
}
export type UpdateServiceDto = Partial<CreateServiceDto>;

// Productos
export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  image?: string;
  brand?: string;
  category: ProductCategory;
}
export type UpdateProductDto = Partial<CreateProductDto>;

// Promociones
export interface CreatePromotionDto {
  title: string;
  description?: string;
  image?: string;
  type: PromotionType;
  discountValue?: number; // % si type === 'descuento'
  startDate: string;
  endDate: string;
  targetAudience?: PromotionTargetAudience; // a quién se NOTIFICA
  scope?: PromotionScope; // a QUÉ aplica el descuento
  category?: ServiceCategory; // requerido si scope === 'categoria'
  services?: string[]; // requerido si scope === 'servicios'
}
export interface NotifyPromotionDto {
  promotionId: string;
}

// Cupones
export interface CreateCouponDto {
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minVisitsRequired?: number;
  expiresAt: string;
  maxUses?: number;
}

// Barberos
export interface BarberOfTheDayDto {
  isBarberOfTheDay: boolean;
}

// Config de la barbería (subconjunto)
export interface UpdateConfigDto {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  coordinates?: { lat: number; lng: number };
  googleMapsUrl?: string;
  wazeUrl?: string;
  maxAppointmentsPerSlot?: number;
  slotDuration?: number;
  cancellationWindowHours?: number;
  isOpen?: boolean;
}

// Notificaciones (admin)
export interface BroadcastDto {
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, unknown>;
}
export interface SendNotificationDto extends BroadcastDto {
  user: string;
}

// Gestión de usuarios (admin).
// NOTA: bloquear/desbloquear y cambiar rol no están documentados como endpoint propio;
// se intentan vía PATCH /users/:id y se confirman contra Swagger. El backend puede
// rechazar campos no permitidos (forbidNonWhitelisted) y el error se mostrará al admin.
export interface AdminUpdateUserDto {
  isBlocked?: boolean;
  blockedUntil?: string | null;
  role?: Role;
}

/** Alta de usuario desde el panel admin (POST /users, requiere rol admin). */
export interface AdminCreateUserDto {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
}
