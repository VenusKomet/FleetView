import { AbstractControl, NonNullableFormBuilder, ValidationErrors, Validators } from '@angular/forms';

import { Booking, BookingRequest } from '../../../core/api/models';
import { toIsoDate } from '../../../core/maintenance/appointment-due';
import { Period, combine, toTime } from '../../../core/usage/usage-rules';

/** Standardzeit eines neuen Buchungstags */
const DAY_START = '08:00';
const DAY_END = '17:00';

export function createBookingForm(fb: NonNullableFormBuilder) {
  return fb.group(
    {
      vehicle_id: fb.control<number | null>(null, Validators.required),
      driver_id: fb.control<number | null>(null),
      start_date: fb.control('', Validators.required),
      start_time: fb.control(DAY_START, Validators.required),
      end_date: fb.control('', Validators.required),
      end_time: fb.control(DAY_END, Validators.required),
      purpose: fb.control('', [Validators.required, Validators.maxLength(200)]),
    },
    { validators: endAfterStart },
  );
}

export type BookingForm = ReturnType<typeof createBookingForm>;
export type BookingFormValue = ReturnType<BookingForm['getRawValue']>;

/** Gruppen-Validator: Ende nach Start (Fehler `endBeforeStart` an der Gruppe) */
function endAfterStart(group: AbstractControl): ValidationErrors | null {
  const period = periodOf(group.value as Partial<BookingFormValue>);
  return period && period.end <= period.start ? { endBeforeStart: true } : null;
}

/** Zeitraum aus dem Formular, solange alle vier Felder gefüllt sind */
export function periodOf(value: Partial<BookingFormValue>): Period | null {
  const { start_date, start_time, end_date, end_time } = value;
  if (!start_date || !start_time || !end_date || !end_time) return null;
  return { start: combine(start_date, start_time), end: combine(end_date, end_time) };
}

export function periodToFormValue(period: Period): Pick<BookingFormValue, 'start_date' | 'start_time' | 'end_date' | 'end_time'> {
  return {
    start_date: toIsoDate(period.start),
    start_time: toTime(period.start),
    end_date: toIsoDate(period.end),
    end_time: toTime(period.end),
  };
}

/**
 * Vorschlag für eine neue Buchung am Tag `day`: 08:00–17:00. Ist es heute schon später,
 * beginnt sie zur nächsten vollen Stunde und dauert mindestens zwei Stunden.
 */
export function suggestPeriod(day: Date, now: Date): Period {
  let start = combine(toIsoDate(day), DAY_START);
  let end = combine(toIsoDate(day), DAY_END);
  if (start < now) {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1);
    const minEnd = new Date(start.getTime() + 2 * 3_600_000);
    if (end < minEnd) end = minEnd;
  }
  return { start, end };
}

export function toBookingFormValue(booking: Booking): BookingFormValue {
  return {
    vehicle_id: booking.vehicle.id,
    driver_id: booking.driver?.id ?? null,
    ...periodToFormValue({ start: new Date(booking.start_at), end: new Date(booking.end_at) }),
    purpose: booking.purpose,
  };
}

/** Fahrer schickt nur die Fuhrparkleitung mit; bei Mitarbeitern setzt das Backend ihn selbst. */
export function toBookingRequest(value: BookingFormValue, withDriver: boolean): BookingRequest {
  const period = periodOf(value)!;
  return {
    vehicle_id: value.vehicle_id!,
    ...(withDriver && value.driver_id !== null ? { driver_id: value.driver_id } : {}),
    start_at: period.start.toISOString(),
    end_at: period.end.toISOString(),
    purpose: value.purpose.trim(),
  };
}
