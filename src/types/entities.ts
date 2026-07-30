// Entity shapes returned by the backend.
// NOTE: entities use `_id` (Mongo). The ONLY exception is the `user` object inside
// auth responses, which uses `id` (see AuthUser below).

import type {
  AppointmentStatus,
  AuditAction,
  AuditOutcome,
  AuthProvider,
  CancelledBy,
  CouponDiscountType,
  DayOfWeek,
  FaceType,
  GalleryItemType,
  HairType,
  HairstyleCategory,
  LoyaltyLevel,
  MessageType,
  NotificationType,
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  PromotionScope,
  PromotionType,
  QueueStatus,
  RecurringType,
  Role,
  ServiceCategory,
  TrustScoreAction,
  WaitingListStatus,
} from './enums';

// --- Auth ---

export interface AuthUser {
  id: string; // NOTE: `id`, not `_id`, only inside auth responses
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

// --- User ---

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  hairType?: HairType;
  faceType?: FaceType;
  favoriteStyles: string[]; // Hairstyle ids (or populated in /favorites)
  authProvider: AuthProvider;
  role: Role;
  isActive: boolean;
  isBlocked: boolean;
  blockedUntil: string | null;
  fcmToken?: string;
  createdAt: string;
  updatedAt: string;
}

/** Datos públicos de un admin (GET /users/admins) — para que el barbero le escriba primero. */
export interface AdminSummary {
  _id: string;
  name: string;
  avatar?: string;
}

// --- Service ---

export interface Service {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration: number; // minutes
  category: ServiceCategory;
  image?: string;
  isActive: boolean;
  isMonthlyFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- Barber ---

export interface ScheduleSlot {
  dayOfWeek: DayOfWeek;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  isAvailable?: boolean;
}

export interface BarberUserRef {
  _id?: string;
  name: string;
  avatar?: string;
  email?: string;
}

export interface Barber {
  _id: string;
  user: BarberUserRef; // populated
  specialty: string[];
  experience: number;
  bio: string;
  portfolio: string[];
  schedule: ScheduleSlot[];
  rating: number;
  totalReviews: number;
  isBarberOfTheDay: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BarberStats {
  total: number;
  completadas: number;
  canceladas: number;
  noAsistio: number;
}

// --- Reloj del día (GET /barbers/:id/day-availability) ---

export interface WorkingHoursRange {
  start: string; // "HH:mm"
  end: string;
}

export interface BusyBlock {
  start: string;
  end: string;
  type: 'cita' | 'descanso';
}

/** Foto del día de un barbero: franjas de trabajo + bloques ocupados exactos (para dibujar). */
export interface DayAvailability {
  workingHours: WorkingHoursRange[]; // vacío = libra ese día
  busy: BusyBlock[]; // ordenados por hora
}

// --- Appointment ---

export interface Appointment {
  _id: string;
  client: string | User;
  barber: string | Barber;
  service: string | Service;
  date: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  status: AppointmentStatus;
  cancelledBy: CancelledBy;
  cancelReason: string | null;
  isRecurring: boolean;
  recurringType: RecurringType | null;
  confirmationDeadline: string;
  confirmedByClient: boolean;
  estimatedWaitTime: number;
  notes: string;
  styleSelected: string | null;
  createdAt: string;
  updatedAt: string;
}

// --- Review ---

export interface Review {
  _id: string;
  appointment: string;
  client: string | User;
  barber: string | Barber;
  rating: number;
  comment?: string;
  photos: string[];
  createdAt: string;
  updatedAt: string;
}

// --- Loyalty ---

export interface LoyaltyHistoryEntry {
  date: string;
  action: string;
  pointsChanged: number;
  description: string;
}

export interface Loyalty {
  _id: string;
  user: string;
  points: number;
  level: LoyaltyLevel;
  totalVisits: number;
  freeServicesEarned: number;
  history: LoyaltyHistoryEntry[];
  referralCode: string;
  referredBy: string | null;
  totalReferrals: number;
  claimedLevelBenefits?: LoyaltyLevel[]; // niveles cuyo bono de servicio gratis ya se otorgó
}

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: 'porcentaje' | 'monto_fijo' | 'servicio_gratis';
  discountValue: number;
  minVisitsRequired?: number;
  expiresAt: string;
  maxUses?: number;
  isActive?: boolean;
}

// --- Trust score ---

export interface TrustScoreHistoryEntry {
  date: string;
  action: TrustScoreAction;
  pointsChanged: number;
  description: string;
}

export interface TrustScore {
  _id?: string;
  user: string;
  score: number;
  level?: string;
  canBook?: boolean;
  history?: TrustScoreHistoryEntry[];
}

// --- Hairstyle / AI ---

export interface Hairstyle {
  _id: string;
  name: string;
  description: string;
  faceTypes: FaceType[];
  hairTypes: HairType[];
  images: string[];
  overlayImage?: string;
  category: HairstyleCategory;
  isActive: boolean;
  isTrending: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiAnalyzeResult {
  recommendations: Hairstyle[];
  historyId: string;
}

export interface ShareWithBarberResult {
  shared: boolean;
  conversationId: string;
}

// --- Ticket / Payment ---

export interface Ticket {
  _id: string;
  ticketNumber?: string; // "TB-2026-0001"
  client: string | User;
  barber?: string | Barber;
  appointment?: string | Appointment; // puede venir poblado (con date/startTime)
  service?: string | Service;
  services?: Array<{ service: string | Service; price: number }>;

