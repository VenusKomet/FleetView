import { AbstractControl, NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

import { Appointment, AppointmentRequest, AppointmentStatus, ServiceType } from '../../../core/api/models';
import { addMonths, toIsoDate } from '../../../core/maintenance/appointment-due';

/** Ein Termin braucht ein Datum, einen km-Stand oder beides. */
const dueDateOrMileage: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const { due_date, due_mileage } = group.value as { due_date: string; due_mileage: number | null };
  return due_date || due_mileage !== null ? null : { dueDateOrMileage: true };
};

export function createAppointmentForm(fb: NonNullableFormBuilder) {
  return fb.group(
    {
      vehicle_id: fb.control<number | null>(null, Validators.required),
      service_type_id: fb.control<number | null>(null, Validators.required),
      due_date: fb.control(''),
      due_mileage: fb.control<number | null>(null, Validators.min(0)),
      status: fb.control<AppointmentStatus>('open'),
    },
    { validators: dueDateOrMileage },
  );
}

export type AppointmentFormGroup = ReturnType<typeof createAppointmentForm>;
export type AppointmentFormValue = ReturnType<AppointmentFormGroup['getRawValue']>;

export function toAppointmentRequest(value: AppointmentFormValue): AppointmentRequest {
  return {
    vehicle_id: value.vehicle_id!,
    service_type_id: value.service_type_id!,
    due_date: value.due_date || null,
    due_mileage: value.due_mileage,
    status: value.status,
  };
}

export function toAppointmentFormValue(appointment: Appointment): AppointmentFormValue {
  return {
    vehicle_id: appointment.vehicle.id,
    service_type_id: appointment.service_type.id,
    due_date: appointment.due_date ?? '',
    due_mileage: appointment.due_mileage ?? null,
    status: appointment.status ?? 'open',
  };
}

/**
 * Vorschlag aus dem Intervall der Leistungsart: heute + Monatsintervall bzw.
 * aktueller km-Stand + km-Intervall. Ohne Intervall bleibt das Feld leer.
 */
export function suggestDue(
  serviceType: ServiceType,
  vehicleMileage: number | null,
  today: Date,
): Pick<AppointmentFormValue, 'due_date' | 'due_mileage'> {
  return {
    due_date: serviceType.interval_months != null ? toIsoDate(addMonths(today, serviceType.interval_months)) : '',
    due_mileage:
      serviceType.interval_km != null && vehicleMileage !== null ? vehicleMileage + serviceType.interval_km : null,
  };
}
