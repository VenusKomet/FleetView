import { FormArray, FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';

import { Vehicle, VisitItemRequest, WorkshopVisit, WorkshopVisitRequest } from '../../../core/api/models';
import { toIsoDate } from '../../../core/maintenance/appointment-due';

export type VisitItemGroup = FormGroup<{
  service_type_id: FormControl<number | null>;
  description: FormControl<string>;
  cost: FormControl<number | null>;
}>;

export function createVisitItem(fb: NonNullableFormBuilder, item?: Partial<VisitItemRequest>): VisitItemGroup {
  return fb.group({
    service_type_id: fb.control<number | null>(item?.service_type_id ?? null, Validators.required),
    description: fb.control(item?.description ?? '', Validators.maxLength(200)),
    cost: fb.control<number | null>(item?.cost ?? null, [Validators.required, Validators.min(0)]),
  });
}

/** Formular des Werkstatt-Panels. „Bis“ ist nur zum Abschließen Pflicht. */
export function createVisitForm(fb: NonNullableFormBuilder) {
  return fb.group({
    workshop_id: fb.control<number | null>(null, Validators.required),
    start_date: fb.control(toIsoDate(new Date()), Validators.required),
    end_date: fb.control(''),
    mileage: fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    notes: fb.control(''),
    items: fb.array<VisitItemGroup>([]),
    /** angehakte Termine („Mit diesem Besuch erledigt“) */
    appointment_ids: fb.control<number[]>([]),
  });
}

export type VisitFormGroup = ReturnType<typeof createVisitForm>;
export type VisitFormValue = ReturnType<VisitFormGroup['getRawValue']>;

/** Neuer Besuch: heute, km-Stand des Fahrzeugs, eine leere Position */
export function resetForNewVisit(form: VisitFormGroup, fb: NonNullableFormBuilder, vehicle: Vehicle): void {
  setItems(form.controls.items, fb, [{}]);
  form.reset({
    workshop_id: null,
    start_date: toIsoDate(new Date()),
    end_date: '',
    mileage: vehicle.mileage,
    notes: '',
    appointment_ids: [],
  });
}

/** Laufenden Besuch zum Weiterbearbeiten laden */
export function resetForVisit(form: VisitFormGroup, fb: NonNullableFormBuilder, visit: WorkshopVisit): void {
  const items = (visit.items ?? []).map((item) => ({
    service_type_id: item.service_type.id,
    description: item.description ?? '',
    cost: item.cost,
  }));
  setItems(form.controls.items, fb, items.length > 0 ? items : [{}]);
  form.reset({
    workshop_id: visit.workshop.id,
    start_date: visit.start_date,
    end_date: '',
    mileage: visit.mileage,
    notes: visit.notes ?? '',
    appointment_ids: [],
  });
}

function setItems(array: FormArray<VisitItemGroup>, fb: NonNullableFormBuilder, items: Partial<VisitItemRequest>[]): void {
  array.clear({ emitEvent: false });
  for (const item of items) array.push(createVisitItem(fb, item), { emitEvent: false });
}

export function toVisitRequest(value: VisitFormValue, vehicleId: number): WorkshopVisitRequest {
  return {
    vehicle_id: vehicleId,
    workshop_id: value.workshop_id!,
    start_date: value.start_date,
    mileage: value.mileage!,
    notes: value.notes.trim(),
    // halb ausgefüllte Positionen (ohne Leistungsart) werden beim Zwischenspeichern weggelassen
    items: value.items
      .filter((item) => item.service_type_id !== null)
      .map((item) => ({
        service_type_id: item.service_type_id!,
        description: item.description.trim(),
        cost: item.cost ?? 0,
      })),
  };
}
