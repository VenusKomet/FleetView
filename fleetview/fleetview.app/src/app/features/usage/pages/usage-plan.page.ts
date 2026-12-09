import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { ToastStore } from '../../../core/layout/toast.store';
import { parseIsoDate, startOfDay, toIsoDate } from '../../../core/maintenance/appointment-due';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { WorkshopVisitsStore } from '../../../core/maintenance/workshop-visits.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { daysOf, monthKey, monthRange, planDay, shiftMonth } from '../../../core/usage/usage-rules';
import { UsageStore } from '../../../core/usage/usage.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { AssetTimelineComponent } from '../../../shared/ui/asset-timeline/asset-timeline';
import { FreeSlot, TimelineBar, TimelineMarker, TimelineRow } from '../../../shared/ui/asset-timeline/timeline';
import { DayTimelineComponent } from '../../../shared/ui/day-timeline/day-timeline';
import { IconComponent } from '../../../shared/ui/icon/icon';
import { AppointmentDetailsComponent } from '../ui/appointment-details';
import { BookingDetailsComponent } from '../ui/booking-details';
import { PlanLegendComponent } from '../ui/plan-legend';
import { SelectionListComponent, SelectionOption } from '../ui/selection-list';
import { WorkshopStayDetailsComponent } from '../ui/workshop-stay-details';
import { BookingEditorComponent } from './booking-editor';

const optionalId = (value: unknown) => (value == null || value === '' || isNaN(Number(value)) ? null : Number(value));

/**
 * Belegungsplan: ein Monat, alle Fahrzeuge. Query-Parameter:
 * `monat=2026-12`, `auswahl=buchung-12` (Detailpanel; mehrere durch Komma),
 * `buchen=neu|<id>` (Buchungsformular), `fahrzeug=<id>&tag=2026-12-10` (Vorbelegung),
 * `datum=2026-12-07` (Tag der Tagesansicht), `pool=<id>` (nur bei mehreren Pools).
 */
