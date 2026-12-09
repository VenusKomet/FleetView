import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { Observable, firstValueFrom } from 'rxjs';

import { TimelineBar, TimelineBarKind } from '../../shared/ui/asset-timeline/timeline';
import { Booking, BookingRequest, BookingStatus, EmployeeRef } from '../api/models';
import { BookingsService, EmployeesService } from '../api/services';
import { AuthStore } from '../auth/auth.store';
import { ApiError, toApiError } from '../http/api-error';
import { toIsoDate } from '../maintenance/appointment-due';
import { WorkshopVisitsStore } from '../maintenance/workshop-visits.store';
import { VehiclesStore } from '../vehicles/vehicles.store';
import { Conflict, MonthRange, Period, bookingPeriod, findConflict, overlaps, visitPeriod } from './usage-rules';

export type BookingResult = { ok: true; booking: Booking } | { ok: false; error: ApiError };

interface UsageState {
  /** Buchungen im sichtbaren Monat des Belegungsplans */
  monthKey: string | null;
  monthBookings: Booking[];
  monthLoading: boolean;
  /** eigene Buchungen (Meine Buchungen, Zähler in der Seitenleiste) */
  mine: Booking[];
  mineLoaded: boolean;
  mineLoading: boolean;
  /** Buchungen eines Fahrzeugs (Reiter „Nutzung“ im Fahrzeugdetail) */
  vehicleId: number | null;
  vehicleBookings: Booking[];
  /** alle laufenden Fahrten (Übersicht) */
  active: Booking[];
  /** Fahrer zur Auswahl (nur Fuhrparkleitung) */
  employees: EmployeeRef[];
  errorKey: string | null;
  saving: boolean;
}

const initialState: UsageState = {
  monthKey: null,
  monthBookings: [],
  monthLoading: false,
  mine: [],
  mineLoaded: false,
  mineLoading: false,
  vehicleId: null,
  vehicleBookings: [],
  active: [],
  employees: [],
  errorKey: null,
  saving: false,
};

const OPEN: readonly BookingStatus[] = ['reserved', 'active'];
const byStart = (a: Booking, b: Booking) => a.start_at.localeCompare(b.start_at);

/** Ersetzt eine Buchung; stornierte fallen heraus, neue kommen nur dazu, wenn `accept` sie will. */
function merge(list: Booking[], booking: Booking, accept: (b: Booking) => boolean): Booking[] {
  const rest = list.filter((b) => b.id !== booking.id);
  return booking.status !== 'cancelled' && accept(booking) ? [...rest, booking].sort(byStart) : rest;
}

const BAR_KIND: Record<BookingStatus, TimelineBarKind> = {
  reserved: 'reserved',
  active: 'active',
  completed: 'done',
  cancelled: 'done',
};

/** Nachname für die Balken („Hoffmann · Lieferung …“) */
function lastName(name: string): string {
  return name.trim().split(/\s+/).pop() ?? name;
}

/**
 * Fahrzeugnutzung: Belegungsplan, Meine Buchungen, Nutzung im Fahrzeugdetail, später die Übersicht.
 * Liegt in `core`, weil mehrere Features die Buchungen brauchen. Lädt nur den sichtbaren Monat.
 */
