import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { firstValueFrom, forkJoin } from 'rxjs';

import {
  Department,
  Manufacturer,
  ManufacturerModel,
  ServiceType,
  ServiceTypeRequest,
  VehiclePool,
  VehiclePoolRequest,
  VehicleType,
  Workshop,
  WorkshopRequest,
} from '../api/models';
import {
  DepartmentsService,
  ManufacturersService,
  ServiceTypesService,
  VehicleModelsService,
  VehiclePoolsService,
  VehicleTypesService,
  WorkshopsService,
} from '../api/services';
import { ApiError, toApiError } from '../http/api-error';

/** Ergebnis einer Schreibaktion: ok oder der Fehler fürs Formular. */
export type SaveResult = { ok: true } | { ok: false; error: ApiError };

interface MasterDataState {
  manufacturers: Manufacturer[];
  vehicleTypes: VehicleType[];
  pools: VehiclePool[];
  /** Abteilungen (Pool-Freigaben, Mitarbeiter) */
  departments: Department[];
  /** Leistungsarten mit Intervallen (Wartung) */
  serviceTypes: ServiceType[];
  workshops: Workshop[];
  loaded: boolean;
  loading: boolean;
  errorKey: string | null;
}

const initialState: MasterDataState = {
  manufacturers: [],
  vehicleTypes: [],
  pools: [],
  departments: [],
  serviceTypes: [],
  workshops: [],
  loaded: false,
  loading: false,
  errorKey: null,
};

/**
 * Stammdaten für Auswahllisten (Fahrzeugformular) und die Einstellungen.
 * Liegt in `core`, weil zwei Features ihn brauchen und Features nicht voneinander importieren.
 */
export const MasterDataStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    _manufacturersApi: inject(ManufacturersService),
    _modelsApi: inject(VehicleModelsService),
    _typesApi: inject(VehicleTypesService),
    _poolsApi: inject(VehiclePoolsService),
    _serviceTypesApi: inject(ServiceTypesService),
    _workshopsApi: inject(WorkshopsService),
    _departmentsApi: inject(DepartmentsService),
  })),
  withComputed(({ manufacturers, pools }) => ({
    /** Modelle je Hersteller-ID, für das abhängige Auswahlfeld */
    modelsByManufacturer: computed(() => {
      const map = new Map<number, ManufacturerModel[]>();
      for (const manufacturer of manufacturers()) map.set(manufacturer.id, manufacturer.models);
      return map;
    }),
    /** Hersteller-ID zu jeder Modell-ID (zum Vorbelegen beim Bearbeiten) */
    manufacturerIdByModel: computed(() => {
      const map = new Map<number, number>();
      for (const manufacturer of manufacturers()) for (const model of manufacturer.models) map.set(model.id, manufacturer.id);
      return map;
    }),
    /** Pool-Auswahl erst zeigen, wenn es mehr als einen Pool gibt */
    hasMultiplePools: computed(() => pools().length > 1),
  })),
  withMethods((store) => {
    const reload = async (): Promise<void> => {
      patchState(store, { loading: true, errorKey: null });
      try {
        const { manufacturers, vehicleTypes, pools, departments, serviceTypes, workshops } = await firstValueFrom(
          forkJoin({
            manufacturers: store._manufacturersApi.manufacturersList(),
            vehicleTypes: store._typesApi.vehicleTypesList(),
            pools: store._poolsApi.vehiclePoolsList(),
            departments: store._departmentsApi.departmentsList(),
            serviceTypes: store._serviceTypesApi.serviceTypesList(),
            workshops: store._workshopsApi.workshopsList(),
          }),
        );
        patchState(store, {
          manufacturers, vehicleTypes, pools, departments, serviceTypes, workshops, loaded: true, loading: false,
        });
      } catch (error) {
        patchState(store, { loading: false, errorKey: toApiError(error).messageKey });
      }
    };

    /** Führt eine Schreibaktion aus und lädt danach neu (Fahrzeuganzahlen, Sortierung). */
    const write = async (action: () => Promise<unknown>): Promise<SaveResult> => {
      try {
        await action();
        await reload();
        return { ok: true };
      } catch (error) {
        return { ok: false, error: toApiError(error) };
      }
    };

    return {
      reload,
      /** Lädt nur beim ersten Aufruf; danach sind die Daten schon da. */
      async ensureLoaded(): Promise<void> {
        if (!store.loaded() && !store.loading()) await reload();
      },
      modelsOf(manufacturerId: number | null): ManufacturerModel[] {
        return manufacturerId === null ? [] : (store.modelsByManufacturer().get(manufacturerId) ?? []);
      },
      addManufacturer(name: string): Promise<SaveResult> {
        return write(() => firstValueFrom(store._manufacturersApi.manufacturersCreate({ body: { name } })));
      },
      addModel(manufacturerId: number, name: string): Promise<SaveResult> {
        return write(() =>
          firstValueFrom(store._modelsApi.vehicleModelsCreate({ body: { manufacturer: manufacturerId, name } })),
        );
      },
      addVehicleType(name: string): Promise<SaveResult> {
        return write(() => firstValueFrom(store._typesApi.vehicleTypesCreate({ body: { name } })));
      },
      addWorkshop(body: WorkshopRequest): Promise<SaveResult> {
        return write(() => firstValueFrom(store._workshopsApi.workshopsCreate({ body })));
      },
      addServiceType(body: ServiceTypeRequest): Promise<SaveResult> {
        return write(() => firstValueFrom(store._serviceTypesApi.serviceTypesCreate({ body })));
      },

      // --- Admin: Abteilungen und Pools ---
      addDepartment(name: string): Promise<SaveResult> {
        return write(() => firstValueFrom(store._departmentsApi.departmentsCreate({ body: { name } })));
      },
      renameDepartment(id: number, name: string): Promise<SaveResult> {
        return write(() => firstValueFrom(store._departmentsApi.departmentsPartialUpdate({ id, body: { name } })));
      },
      deleteDepartment(id: number): Promise<SaveResult> {
        return write(() => firstValueFrom(store._departmentsApi.departmentsDestroy({ id })));
      },
      /** Pool anlegen (id = null) oder ändern */
      savePool(id: number | null, body: VehiclePoolRequest): Promise<SaveResult> {
        return write(() =>
          firstValueFrom(
            id === null ? store._poolsApi.vehiclePoolsCreate({ body }) : store._poolsApi.vehiclePoolsUpdate({ id, body }),
          ),
        );
      },
      deletePool(id: number): Promise<SaveResult> {
        return write(() => firstValueFrom(store._poolsApi.vehiclePoolsDestroy({ id })));
      },
    };
  }),
);