@Component({
  selector: 'app-usage-plan-page',
  imports: [
    DatePipe, TranslatePipe, AssetTimelineComponent, DayTimelineComponent, IconComponent, PlanLegendComponent, SelectionListComponent,
    BookingDetailsComponent, WorkshopStayDetailsComponent, AppointmentDetailsComponent, BookingEditorComponent,
  ],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold text-ink">{{ 'usage.plan.title' | translate }}</h1>
        <p class="mt-1 text-ink-muted">{{ 'usage.plan.subtitle' | translate }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        @if (masterData.hasMultiplePools()) {
          <label for="plan-pool" class="sr-only">{{ 'usage.plan.pool' | translate }}</label>
          <select id="plan-pool" class="min-h-11 rounded-lg border border-line bg-surface px-3 text-ink" (change)="selectPool($any($event.target).value)">
            <option value="" [selected]="poolId() === null">{{ 'usage.plan.allPools' | translate }}</option>
            @for (p of masterData.pools(); track p.id) {
              <option [value]="p.id" [selected]="poolId() === p.id">{{ p.name }}</option>
            }
          </select>
        }
        <button type="button" class="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas"
          [attr.aria-label]="'usage.plan.previousMonth' | translate" (click)="goToMonth(-1)">
          <app-icon name="chevron-left" />
        </button>
        <h2 class="min-w-40 text-center text-xl font-semibold text-ink" aria-live="polite">{{ range().from | date: 'MMMM yyyy' }}</h2>
        <button type="button" class="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas"
          [attr.aria-label]="'usage.plan.nextMonth' | translate" (click)="goToMonth(1)">
          <app-icon name="chevron-right" />
        </button>
        <button type="button" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover" (click)="openForm('neu')">
          {{ 'usage.actions.book' | translate }}
        </button>
      </div>
    </div>

    <section class="mt-6 rounded-xl border border-line bg-surface" [attr.aria-label]="'usage.plan.title' | translate">
      <app-plan-legend [showMarkers]="auth.isFleetManager()" [shown]="rows().length" [total]="activeVehicleCount()" />
      @if (usage.errorKey(); as errorKey) {
        <p role="alert" class="mx-6 mb-4 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
      }
      @if (!vehicles.loaded()) {
        <p class="px-6 py-8 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
      } @else {
        <div class="px-3 pb-3 md:px-6">
          <app-asset-timeline
            [days]="days()"
            [rows]="rows()"
            [bars]="bars()"
            [markers]="markers()"
            [selectedIds]="selectedIds()"
            [today]="today"
            (barClick)="selectBars($event)"
            (markerClick)="selectMarker($event)"
            (freeSlotClick)="bookFreeSlot($event)"
          />
        </div>
      }
    </section>

    <div class="mt-6 grid items-start gap-6 xl:grid-cols-2">
    @if (selection().length > 1) {
      <section class="rounded-xl border border-line bg-surface" [attr.aria-label]="'usage.details.several' | translate">
        <app-selection-list [options]="selection()" (selected)="select($event)" />
      </section>
    } @else if (selection()[0]; as item) {
      <section class="rounded-xl border border-line bg-surface" aria-live="polite">
        @switch (item.kind) {
          @case ('booking') {
            <app-booking-details [booking]="item.booking" [canManage]="auth.isFleetManager() || item.booking.is_mine"
              [busy]="usage.saving()" (edit)="openForm(item.booking.id)" (cancelBooking)="cancel(item.booking.id)" />
          }
          @case ('workshop') {
            <app-workshop-stay-details [visit]="item.visit" [vehicle]="vehicleOf(item.visit.vehicle)"
              [workshop]="workshopOf(item.visit.workshop.id)" [canManage]="auth.isFleetManager()" [showCosts]="auth.isFleetManager()" />
          }
          @case ('appointment') {
            <app-appointment-details [due]="item.due" />
          }
        }
      </section>
    }

    @if (vehicles.loaded()) {
      <section class="rounded-xl border border-line bg-surface" aria-labelledby="day-view-title">
        <div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h2 id="day-view-title" class="text-lg font-semibold text-ink" aria-live="polite">
              {{ 'usage.dayView.title' | translate: { day: (day() | date: 'EEEE, dd.MM.') } }}
            </h2>
            <p class="text-ink-muted">{{ 'usage.dayView.subtitle' | translate }}</p>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" class="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas"
              [attr.aria-label]="'usage.dayView.previous' | translate" (click)="goToDay(-1)">
              <app-icon name="chevron-left" />
            </button>
            <button type="button" class="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas"
              [attr.aria-label]="'usage.dayView.next' | translate" (click)="goToDay(1)">
              <app-icon name="chevron-right" />
            </button>
          </div>
        </div>
        <div class="px-6 pb-2">
          <app-day-timeline [day]="day()" [rows]="rows()" [bars]="bars()" [selectedIds]="selectedIds()" (barClick)="select($event.id)" />
        </div>
      </section>
    }
    </div>

    @if (formMode(); as mode) {
      <app-booking-editor
        [bookingId]="mode === 'neu' ? null : mode"
        [vehicleId]="fahrzeug()"
        [day]="prefillDay()"
        (closed)="closeForm()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class UsagePlanPage {
  /** Query-Parameter (withComponentInputBinding) */
  readonly monat = input<string | undefined>();
  readonly auswahl = input<string | undefined>();
  readonly buchen = input<string | undefined>();
  readonly fahrzeug = input(null, { transform: optionalId });
  readonly tag = input<string | undefined>();
  readonly datum = input<string | undefined>();
  readonly pool = input(null, { transform: optionalId });

  protected readonly auth = inject(AuthStore);
  protected readonly usage = inject(UsageStore);
  protected readonly vehicles = inject(VehiclesStore);
  private readonly visits = inject(WorkshopVisitsStore);
  private readonly maintenance = inject(MaintenanceStore);
  protected readonly masterData = inject(MasterDataStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);

  protected readonly today = startOfDay(new Date());
  protected readonly range = computed(() => monthRange(this.monat(), this.today));
  protected readonly days = computed(() => daysOf(this.range()));
  /** Tag der Tagesansicht */
  protected readonly day = computed(() => planDay(this.datum(), this.range(), this.today));

  /** Pool-Filter greift nur, wenn es mehrere Pools gibt und der Pool existiert */
  protected readonly poolId = computed(() => {
    const id = this.pool();
    return this.masterData.hasMultiplePools() && this.masterData.pools().some((p) => p.id === id) ? id : null;
  });
  private readonly activeVehicles = computed(() => this.vehicles.sorted().filter((v) => v.status !== 'decommissioned'));
  protected readonly activeVehicleCount = computed(() => this.activeVehicles().length);

  /** alle Fahrzeuge außer ausgemusterten (ggf. nur ein Pool); gesperrte sind sichtbar, aber nicht buchbar */
  protected readonly rows = computed<TimelineRow[]>(() =>
    this.activeVehicles()
      .filter((v) => this.poolId() === null || v.pool.id === this.poolId())
      .map((v) => ({ id: String(v.id), label: v.license_plate, sublabel: v.model.name, bookable: v.status !== 'blocked' })),
  );
  protected readonly bars = computed(() => this.usage.barsFor(this.range(), this.today));

  /** fällige Termine mit Datum als Raute – nur für die Fuhrparkleitung */
  protected readonly markers = computed<TimelineMarker[]>(() => {
    if (!this.auth.isFleetManager()) return [];
    return this.maintenance
      .appointments()
      .filter((a) => a.due_date)
      .map((a) => ({
        id: `termin-${a.id}`,
        rowId: String(a.vehicle.id),
        date: parseIsoDate(a.due_date!),
        labelKey: 'usage.plan.marker',
        labelParams: { service: a.service_type.name, plate: a.vehicle.license_plate },
      }));
  });

  protected readonly selectedIds = computed(() => (this.auswahl() ?? '').split(',').filter(Boolean));

  /** ausgewählte Einträge mit ihren Daten; unbekannte IDs (z. B. anderer Monat) fallen weg */
  protected readonly selection = computed<SelectionOption[]>(() => {
    const options: SelectionOption[] = [];
    for (const id of this.selectedIds()) {
      const [kind, raw] = id.split('-');
      const key = Number(raw);
      if (kind === 'buchung') {
        const booking = this.usage.byId(key);
        if (booking) options.push({ id, kind: 'booking', booking });
      } else if (kind === 'werkstatt') {
        const visit = this.visits.visits().find((v) => v.id === key);
        if (visit) options.push({ id, kind: 'workshop', visit });
      } else if (kind === 'termin') {
        const due = [...this.maintenance.dueByVehicle().values()].flat().find((d) => d.appointment.id === key);
        if (due) options.push({ id, kind: 'appointment', due });
      }
    }
    return options;
  });

  protected readonly formMode = computed<'neu' | number | null>(() => {
    const value = this.buchen();
    if (value === 'neu') return 'neu';
    return optionalId(value);
  });
  protected readonly prefillDay = computed(() => (this.tag() ? parseIsoDate(this.tag()!) : null));

  constructor() {
    void this.vehicles.load();
    void this.visits.load(true);
    void this.masterData.ensureLoaded();
    if (this.auth.isFleetManager()) void this.maintenance.load(true);
    effect(() => {
      const range = this.range();
      untracked(() => void this.usage.loadMonth(range, true));
    });
  }

  protected vehicleOf(id: number) {
    return this.vehicles.vehicles().find((v) => v.id === id) ?? null;
  }

  protected workshopOf(id: number) {
    return this.masterData.workshops().find((w) => w.id === id) ?? null;
  }

  protected selectPool(value: string): void {
    this.navigate({ pool: value === '' ? null : value, auswahl: null }, true);
  }

  protected goToMonth(delta: number): void {
    this.navigate({ monat: shiftMonth(this.range(), delta), auswahl: null, datum: null }, true);
  }

  /** Tag vor/zurück; über den Monatsrand hinaus wechselt auch der Monat */
  protected goToDay(delta: number): void {
    const d = this.day();
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
    this.navigate({ datum: toIsoDate(next), monat: monthKey(next), auswahl: null }, true);
  }

  /** Auswahl im Monat; die Tagesansicht springt auf den Tag, an dem der (späteste) Balken beginnt */
  protected selectBars(bars: readonly TimelineBar[]): void {
    const latestStart = new Date(Math.max(...bars.map((b) => b.start.getTime())));
    const day = latestStart < this.range().from ? this.range().from : startOfDay(latestStart);
    this.navigate({ auswahl: bars.map((b) => b.id).join(','), datum: toIsoDate(day) }, true);
  }

  protected selectMarker(marker: TimelineMarker): void {
    this.navigate({ auswahl: marker.id }, true);
  }

  protected select(id: string): void {
    this.navigate({ auswahl: id }, true);
  }

  protected bookFreeSlot(slot: FreeSlot): void {
    this.navigate({ buchen: 'neu', fahrzeug: slot.rowId, tag: toIsoDate(slot.day) });
  }

  protected openForm(mode: 'neu' | number): void {
    this.navigate({ buchen: mode, fahrzeug: null, tag: null });
  }

  protected closeForm(): void {
    this.navigate({ buchen: null, fahrzeug: null, tag: null });
  }

  protected async cancel(id: number): Promise<void> {
    if (!confirm(this.translate.instant('usage.actions.confirmCancel'))) return;
    const result = await this.usage.cancel(id);
    if (result.ok) {
      this.toasts.show('usage.actions.cancelled', 'info');
      this.navigate({ auswahl: null }, true);
    } else if (result.error.status === 400) {
      this.toasts.show(result.error.detail ?? result.error.messageKey);
    }
  }

  private navigate(queryParams: Record<string, string | number | null>, replaceUrl = false): void {
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl });
  }
}
