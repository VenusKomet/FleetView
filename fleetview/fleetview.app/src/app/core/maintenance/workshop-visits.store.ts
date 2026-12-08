import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { Appointment, CompleteVisitRequest, WorkshopVisit, WorkshopVisitRequest } from '../api/models';
import { WorkshopVisitsService } from '../api/services';
import { ApiError, toApiError } from '../http/api-error';
import { VehiclesStore } from '../vehicles/vehicles.store';
import { MaintenanceStore } from './maintenance.store';
import { CostSummary, costSummary } from './workshop-visit-rules';

export type VisitSaveResult = { ok: true; visit: WorkshopVisit } | { ok: false; error: ApiError };
export type VisitCompleteResult =
  | { ok: true; visit: WorkshopVisit; followUps: Appointment[] }
  | { ok: false; error: ApiError };

interface WorkshopVisitsState {
  visits: WorkshopVisit[];
  loaded: boolean;
  loading: boolean;
  errorKey: string | null;
  saving: boolean;
}

const initialState: WorkshopVisitsState = { visits: [], loaded: false, loading: false, errorKey: null, saving: false };

function upsert(visits: WorkshopVisit[], visit: WorkshopVisit): WorkshopVisit[] {
  return visits.some((v) => v.id === visit.id) ? visits.map((v) => (v.id === visit.id ? visit : v)) : [visit, ...visits];
}

/**
 * Werkstattbesuche (Historie, Panel, später Übersicht). Liegt in `core`, weil das Panel im Feature
 * Fahrzeuge sitzt und die Übersicht die letzten Besuche zeigt. Bei 14 Fahrzeugen lädt er alle Besuche.
 */
export const WorkshopVisitsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    _api: inject(WorkshopVisitsService),
    _maintenance: inject(MaintenanceStore),
    _vehicles: inject(VehiclesStore),
  })),
  withComputed(({ visits }) => ({
    /** Besuche je Fahrzeug-ID, neueste zuerst (laufender Besuch ganz oben) */
    byVehicle: computed(() => {
      const map = new Map<number, WorkshopVisit[]>();
      for (const visit of visits()) map.set(visit.vehicle, [...(map.get(visit.vehicle) ?? []), visit]);
      return map;
    }),
  })),
  withMethods((store) => {
    /** Nach dem Speichern ändern sich Status und km-Stand der Fahrzeuge, nach dem Abschließen auch die Termine. */
    const refreshDependents = async (withAppointments: boolean) => {
      await Promise.all([store._vehicles.load(true), withAppointments ? store._maintenance.load(true) : null]);
    };

    return {
      async load(force = false): Promise<void> {
        if (store.loading() || (store.loaded() && !force)) return;
        patchState(store, { loading: true, errorKey: null });
        try {
          const visits = await firstValueFrom(store._api.workshopVisitsList());
          patchState(store, { visits, loaded: true, loading: false });
        } catch (error) {
          patchState(store, { loading: false, errorKey: toApiError(error).messageKey });
        }
      },

      visitsOf(vehicleId: number): WorkshopVisit[] {
        return store.byVehicle().get(vehicleId) ?? [];
      },

      /** laufender Besuch eines Fahrzeugs (höchstens einer) */
      openVisitOf(vehicleId: number): WorkshopVisit | null {
        return this.visitsOf(vehicleId).find((v) => v.end_date === null) ?? null;
      },

      costsOf(vehicleId: number, year = new Date().getFullYear()): CostSummary {
        return costSummary(this.visitsOf(vehicleId), year);
      },

      /** Anlegen (id = null) oder zwischenspeichern. Der Besuch bleibt offen. */
      async save(id: number | null, body: WorkshopVisitRequest): Promise<VisitSaveResult> {
        patchState(store, { saving: true });
        try {
          const visit = await firstValueFrom(
            id === null ? store._api.workshopVisitsCreate({ body }) : store._api.workshopVisitsUpdate({ id, body }),
          );
          patchState(store, (s) => ({ visits: upsert(s.visits, visit), saving: false }));
          await refreshDependents(false);
          return { ok: true, visit };
        } catch (error) {
          patchState(store, { saving: false });
          return { ok: false, error: toApiError(error) };
        }
      },

      /** Speichert die letzten Änderungen und schließt den Besuch ab (Termine erledigen, Folgetermine anlegen). */
      async complete(
        id: number | null,
        body: WorkshopVisitRequest,
        completion: CompleteVisitRequest,
      ): Promise<VisitCompleteResult> {
        patchState(store, { saving: true });
        try {
          const saved = await firstValueFrom(
            id === null ? store._api.workshopVisitsCreate({ body }) : store._api.workshopVisitsUpdate({ id, body }),
          );
          patchState(store, (s) => ({ visits: upsert(s.visits, saved) }));
          const result = await firstValueFrom(
            store._api.workshopVisitsCompleteCreate({ id: saved.id, body: completion }),
          );
          patchState(store, (s) => ({ visits: upsert(s.visits, result.visit), saving: false }));
          await refreshDependents(true);
          return { ok: true, visit: result.visit, followUps: result.follow_ups };
        } catch (error) {
          patchState(store, { saving: false });
          return { ok: false, error: toApiError(error) };
        }
      },
    };
  }),
);
