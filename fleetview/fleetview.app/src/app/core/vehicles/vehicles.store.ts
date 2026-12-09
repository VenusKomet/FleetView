import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { Observable, firstValueFrom, map } from 'rxjs';

import { NamedRef, Vehicle, VehicleRequest } from '../api/models';
import { VehiclesService } from '../api/services';
import { ApiError, toApiError } from '../http/api-error';
import { normalizeCode } from '../../shared/forms/validators';
import { VehicleFilter, applyVehicleFilter, countByStatus, filterWithoutStatus } from './vehicle-filter';

export type VehicleSaveResult = { ok: true; vehicle: Vehicle } | { ok: false; error: ApiError };

interface VehiclesState {
  vehicles: Vehicle[];
  loaded: boolean;
  loading: boolean;
  errorKey: string | null;
  selectedId: number | null;
  /** Fahrzeug im Detail nicht gefunden (404) */
  selectedNotFound: boolean;
  saving: boolean;
}

const initialState: VehiclesState = {
  vehicles: [],
  loaded: false,
  loading: false,
  errorKey: null,
  selectedId: null,
  selectedNotFound: false,
  saving: false,
};

/** Ersetzt ein Fahrzeug in der Liste oder hängt es an. */
function upsert(vehicles: Vehicle[], vehicle: Vehicle): Vehicle[] {
  return vehicles.some((v) => v.id === vehicle.id)
    ? vehicles.map((v) => (v.id === vehicle.id ? vehicle : v))
    : [...vehicles, vehicle];
}

/**
 * Fahrzeuge. Liegt in `core`, weil neben dem Feature Fahrzeuge auch Wartung (Auswahl im Termin)
 * und später Übersicht und Nutzung die Fahrzeuge brauchen.
 */
export const VehiclesStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({ _api: inject(VehiclesService) })),
  withComputed(({ vehicles, selectedId }) => ({
    /** Liste sortiert nach Kennzeichen (wie im Entwurf) */
    sorted: computed(() => [...vehicles()].sort((a, b) => a.license_plate.localeCompare(b.license_plate, 'de'))),
    selected: computed(() => vehicles().find((v) => v.id === selectedId()) ?? null),
    countByStatus: computed(() => countByStatus(vehicles())),
    /** Fahrzeugtypen, die im Bestand vorkommen (für den Typ-Filter) */
    typesInUse: computed<NamedRef[]>(() => {
      const types = new Map(vehicles().map((v) => [v.vehicle_type.id, v.vehicle_type]));
      return [...types.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
    }),
  })),
  withMethods((store) => ({
    /** Gefilterte Liste (sortiert) und Zähler für die Status-Chips */
    filtered(filter: VehicleFilter, dueVehicleIds: ReadonlySet<number>) {
      const sorted = store.sorted();
      return {
        vehicles: applyVehicleFilter(sorted, filter, dueVehicleIds),
        statusCounts: countByStatus(filterWithoutStatus(sorted, { ...filter, status: null }, dueVehicleIds)),
        matchingAll: filterWithoutStatus(sorted, { ...filter, status: null }, dueVehicleIds).length,
      };
    },

    async load(force = false): Promise<void> {
      if (store.loading() || (store.loaded() && !force)) return;
      patchState(store, { loading: true, errorKey: null });
      try {
        const vehicles = await firstValueFrom(store._api.vehiclesList());
        patchState(store, { vehicles, loaded: true, loading: false });
      } catch (error) {
        patchState(store, { loading: false, errorKey: toApiError(error).messageKey });
      }
    },

    /** Fahrzeug für Detail/Formular auswählen; lädt es nach, falls es noch nicht in der Liste ist. */
    async select(id: number): Promise<void> {
      patchState(store, { selectedId: id, selectedNotFound: false, errorKey: null });
      if (store.vehicles().some((v) => v.id === id)) return;
      try {
        const vehicle = await firstValueFrom(store._api.vehiclesRetrieve({ id }));
        patchState(store, (s) => ({ vehicles: upsert(s.vehicles, vehicle) }));
      } catch (error) {
        const apiError = toApiError(error);
        patchState(store, apiError.status === 404 ? { selectedNotFound: true } : { errorKey: apiError.messageKey });
      }
    },

    /** Anlegen (id = null) oder ändern. */
    async save(id: number | null, body: VehicleRequest): Promise<VehicleSaveResult> {
      patchState(store, { saving: true });
      try {
        const vehicle = await firstValueFrom(
          id === null ? store._api.vehiclesCreate({ body }) : store._api.vehiclesUpdate({ id, body }),
        );
        patchState(store, (s) => ({ vehicles: upsert(s.vehicles, vehicle), saving: false }));
        return { ok: true, vehicle };
      } catch (error) {
        patchState(store, { saving: false });
        return { ok: false, error: toApiError(error) };
      }
    },

    /** Für den Async-Validator: Ist das Kennzeichen schon an einem anderen Fahrzeug vergeben? */
    isLicensePlateTaken(licensePlate: string, exceptId: number | null): Observable<boolean> {
      return store._api
        .vehiclesList({ license_plate: normalizeCode(licensePlate) })
        .pipe(map((found) => found.some((v) => v.id !== exceptId)));
    },
  })),
);