export const UsageStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    _api: inject(BookingsService),
    _employeesApi: inject(EmployeesService),
    _auth: inject(AuthStore),
    _vehicles: inject(VehiclesStore),
    _visits: inject(WorkshopVisitsStore),
  })),
  withComputed(({ mine }) => ({
    /** laufende und reservierte eigene Buchungen, früheste zuerst */
    upcomingMine: computed(() => mine().filter((b) => OPEN.includes(b.status)).sort(byStart)),
    /** vergangene Fahrten, neueste zuerst */
    pastMine: computed(() => mine().filter((b) => b.status === 'completed').sort((a, b) => byStart(b, a))),
  })),
  withComputed(({ upcomingMine }) => ({
    /** „Nächste Buchung“: die laufende, sonst die früheste reservierte */
    nextMine: computed(() => upcomingMine().find((b) => b.status === 'active') ?? upcomingMine()[0] ?? null),
    upcomingCount: computed(() => upcomingMine().length),
  })),
  withMethods((store) => {
    const run = async (request: Observable<Booking>): Promise<BookingResult> => {
      patchState(store, { saving: true });
      try {
        const booking = await firstValueFrom(request);
        const month = store.monthKey();
        const inMonth = (b: Booking) => month !== null && b.start_at.slice(0, 7) <= month && b.end_at.slice(0, 7) >= month;
        patchState(store, (s) => ({
          saving: false,
          monthBookings: merge(s.monthBookings, booking, inMonth),
          mine: merge(s.mine, booking, (b) => b.is_mine),
          vehicleBookings: merge(s.vehicleBookings, booking, (b) => b.vehicle.id === s.vehicleId),
          active: merge(s.active, booking, (b) => b.status === 'active'),
        }));
        // Status und km-Stand der Fahrzeuge ändern sich beim Abholen und Zurückgeben
        void store._vehicles.load(true);
        return { ok: true, booking };
      } catch (error) {
        patchState(store, { saving: false });
        return { ok: false, error: toApiError(error) };
      }
    };

    const load = async <T>(request: Observable<T>, onLoaded: (value: T) => Partial<UsageState>) => {
      try {
        patchState(store, onLoaded(await firstValueFrom(request)));
      } catch (error) {
        patchState(store, { errorKey: toApiError(error).messageKey, monthLoading: false, mineLoading: false });
      }
    };

    return {
      async loadMonth(range: MonthRange, force = false): Promise<void> {
        if (!force && store.monthKey() === range.key && !store.monthLoading()) return;
        patchState(store, { monthKey: range.key, monthLoading: true, errorKey: null });
        await load(store._api.bookingsList({ from: toIsoDate(range.from), to: toIsoDate(range.to) }), (monthBookings) =>
          store.monthKey() === range.key ? { monthBookings, monthLoading: false } : {},
        );
      },

      async loadMine(force = false): Promise<void> {
        if (store.mineLoading() || (store.mineLoaded() && !force)) return;
        patchState(store, { mineLoading: true });
        await load(store._api.bookingsList({ mine: true }), (mine) => ({ mine, mineLoaded: true, mineLoading: false }));
      },

      async loadVehicle(vehicleId: number): Promise<void> {
        if (store.vehicleId() !== vehicleId) patchState(store, { vehicleId, vehicleBookings: [] });
        await load(store._api.bookingsList({ vehicle: vehicleId }), (vehicleBookings) =>
          store.vehicleId() === vehicleId ? { vehicleBookings: [...vehicleBookings].sort((a, b) => byStart(b, a)) } : {},
        );
      },

      /** Laufende Fahrten, die zuerst endende oben – auch überfällige Rückgaben. */
      async loadActive(): Promise<void> {
        await load(store._api.bookingsList({ status: 'active' }), (active) => ({
          active: [...active].sort((a, b) => a.end_at.localeCompare(b.end_at)),
        }));
      },

      /** laufende Fahrten, die bis Ende des Tages zurückkommen sollen (inkl. überfälliger) */
      returnsDueBy(today: Date): number {
        const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        return store.active().filter((b) => new Date(b.end_at) < tomorrow).length;
      },

      async loadEmployees(): Promise<void> {
        if (!store._auth.isFleetManager() || store.employees().length > 0) return;
        await load(store._employeesApi.employeesList(), (employees) => ({ employees }));
      },

      /** irgendeine geladene Buchung (Plan, eigene, Fahrzeug) */
      byId(id: number): Booking | null {
        return (
          store.monthBookings().find((b) => b.id === id) ??
          store.mine().find((b) => b.id === id) ??
          store.vehicleBookings().find((b) => b.id === id) ??
          null
        );
      },

      /** Vorabprüfung gegen geladene Buchungen und Werkstattaufenthalte. Das Backend prüft trotzdem. */
      conflictFor(vehicleId: number, wanted: Period, excludeId: number | null, today: Date): Conflict | null {
        const seen = new Set<number>();
        const bookings = [...store.monthBookings(), ...store.mine(), ...store.vehicleBookings()]
          .filter((b) => b.vehicle.id === vehicleId && b.id !== excludeId && !seen.has(b.id) && seen.add(b.id))
          .map(bookingPeriod);
        const visits = store._visits.visitsOf(vehicleId).map((v) => visitPeriod(v, today));
        return findConflict(wanted, bookings, visits);
      },

      /**
       * Balken für den Belegungsplan. Die Fuhrparkleitung sieht Namen und Zweck; Mitarbeiter sehen bei
       * fremden Buchungen nur „belegt“ (die API liefert die Details dann gar nicht erst).
       */
      barsFor(range: MonthRange, today: Date): TimelineBar[] {
        const isFleetManager = store._auth.isFleetManager();
        const visible: Period = { start: range.from, end: new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1) };

        const bookingBars = store.monthBookings().map((b): TimelineBar => {
          const own = b.is_mine && !isFleetManager;
          const details = isFleetManager || b.is_mine;
          return {
            id: `buchung-${b.id}`,
            rowId: String(b.vehicle.id),
            ...bookingPeriod(b),
            kind: details ? BAR_KIND[b.status] : 'occupied',
            labelKey: !details ? 'usage.plan.bar.occupied' : own ? 'usage.plan.bar.mine' : 'usage.plan.bar.booking',
            labelParams: { driver: lastName(b.driver?.name ?? ''), purpose: b.purpose },
          };
        });
        const visitBars = store._visits
          .visits()
          .map((v) => ({ visit: v, period: visitPeriod(v, today) }))
          .filter(({ period }) => overlaps(period, visible))
          .map(({ visit, period }): TimelineBar => ({
            id: `werkstatt-${visit.id}`,
            rowId: String(visit.vehicle),
            ...period,
            kind: 'workshop',
            labelKey: 'usage.plan.bar.workshop',
            labelParams: { workshop: visit.workshop.name },
          }));
        return [...visitBars, ...bookingBars];
      },

      save(id: number | null, body: BookingRequest): Promise<BookingResult> {
        return run(id === null ? store._api.bookingsCreate({ body }) : store._api.bookingsUpdate({ id, body }));
      },
      cancel(id: number): Promise<BookingResult> {
        return run(store._api.bookingsCancelCreate({ id }));
      },
      pickUp(id: number, mileage: number): Promise<BookingResult> {
        return run(store._api.bookingsPickupCreate({ id, body: { mileage_start: mileage } }));
      },
      giveBack(id: number, mileage: number): Promise<BookingResult> {
        return run(store._api.bookingsReturnCreate({ id, body: { mileage_end: mileage } }));
      },
    };
  }),
);
