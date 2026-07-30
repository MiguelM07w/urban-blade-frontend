// Central query-key factory. Keeps invalidation consistent across the app.

export const qk = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  users: {
    detail: (id: string) => ['users', id] as const,
    history: (id: string) => ['users', id, 'history'] as const,
    favorites: (id: string) => ['users', id, 'favorites'] as const,
    admins: ['users', 'admins'] as const,
  },
  services: {
    all: ['services'] as const,
    featured: ['services', 'featured'] as const,
    detail: (id: string) => ['services', id] as const,
  },
  barbers: {
    all: ['barbers'] as const,
    me: ['barbers', 'me'] as const,
    ofTheDay: ['barbers', 'barber-of-the-day'] as const,
    detail: (id: string) => ['barbers', id] as const,
    portfolio: (id: string) => ['barbers', id, 'portfolio'] as const,
    schedule: (id: string) => ['barbers', id, 'schedule'] as const,
    stats: (id: string) => ['barbers', id, 'stats'] as const,
    appointments: (id: string, period?: string) =>
      ['barbers', id, 'appointments', period ?? 'day'] as const,
    dayAvailability: (id: string, date: string) => ['barbers', id, 'day-availability', date] as const,
  },
  appointments: {
    all: ['appointments'] as const,
    mine: ['appointments', 'mine'] as const,
    slots: (barber: string, date: string, service?: string) =>
      ['appointments', 'available-slots', barber, date, service ?? ''] as const,
    // La cotización es POR-CLIENTE (uso único por usuario, "primera cita", etc.),
    // por eso el userId forma parte de la clave.
    quote: (service: string, user: string, coupon?: string) =>
      ['appointments', 'quote', user, service, coupon ?? ''] as const,
    waitTime: ['appointments', 'wait-time'] as const,
  },
  tickets: {
    byClient: (clientId: string) => ['tickets', 'client', clientId] as const,
    receipt: (id: string) => ['tickets', id, 'receipt'] as const,
    pending: ['tickets', 'pending'] as const,
  },
  trustScore: {
    detail: (userId: string) => ['trust-score', userId] as const,
    history: (userId: string) => ['trust-score', userId, 'history'] as const,
  },
  loyalty: {
    detail: (userId: string) => ['loyalty', userId] as const,
    history: (userId: string) => ['loyalty', userId, 'history'] as const,
    coupons: ['loyalty', 'coupons'] as const,
  },
  notifications: {
    byUser: (userId: string) => ['notifications', userId] as const,
  },
  waitingList: {
    byClient: (clientId: string) => ['waiting-list', 'client', clientId] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    byBarber: (barberId: string) => ['reviews', 'barber', barberId] as const,
  },
  products: {
    all: ['products'] as const,
    detail: (id: string) => ['products', id] as const,
  },
  promotions: {
    all: ['promotions'] as const,
    detail: (id: string) => ['promotions', id] as const,
  },
  ai: {
    hairstyles: ['ai', 'hairstyles'] as const,
    recommendations: (userId: string) => ['ai', 'recommendations', userId] as const,
  },
  payments: {
    all: ['payments'] as const,
    byClient: (clientId: string) => ['payments', 'client', clientId] as const,
    detail: (id: string) => ['payments', id] as const,
  },
  contact: {
    all: ['contact'] as const,
  },
  config: {
    root: ['config'] as const,
    map: ['config', 'map'] as const,
    waitTime: ['config', 'wait-time'] as const,
  },
  chat: {
    conversations: (userId: string) => ['chat', 'conversations', userId] as const,
    messages: (conversationId: string) => ['chat', 'messages', conversationId] as const,
  },
  queue: {
    all: ['queue'] as const,
    mine: ['queue', 'me'] as const,
  },
  gallery: {
    list: (query: Record<string, unknown>) => ['gallery', query] as const,
  },
  orders: {
    all: ['orders'] as const,
    mine: ['orders', 'me'] as const,
    detail: (id: string) => ['orders', id] as const,
  },
  admin: {
    users: (page: number, limit: number) => ['admin', 'users', page, limit] as const,
    appointments: (page: number, limit: number) =>
      ['admin', 'appointments', page, limit] as const,
    auditLogs: (query: Record<string, unknown>) => ['admin', 'audit-logs', query] as const,
  },
} as const;