  // --- Desglose de precio congelado en el ticket (backend actual) ---
  basePrice?: number; // precio ORIGINAL del servicio, sin descuento
  discount?: number; // monto descontado (0 si no hubo promo)
  price?: number; // precio FINAL cobrado (= basePrice - discount)
  appliedPromotion?: {
    promotion: string; // id
    title: string;
    type: PromotionType;
    discountValue: number;
    scope: PromotionScope;
  } | null;
  appliedCoupon?: {
    coupon: string; // id
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    discount: number; // dinero descontado por el cupón
  } | null;

  total?: number; // compat: tickets viejos usaban `total` como precio cobrado
  subtotal?: number; // compat: precio original en tickets previos
  status?: string;
  serviceDate?: string; // ISO
  completedAt?: string; // ISO
  // Algunos backends copian la fecha/hora de la cita al ticket:
  date?: string;
  startTime?: string;
  endTime?: string;
  paymentMethod?: string;
  paymentStatus?: 'pendiente' | 'pagado';
  createdAt: string;
  updatedAt?: string;
}

/** El ticket poblado en listados de pagos (subconjunto). */
export interface PaymentTicketRef {
  _id?: string;
  ticketNumber?: string;
  price?: number;
}

export interface Payment {
  _id: string;
  ticket: string | PaymentTicketRef | Ticket;
  client: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string | null;
  notes?: string;
  stripePaymentIntentId: string | null; // solo pagos con tarjeta
  createdAt: string;
  updatedAt?: string;
}

/** Respuesta de POST /payments/stripe/intent. */
export interface StripeIntentResult {
  clientSecret: string;
  paymentId: string;
  amount: number;
  currency: string;
}

// --- Compra de productos (Orders / BOPIS: recoger en el local) ---

export interface OrderItem {
  product: string; // id
  name: string; // congelado
  unitPrice: number; // congelado
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string; // "OR-2026-0001"
  client: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  channel: OrderChannel;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  readyAt: string | null;
  pickedUpAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/** Respuesta de POST /orders/:id/pay-stripe (sin paymentId; se consulta la orden). */
export interface OrderStripeIntent {
  clientSecret: string;
  amount: number;
  currency: string;
}

// --- Notification ---

export interface AppNotification {
  _id: string;
  user: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

// --- Waiting list ---

export interface WaitingList {
  _id: string;
  client: string;
  barber: string | null;
  service: string | Service;
  preferredDate: string;
  preferredTimeRange?: { start: string; end: string };
  status: WaitingListStatus;
  notifiedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

// --- Products / Promotions ---

export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  stock?: number;
  image?: string;
  brand?: string;
  category: ProductCategory;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  _id: string;
  title: string;
  description?: string;
  image?: string;
  type: PromotionType;
  discountValue?: number;
  startDate: string;
  endDate: string;
  targetAudience?: 'todos' | 'nivel_oro' | 'nivel_platino' | 'nuevos_clientes';
  scope?: PromotionScope; // a QUÉ aplica el descuento
  category?: ServiceCategory; // si scope === 'categoria'
  services?: string[]; // si scope === 'servicios' (ids)
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Cotización de precio de un servicio con TODOS los beneficios del usuario del token
 * ya aplicados (GET /appointments/quote): promoción vigente, cupón de Fidelización
 * ya canjeado (o uno manual por ?coupon=) y servicio gratis por nivel/visitas.
 */
export interface AppointmentQuote {
  basePrice: number;
  discount: number; // dinero descontado TOTAL (promoción + cupón acumulados, o basePrice si es gratis)
  finalPrice: number; // basePrice - discount; lo que se cobra. 0 si freeService aplica
  promotion: {
    id: string;
    title: string;
    type: PromotionType;
    discountValue?: number;
    scope?: PromotionScope;
  } | null;
  // Cupón aplicado — manual (?coupon=) o auto-detectado (el que el usuario canjeó en
  // Fidelización y aún no ha usado). `autoApplied: true` = lo aplicó el backend solo.
  coupon?: {
    id: string;
    code: string;
    discountType: CouponDiscountType;
    discountValue: number;
    discount: number; // dinero descontado por el cupón
    autoApplied: boolean;
  } | null;
  couponError?: string | null; // motivo si un cupón MANUAL enviado no aplica
  // Servicio gratis de fidelización disponible para este usuario — gana sobre
  // promoción y cupón (esos vienen `null` cuando este no es null). finalPrice = 0.
  freeService?: { applied: true; reason: string } | null;
}

// --- Contacto (landing pública → bandeja admin) ---

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- Fila virtual (walk-in queue) ---

/** Referencia al cliente cuando el backend la puebla en la lista del staff. */
export interface QueueClientRef {
  _id?: string;
  id?: string;
  name: string;
  avatar?: string;
}

/**
 * Entrada de la fila. `position` y `estimatedWaitMinutes` se calculan al vuelo en
 * el backend (no se persisten). `client` es `null` para invitados sin cuenta; en la
 * lista del staff puede venir poblado con nombre/avatar.
 */
export interface QueueEntry {
  id: string;
  client: string | QueueClientRef | null;
  guestName: string | null;
  guestPhone: string | null;
  barber: string | { _id?: string; name?: string; user?: BarberUserRef } | null; // null = cualquiera
  service: string | Service;
  status: QueueStatus;
  position: number; // 1 = siguiente
  estimatedWaitMinutes: number;
  createdAt: string;
}

// --- Galería (feed público: cortes del catálogo + trabajos de barberos) ---

export interface GalleryItem {
  type: GalleryItemType;
  imageUrl: string;
  title: string;
  category: HairstyleCategory | null; // null en barber_work
  faceTypes: FaceType[]; // [] en barber_work
  hairTypes: HairType[]; // [] en barber_work
  isTrending: boolean; // false en barber_work
  barberId: string | null; // id del barbero en barber_work
  barberName: string | null; // nombre del barbero en barber_work
}

// --- Config ---

export interface OpeningHour {
  dayOfWeek: DayOfWeek;
  open: string;
  close: string;
  isClosed?: boolean;
}

export interface BarbershopConfig {
  _id?: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  coordinates?: { lat: number; lng: number };
  googleMapsUrl?: string;
  wazeUrl?: string;
  logo?: string;
  coverImage?: string;
  openingHours?: OpeningHour[];
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    whatsapp?: string;
    youtube?: string;
    x?: string;
  };
  maxAppointmentsPerSlot?: number;
  slotDuration?: number;
  cancellationWindowHours?: number;
  isOpen?: boolean;
}

// --- Chat ---

export interface Message {
  _id: string;
  conversation: string;
  sender: string;
  content: string;
  type: MessageType;
  imageUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: Array<string | Pick<User, '_id' | 'name' | 'avatar' | 'role'>>;
  appointment?: string;
  lastMessage?: Message | string | null;
  lastMessageAt?: string;
  updatedAt: string;
  createdAt: string;
}

// --- Uploads ---

export interface UploadResult {
  url: string;
  publicId: string;
}

// --- Auditoría (admin) ---

export interface AuditLog {
  _id: string;
  action: AuditAction;
  outcome: AuditOutcome;
  actor: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  method: string;
  path: string;
  ip: string;
  targetId: string | null;
  statusCode: number;
  detail: string;
  createdAt: string;
}
