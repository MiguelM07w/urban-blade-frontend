import { parseApiDate } from '@/lib/format';
import type { Appointment, AppointmentStatus, Barber, Service, User } from '@/types';

export type Period = 'day' | 'week' | 'month';

// Orden fijo de estados (para apilado y leyenda consistentes).
export const STATUS_ORDER: AppointmentStatus[] = [
  'pendiente',
  'confirmada',
  'completada',
  'cancelada',
  'no_asistio',
];

const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MON = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

interface Bucket {
  label: string;
  start: Date;
  end: Date;
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Genera las cubetas recientes (7 días · 6 semanas · 6 meses). */
export function buildBuckets(period: Period): Bucket[] {
  const now = new Date();
  const buckets: Bucket[] = [];

  if (period === 'day') {
    const today = startOfDay(now);
    for (let i = 6; i >= 0; i--) {
      const start = new Date(today);
      start.setDate(today.getDate() - i);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);
      buckets.push({ label: `${DOW[start.getDay()]} ${start.getDate()}`, start, end });
    }
  } else if (period === 'week') {
    const monday = startOfDay(now);
    const dow = (monday.getDay() + 6) % 7; // 0 = lunes
    monday.setDate(monday.getDate() - dow);
    for (let i = 5; i >= 0; i--) {
      const start = new Date(monday);
      start.setDate(monday.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 7);
      buckets.push({ label: `${start.getDate()} ${MON[start.getMonth()]}`, start, end });
    }
  } else {
    const base = startOfDay(now);
    for (let i = 5; i >= 0; i--) {
      const start = new Date(base.getFullYear(), base.getMonth() - i, 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      buckets.push({ label: MON[start.getMonth()], start, end });
    }
  }
  return buckets;
}

function inBucket(dateStr: string | undefined, b: Bucket): boolean {
  if (!dateStr) return false;
  // parseApiDate: una fecha "YYYY-MM-DD" se lee en hora LOCAL, no UTC — con
  // new Date() directo, en zonas UTC-negativas "hoy" quedaba antes de la
  // medianoche local y las citas de hoy no entraban en ningún cubo.
  const d = parseApiDate(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  return d >= b.start && d < b.end;
}

export interface ApptBucket {
  label: string;
  total: number;
  byStatus: Record<AppointmentStatus, number>;
}

function emptyStatusCounts(): Record<AppointmentStatus, number> {
  return { pendiente: 0, confirmada: 0, completada: 0, cancelada: 0, no_asistio: 0 };
}

/** Citas por cubeta de tiempo, desglosadas por estado. */
export function appointmentsByBucket(appts: Appointment[], period: Period): ApptBucket[] {
  const buckets = buildBuckets(period);
  return buckets.map((b) => {
    const byStatus = emptyStatusCounts();
    let total = 0;
    for (const a of appts) {
      if (inBucket(a.date, b)) {
        byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
        total += 1;
      }
    }
    return { label: b.label, total, byStatus };
  });
}

/** Total de citas por estado (distribución global de la muestra). */
export function countByStatus(appts: Appointment[]): Record<AppointmentStatus, number> {
  const counts = emptyStatusCounts();
  for (const a of appts) counts[a.status] = (counts[a.status] ?? 0) + 1;
  return counts;
}

/** Usuarios nuevos por cubeta (según createdAt). */
export function usersByBucket(users: User[], period: Period): Array<{ label: string; count: number }> {
  const buckets = buildBuckets(period);
  return buckets.map((b) => ({
    label: b.label,
    count: users.reduce((n, u) => (inBucket(u.createdAt, b) ? n + 1 : n), 0),
  }));
}

// ─────────────────────── Servicios e ingresos ───────────────────────
// Se resuelven uniendo la cita con la lista de servicios/barberos por id
// (funciona aunque la cita no venga poblada). El precio sale del servicio.

const svcId = (a: Appointment): string =>
  typeof a.service === 'object' && a.service ? a.service._id : (a.service as string);
const barbId = (a: Appointment): string =>
  typeof a.barber === 'object' && a.barber ? a.barber._id : (a.barber as string);

export function priceIndex(services: Service[]): Record<string, number> {
  const idx: Record<string, number> = {};
  for (const s of services) idx[s._id] = s.price;
  return idx;
}

function apptPrice(a: Appointment, prices: Record<string, number>): number {
  // 1) Servicio poblado con precio (mismo origen que se ve al reservar).
  if (typeof a.service === 'object' && a.service && typeof a.service.price === 'number') {
    return a.service.price;
  }
  // 2) Precio por id contra la lista de servicios.
  const byIndex = prices[svcId(a)];
  if (typeof byIndex === 'number' && byIndex > 0) return byIndex;
  // 3) Fallbacks: algunos backends adjuntan el monto en la propia cita.
  const anyA = a as unknown as { price?: number; total?: number; amount?: number };
  return anyA.price ?? anyA.total ?? anyA.amount ?? byIndex ?? 0;
}

/** Servicios más pedidos (conteo de citas por servicio), top N. */
export function topRequestedServices(
  appts: Appointment[],
  services: Service[],
  topN = 6,
): Array<{ label: string; value: number }> {
  const names = Object.fromEntries(services.map((s) => [s._id, s.name]));
  const acc: Record<string, { name: string; count: number }> = {};
  for (const a of appts) {
    const id = svcId(a);
    const name =
      (typeof a.service === 'object' && a.service ? a.service.name : names[id]) ?? 'Servicio';
    if (!acc[id]) acc[id] = { name, count: 0 };
    acc[id].count += 1;
  }
  return Object.values(acc)
    .sort((x, y) => y.count - x.count)
    .slice(0, topN)
    .map((s) => ({ label: s.name, value: s.count }));
}

/** Ingresos recaudados por barbero (citas COMPLETADAS × precio del servicio), top N. */
export function revenueByBarber(
  appts: Appointment[],
  services: Service[],
  barbers: Barber[],
  topN = 6,
): Array<{ label: string; value: number }> {
  const prices = priceIndex(services);
  const barberNames = Object.fromEntries(barbers.map((b) => [b._id, b.user?.name ?? 'Barbero']));
  const acc: Record<string, { name: string; amount: number }> = {};
  for (const a of appts) {
    if (a.status !== 'completada') continue;
    const id = barbId(a);
    const name =
      (typeof a.barber === 'object' && a.barber ? a.barber.user?.name : barberNames[id]) ?? 'Barbero';
    if (!acc[id]) acc[id] = { name, amount: 0 };
    acc[id].amount += apptPrice(a, prices);
  }
  return Object.values(acc)
    .sort((x, y) => y.amount - x.amount)
    .slice(0, topN)
    .map((b) => ({ label: b.name, value: b.amount }));
}

/** Ingresos por cubeta de tiempo (citas completadas). Para el barbero. */
export function earningsByBucket(
  appts: Appointment[],
  services: Service[],
  period: Period,
): Array<{ label: string; amount: number }> {
  const prices = priceIndex(services);
  const buckets = buildBuckets(period);
  return buckets.map((b) => {
    let amount = 0;
    for (const a of appts) {
      if (a.status === 'completada' && inBucket(a.date, b)) amount += apptPrice(a, prices);
    }
    return { label: b.label, amount };
  });
}

/** Totales de ingresos hoy / esta semana / este mes (citas completadas). */
export function earningsTotals(
  appts: Appointment[],
  services: Service[],
): { day: number; week: number; month: number } {
  const prices = priceIndex(services);
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const weekStart = startOfDay(now);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let day = 0;
  let week = 0;
  let month = 0;
  for (const a of appts) {
    if (a.status !== 'completada') continue;
    const d = parseApiDate(a.date);
    if (Number.isNaN(d.getTime())) continue;
    const p = apptPrice(a, prices);
    if (d >= today && d < tomorrow) day += p;
    if (d >= weekStart) week += p;
    if (d >= monthStart) month += p;
  }
  return { day, week, month };
}
