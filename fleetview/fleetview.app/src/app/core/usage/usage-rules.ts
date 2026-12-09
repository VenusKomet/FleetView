import { Booking, WorkshopVisit } from '../api/models';
import { parseIsoDate, startOfDay, toIsoDate } from '../maintenance/appointment-due';

/** Ein Zeitraum [start, end) */
export interface Period {
  readonly start: Date;
  readonly end: Date;
}

/** Sichtbarer Monat im Belegungsplan, z. B. key „2026-12“ */
export interface MonthRange {
  readonly key: string;
  readonly from: Date;
  /** letzter Tag des Monats (00:00) */
  readonly to: Date;
}

/** Monat aus `?monat=2026-12`; ungültig oder leer = Monat von `today` */
export function monthRange(key: string | null | undefined, today: Date): MonthRange {
  const match = /^(\d{4})-(\d{2})$/.exec(key ?? '');
  const year = match ? Number(match[1]) : today.getFullYear();
  const month = match && Number(match[2]) >= 1 && Number(match[2]) <= 12 ? Number(match[2]) - 1 : today.getMonth();
  const from = new Date(year, month, 1);
  return { key: monthKey(from), from, to: new Date(year, month + 1, 0) };
}

export function monthKey(date: Date): string {
  return toIsoDate(date).slice(0, 7);
}

export function shiftMonth(range: MonthRange, delta: number): string {
  return monthKey(new Date(range.from.getFullYear(), range.from.getMonth() + delta, 1));
}

export function daysOf(range: MonthRange): Date[] {
  const days: Date[] = [];
  for (let d = range.from; d <= range.to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(d);
  return days;
}

/**
 * Tag der Tagesansicht: das Datum aus der URL, wenn es im sichtbaren Monat liegt,
 * sonst heute (falls im Monat) oder der Monatserste.
 */
export function planDay(iso: string | null | undefined, range: MonthRange, today: Date): Date {
  const inRange = (d: Date) => d >= range.from && d <= range.to;
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number);
    const day = new Date(y, m - 1, d);
    if (inRange(day)) return day;
  }
  return inRange(today) ? today : range.from;
}

export function overlaps(a: Period, b: Period): boolean {
  return a.start < b.end && b.start < a.end;
}

export function bookingPeriod(booking: Booking): Period {
  return { start: new Date(booking.start_at), end: new Date(booking.end_at) };
}

/** Werkstattaufenthalt ganztägig; ein offener Besuch zählt bis einschließlich heute (wie im Backend). */
export function visitPeriod(visit: WorkshopVisit, today: Date): Period {
  const lastDay = visit.end_date ? parseIsoDate(visit.end_date) : startOfDay(today);
  return {
    start: parseIsoDate(visit.start_date),
    end: new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate() + 1),
  };
}

/** Was einem gewünschten Zeitraum im Weg steht, und ab wann das Fahrzeug wieder frei ist */
export type Conflict =
  | { readonly kind: 'booking'; readonly blocker: Period; readonly nextFree: Period }
  | { readonly kind: 'workshop'; readonly blocker: Period; readonly nextFree: Period };

/**
 * Prüft einen Zeitraum gegen Buchungen und Werkstattaufenthalte desselben Fahrzeugs.
 * `nextFree` ist der früheste gleich lange Zeitraum ab dem gewünschten Start, der frei ist.
 */
export function findConflict(
  wanted: Period,
  bookings: readonly Period[],
  visits: readonly Period[],
): Conflict | null {
  const booking = bookings.find((p) => overlaps(p, wanted));
  const visit = visits.find((p) => overlaps(p, wanted));
  const blocker = booking ?? visit;
  if (!blocker) return null;
  return { kind: booking ? 'booking' : 'workshop', blocker, nextFree: nextFreePeriod(wanted, [...bookings, ...visits]) };
}

export function nextFreePeriod(wanted: Period, busy: readonly Period[]): Period {
  const duration = wanted.end.getTime() - wanted.start.getTime();
  const sorted = [...busy].sort((a, b) => a.start.getTime() - b.start.getTime());
  let start = wanted.start;
  for (const period of sorted) {
    const candidate = { start, end: new Date(start.getTime() + duration) };
    if (overlaps(period, candidate)) start = period.end > start ? period.end : start;
  }
  return { start, end: new Date(start.getTime() + duration) };
}

/** Lokales Datum + Uhrzeit (aus Formularfeldern) als Date */
export function combine(date: string, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const day = parseIsoDate(date);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
}

export function toTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Abholen geht ab dem Starttag, solange die Buchung nicht vorbei ist (wie im Backend). */
export function canPickUp(booking: Booking, now: Date): boolean {
  return (
    booking.status === 'reserved' &&
    startOfDay(new Date(booking.start_at)) <= startOfDay(now) &&
    new Date(booking.end_at) > now
  );
}
