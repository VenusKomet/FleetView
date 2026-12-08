import { Appointment } from '../api/models';

/** Ab hier gilt ein Termin nach km als „bald fällig“ (Gruppe „nächste 30 Tage“). */
export const SOON_KM = 2_000;
/** Zeitraum der Gruppe „nächste 30 Tage“ */
export const SOON_DAYS = 30;

export type DueGroup = 'overdue' | 'soon' | 'later';

/** Termin mit berechneter Fälligkeit, so wie ihn die Wartungsseite anzeigt. */
export interface AppointmentDue {
  readonly appointment: Appointment;
  readonly group: DueGroup;
  /** Was entscheidet: Datum oder km-Stand (bei beiden: was zuerst eintritt) */
  readonly by: 'date' | 'km';
  /** Tage bis zum Datum, negativ = überfällig; null ohne Datum */
  readonly daysLeft: number | null;
  /** km bis zum Termin, negativ = überfällig; null ohne km-Stand */
  readonly kmLeft: number | null;
}

const GROUP_RANK: Record<DueGroup, number> = { overdue: 0, soon: 1, later: 2 };

function groupByDays(days: number): DueGroup {
  return days < 0 ? 'overdue' : days <= SOON_DAYS ? 'soon' : 'later';
}

function groupByKm(km: number): DueGroup {
  return km <= 0 ? 'overdue' : km < SOON_KM ? 'soon' : 'later';
}

/** ISO-Datum (YYYY-MM-DD) als lokaler Tag, ohne Zeitzonen-Verschiebung */
export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Lokales Datum als YYYY-MM-DD */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000);
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  // Monatsende beachten (31.01. + 1 Monat = 28./29.02.)
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), lastDay));
  return result;
}

/** Fälligkeit eines Termins am Tag `today`. */
export function dueOf(appointment: Appointment, today: Date): AppointmentDue {
  const daysLeft = appointment.due_date ? daysBetween(today, parseIsoDate(appointment.due_date)) : null;
  const kmLeft = appointment.due_mileage != null ? appointment.due_mileage - appointment.vehicle.mileage : null;

  const byDate = daysLeft !== null ? groupByDays(daysLeft) : null;
  const byKm = kmLeft !== null ? groupByKm(kmLeft) : null;
  // Was dringender ist, entscheidet; bei Gleichstand das Datum
  const by = byKm !== null && (byDate === null || GROUP_RANK[byKm] < GROUP_RANK[byDate]) ? 'km' : 'date';
  const group = (by === 'km' ? byKm : byDate) ?? 'later';

  return { appointment, group, by, daysLeft, kmLeft };
}

/** Reihenfolge innerhalb einer Gruppe: erst nach km fällige, dann nach Datum aufsteigend */
export function compareDue(a: AppointmentDue, b: AppointmentDue): number {
  if (a.by !== b.by) return a.by === 'km' ? -1 : 1;
  return a.by === 'km' ? (a.kmLeft ?? 0) - (b.kmLeft ?? 0) : (a.daysLeft ?? 0) - (b.daysLeft ?? 0);
}

/** Der dringendste von mehreren Terminen */
export function mostUrgent(a: AppointmentDue, b: AppointmentDue): AppointmentDue {
  if (a.group !== b.group) return GROUP_RANK[a.group] < GROUP_RANK[b.group] ? a : b;
  return compareDue(a, b) <= 0 ? a : b;
}
