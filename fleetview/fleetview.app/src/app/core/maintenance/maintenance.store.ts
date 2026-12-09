import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { Appointment, AppointmentRequest } from '../api/models';
import { AppointmentsService } from '../api/services';
import { ApiError, toApiError } from '../http/api-error';
import { AppointmentDue, compareDue, dueOf, mostUrgent } from './appointment-due';

export type AppointmentSaveResult = { ok: true; appointment: Appointment } | { ok: false; error: ApiError };
export type AppointmentDeleteResult = { ok: true } | { ok: false; error: ApiError };

interface MaintenanceState {
  /** offene und geplante Termine; erledigte kommen mit der Werkstatthistorie */
  appointments: Appointment[];
  /** Stichtag der Einteilung, wird bei jedem Laden neu gesetzt */
  today: Date;
  loaded: boolean;
  loading: boolean;
  errorKey: string | null;
  saving: boolean;
}

const initialState: MaintenanceState = {
  appointments: [],
  today: new Date(),
  loaded: false,
  loading: false,
  errorKey: null,
  saving: false,
};

function upsert(appointments: Appointment[], appointment: Appointment): Appointment[] {
  return appointments.some((a) => a.id === appointment.id)
    ? appointments.map((a) => (a.id === appointment.id ? appointment : a))
    : [...appointments, appointment];
}

/**
 * Termine und ihre Fälligkeit. Liegt in `core`, weil die Wartungsseite, die Fahrzeugliste
 * („Nächster Termin“) und die Seitenleiste (Zähler) sie brauchen.
 */
export const MaintenanceStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({ _api: inject(AppointmentsService) })),
  withComputed(({ appointments, today }) => {
    const due = computed<AppointmentDue[]>(() =>
      appointments()
        .map((a) => dueOf(a, today()))
        .sort(compareDue),
    );
    const overdue = computed(() => due().filter((d) => d.group === 'overdue'));
    const dueIn30Days = computed(() => due().filter((d) => d.group === 'soon'));
    return {
      overdue,
      dueIn30Days,
      later: computed(() => due().filter((d) => d.group === 'later')),
      /** Zahl an „Wartung & Termine“ in der Seitenleiste */
      attentionCount: computed(() => overdue().length + dueIn30Days().length),
      /** alle offenen Termine je Fahrzeug-ID, dringendste zuerst */
      dueByVehicle: computed(() => {
        const map = new Map<number, AppointmentDue[]>();
        const rank = { overdue: 0, soon: 1, later: 2 } as const;
        for (const d of [...due()].sort((a, b) => rank[a.group] - rank[b.group] || compareDue(a, b))) {
          map.set(d.appointment.vehicle.id, [...(map.get(d.appointment.vehicle.id) ?? []), d]);
        }
        return map;
      }),
      /** Fahrzeuge mit Termin überfällig oder in den nächsten 30 Tagen (Filter „Termin fällig“) */
      attentionVehicleIds: computed(
        () => new Set([...overdue(), ...dueIn30Days()].map((d) => d.appointment.vehicle.id)) as ReadonlySet<number>,
      ),
      /** dringendster Termin je Fahrzeug-ID */
      nextByVehicle: computed(() => {
        const map = new Map<number, AppointmentDue>();
        for (const d of due()) {
          const current = map.get(d.appointment.vehicle.id);
          map.set(d.appointment.vehicle.id, current ? mostUrgent(current, d) : d);
        }
        return map;
      }),
    };
  }),
  withMethods((store) => ({
    async load(force = false): Promise<void> {
      if (store.loading() || (store.loaded() && !force)) return;
      patchState(store, { loading: true, errorKey: null });
      try {
        const appointments = await firstValueFrom(store._api.appointmentsList({ status: ['open', 'scheduled'] }));
        patchState(store, { appointments, today: new Date(), loaded: true, loading: false });
      } catch (error) {
        patchState(store, { loading: false, errorKey: toApiError(error).messageKey });
      }
    },

    byId(id: number): Appointment | null {
      return store.appointments().find((a) => a.id === id) ?? null;
    },

    /** Anlegen (id = null) oder ändern. */
    async save(id: number | null, body: AppointmentRequest): Promise<AppointmentSaveResult> {
      patchState(store, { saving: true });
      try {
        const appointment = await firstValueFrom(
          id === null ? store._api.appointmentsCreate({ body }) : store._api.appointmentsUpdate({ id, body }),
        );
        patchState(store, (s) => ({ appointments: upsert(s.appointments, appointment), saving: false }));
        return { ok: true, appointment };
      } catch (error) {
        patchState(store, { saving: false });
        return { ok: false, error: toApiError(error) };
      }
    },

    async remove(id: number): Promise<AppointmentDeleteResult> {
      patchState(store, { saving: true });
      try {
        await firstValueFrom(store._api.appointmentsDestroy({ id }));
        patchState(store, (s) => ({ appointments: s.appointments.filter((a) => a.id !== id), saving: false }));
        return { ok: true };
      } catch (error) {
        patchState(store, { saving: false });
        return { ok: false, error: toApiError(error) };
      }
    },
  })),
);
