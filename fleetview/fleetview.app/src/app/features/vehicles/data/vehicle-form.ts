import { NonNullableFormBuilder, Validators } from '@angular/forms';

import { Vehicle, VehicleRequest } from '../../../core/api/models';
import { licensePlateValidator, normalizeCode, vinValidator } from '../../../shared/forms/validators';

const MIN_YEAR = 1980;

/** Typisiertes Formular für Anlegen und Bearbeiten. `manufacturer_id` gibt es nur im Formular (für die Modellauswahl). */
export function createVehicleForm(fb: NonNullableFormBuilder) {
  return fb.group({
    license_plate: fb.control('', [Validators.required, licensePlateValidator]),
    vin: fb.control('', [Validators.required, vinValidator]),
    manufacturer_id: fb.control<number | null>(null, Validators.required),
    model_id: fb.control<number | null>(null, Validators.required),
    vehicle_type_id: fb.control<number | null>(null, Validators.required),
    pool_id: fb.control<number | null>(null),
    year_of_manufacture: fb.control<number | null>(null, [
      Validators.required,
      Validators.min(MIN_YEAR),
      Validators.max(new Date().getFullYear() + 1),
    ]),
    mileage: fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    decommissioned_at: fb.control(''),
    blocked_reason: fb.control(''),
  });
}

export type VehicleFormGroup = ReturnType<typeof createVehicleForm>;
export type VehicleFormValue = ReturnType<VehicleFormGroup['getRawValue']>;

/** Formularwerte → Anfrage an die API */
export function toVehicleRequest(value: VehicleFormValue): VehicleRequest {
  return {
    license_plate: normalizeCode(value.license_plate),
    vin: normalizeCode(value.vin),
    model_id: value.model_id!,
    vehicle_type_id: value.vehicle_type_id!,
    ...(value.pool_id !== null ? { pool_id: value.pool_id } : {}),
    year_of_manufacture: value.year_of_manufacture!,
    mileage: value.mileage!,
    decommissioned_at: value.decommissioned_at || null,
    blocked_reason: value.blocked_reason.trim() || null,
  };
}

/** Fahrzeug aus der API → Formularwerte (Bearbeiten) */
export function toVehicleFormValue(vehicle: Vehicle): VehicleFormValue {
  return {
    license_plate: vehicle.license_plate,
    vin: vehicle.vin,
    manufacturer_id: vehicle.manufacturer.id,
    model_id: vehicle.model.id,
    vehicle_type_id: vehicle.vehicle_type.id,
    pool_id: vehicle.pool.id,
    year_of_manufacture: vehicle.year_of_manufacture,
    mileage: vehicle.mileage,
    decommissioned_at: vehicle.decommissioned_at ?? '',
    blocked_reason: vehicle.blocked_reason ?? '',
  };
}
