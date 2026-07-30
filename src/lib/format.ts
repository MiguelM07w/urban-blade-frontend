// Small formatting helpers. Appointments use `date` (a day) + `startTime`/`endTime` "HH:mm".

const MONTHS_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const DAYS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Convierte una fecha de la API a Date. Una fecha "YYYY-MM-DD" (sin hora) la
 * interpretamos en hora LOCAL, no en UTC: `new Date("2026-07-16")` sería medianoche
 * UTC y en zonas detrás de UTC "retrocede" al día 15. Las ISO con hora pasan tal cual.
 */
export function parseApiDate(input: string): Date {
  const m = DATE_ONLY.exec(input);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(input);
}

/**
 * Fecha para enviar a endpoints que reciben solo el día (p. ej. available-slots):
 * la anclamos a mediodía UTC para que el servidor no la interprete como el día
 * anterior al parsear una fecha sin hora en otra zona horaria.
 */
export function toApiDateTime(input: string): string {
  return DATE_ONLY.test(input) ? `${input}T12:00:00.000Z` : input;
}

/** "2026-07-15" | ISO -> "miércoles, 15 de julio de 2026" */
export function formatLongDate(input: string): string {
  const d = parseApiDate(input);
  if (Number.isNaN(d.getTime())) return input;
  return `${DAYS_ES[d.getDay()]}, ${d.getDate()} de ${MONTHS_ES[d.getMonth()]} de ${d.getFullYear()}`;
}

/** "2026-07-15" | ISO -> "15 jul 2026" */
export function formatShortDate(input: string): string {
  const d = parseApiDate(input);
  if (Number.isNaN(d.getTime())) return input;
  return `${d.getDate()} ${MONTHS_ES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

/** ISO date -> "YYYY-MM-DD" (what the API expects for `date`). */
export function toApiDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** "HH:mm" -> minutos desde medianoche. */
export function minutesOfDay(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** ¿La fecha "YYYY-MM-DD" es hoy, en hora local del dispositivo? */
export function isToday(date: string): boolean {
  return date === toApiDate(new Date());
}

/** Minutos transcurridos hoy (hora local) — para saber qué horas ya pasaron. */
export function nowMinutesLocal(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Relative-ish label for chat/notifications timestamps. */
export function formatRelativeTime(input: string): string {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  const diffMs = Date.now() - d.getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} d`;
  return formatShortDate(input);
}
