import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { WorkshopVisitsStore } from '../../../core/maintenance/workshop-visits.store';
import { UsageStore } from '../../../core/usage/usage.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { IconComponent } from '../../../shared/ui/icon/icon';
import { TabItem, TabsComponent } from '../../../shared/ui/tabs/tabs';
import { VehicleAppointmentTableComponent } from '../ui/vehicle-appointment-table';
import { VehicleCostSummaryComponent } from '../ui/vehicle-cost-summary';
import { VehicleFactsComponent } from '../ui/vehicle-facts';
import { VehicleHeaderComponent } from '../ui/vehicle-header';
import { UsageHistoryTableComponent } from '../ui/usage-history-table';
import { VisitHistoryTableComponent } from '../ui/visit-history-table';
import { WorkshopVisitEditorComponent } from './workshop-visit-editor';

const TABS: readonly TabItem[] = [
  { id: 'historie', labelKey: 'vehicles.detail.tabs.history' },
  { id: 'termine', labelKey: 'vehicles.detail.tabs.appointments' },
  { id: 'nutzung', labelKey: 'vehicles.detail.tabs.usage' },
];

const optionalId = (value: unknown) => (value == null || value === '' ? null : numberAttribute(value));

/**
 * Fahrzeugdetail: Stammdaten, Kosten, Werkstatthistorie und Termine.
 * Query-Parameter: `tab` (historie | termine | nutzung), `werkstatt=offen` öffnet das Werkstatt-Panel,
 * `termin=<id>` hakt diesen Termin im Panel schon an.
 */
@Component({
  selector: 'app-vehicle-detail-page',
  imports: [
    DatePipe, DecimalPipe, RouterLink, TranslatePipe, IconComponent, TabsComponent,
    VehicleAppointmentTableComponent, VehicleCostSummaryComponent, VehicleFactsComponent, VehicleHeaderComponent,
    UsageHistoryTableComponent, VisitHistoryTableComponent, WorkshopVisitEditorComponent,
  ],
  template: `
    <nav [attr.aria-label]="'common.breadcrumb' | translate" class="text-sm">
      <a routerLink="/fahrzeuge" class="font-medium text-primary hover:underline">{{ 'vehicles.list.title' | translate }}</a>
      <span class="text-ink-muted" aria-hidden="true"> / </span>
      <span class="text-ink-muted" aria-current="page">{{ store.selected()?.license_plate }}</span>
    </nav>

    @if (store.selected(); as vehicle) {
      <div class="mt-4">
        <app-vehicle-header [vehicle]="vehicle">
          @if (auth.isFleetManager()) {
            <a [routerLink]="['/fahrzeuge', vehicle.id, 'bearbeiten']"
              class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas">
              {{ 'vehicles.detail.edit' | translate }}
            </a>
            @if (vehicle.status !== 'decommissioned' || openVisit()) {
              <button type="button" class="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover"
                (click)="openPanel()">
                {{ (openVisit() ? 'vehicles.detail.continueVisit' : 'vehicles.detail.recordVisit') | translate }}
              </button>
            }
          }
        </app-vehicle-header>
      </div>

      <!-- Hinweise: überfälliger Termin, laufender Werkstattbesuch, Sperre, außer Dienst -->
      @if (overdue(); as due) {
        <div role="alert" class="mt-6 flex items-start gap-3 rounded-xl bg-danger px-5 py-4 text-danger-ink">
          <app-icon name="alert" class="mt-0.5 shrink-0" />
          <p>
            <strong>
              @if (due.by === 'km') {
                {{ 'vehicles.detail.overdueKm' | translate: { service: due.appointment.service_type.name, km: (-(due.kmLeft ?? 0) | number) } }}
              } @else {
                {{ (due.daysLeft === -1 ? 'vehicles.detail.overdueOneDay' : 'vehicles.detail.overdueDays') | translate: { service: due.appointment.service_type.name, days: -(due.daysLeft ?? 0) } }}
              }
            </strong>
            @if (openVisit(); as visit) {
              {{ 'vehicles.detail.inShopSince' | translate: { date: (visit.start_date | date: 'dd.MM.yyyy'), workshop: visit.workshop.name } }}
            }
          </p>
        </div>
      } @else if (openVisit(); as visit) {
        <div class="mt-6 rounded-xl bg-status-shop px-5 py-4 text-status-shop-ink">
          {{ 'vehicles.detail.inShopSince' | translate: { date: (visit.start_date | date: 'dd.MM.yyyy'), workshop: visit.workshop.name } }}
        </div>
      }
      @if (vehicle.blocked_reason) {
        <div role="alert" class="mt-6 flex items-start gap-3 rounded-xl bg-danger px-5 py-4 text-danger-ink">
          <app-icon name="lock" class="mt-0.5 shrink-0" />
          <p><strong>{{ 'vehicles.detail.blocked' | translate }}</strong> {{ vehicle.blocked_reason }}</p>
        </div>
      }
      @if (vehicle.status === 'decommissioned') {
        <div class="mt-6 rounded-xl bg-status-off px-5 py-4 text-status-off-ink">
          {{ 'vehicles.detail.decommissioned' | translate: { date: (vehicle.decommissioned_at | date: 'dd.MM.yyyy') } }}
        </div>
      }

      <div class="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <app-vehicle-facts [vehicle]="vehicle" />
        <app-vehicle-cost-summary [costs]="costs()" [year]="year" />
      </div>

      <div class="mt-6 rounded-xl border border-line bg-surface">
        <app-tabs [tabs]="tabs" [activeId]="activeTab()" (selected)="selectTab($event)" />
        <div [id]="'tabpanel-' + activeTab()" role="tabpanel" [attr.aria-labelledby]="'tab-' + activeTab()">
          @if (activeTab() === 'nutzung') {
            <app-usage-history-table [bookings]="usage.vehicleBookings()" [vehicleId]="vehicle.id" />
          } @else if (activeTab() === 'termine') {
            <app-vehicle-appointment-table [items]="appointments()" [vehicleId]="vehicle.id" [canEdit]="auth.isFleetManager()" />
          } @else if (!visits.loaded()) {
            <p class="px-6 py-8 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
          } @else {
            <app-visit-history-table [visits]="history()" [canEdit]="auth.isFleetManager()" (openVisit)="openPanel()" />
          }
        </div>
      </div>

      @if (panelOpen()) {
        <app-workshop-visit-editor [vehicle]="vehicle" [preselectAppointmentId]="termin()" (closed)="closePanel()" />
      }
    } @else if (store.selectedNotFound()) {
      <p class="mt-6 text-ink-muted">{{ 'vehicles.detail.notFound' | translate }}</p>
    } @else if (store.errorKey(); as errorKey) {
      <p class="mt-6 text-danger-ink" role="alert">{{ errorKey | translate }}</p>
    } @else {
      <p class="mt-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class VehicleDetailPage {
  /** aus der Route `:id` (withComponentInputBinding) */
  readonly id = input.required({ transform: numberAttribute });
  /** Query-Parameter */
  readonly tab = input<string | undefined>();
  readonly werkstatt = input<string | undefined>();
  readonly termin = input(null, { transform: optionalId });

  protected readonly store = inject(VehiclesStore);
  protected readonly auth = inject(AuthStore);
  protected readonly visits = inject(WorkshopVisitsStore);
  protected readonly usage = inject(UsageStore);
  private readonly maintenance = inject(MaintenanceStore);
  private readonly router = inject(Router);

  protected readonly tabs = TABS;
  protected readonly year = new Date().getFullYear();
  protected readonly activeTab = computed(() => TABS.find((t) => t.id === this.tab())?.id ?? TABS[0].id);
  protected readonly panelOpen = computed(() => this.werkstatt() === 'offen' && this.auth.isFleetManager());

  protected readonly history = computed(() => this.visits.visitsOf(this.id()));
  protected readonly openVisit = computed(() => this.visits.openVisitOf(this.id()));
  protected readonly costs = computed(() => this.visits.costsOf(this.id(), this.year));
  protected readonly appointments = computed(() => this.maintenance.dueByVehicle().get(this.id()) ?? []);
  /** dringendster überfälliger Termin für den Hinweis oben */
  protected readonly overdue = computed(() => {
    const first = this.appointments()[0];
    return first?.group === 'overdue' ? first : null;
  });

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => {
        void this.store.select(id);
        void this.usage.loadVehicle(id);
      });
    });
    // Historie und Termine frisch laden (Kosten, Status und Fälligkeiten können sich geändert haben)
    void this.visits.load(true);
    void this.maintenance.load(true);
  }

  protected selectTab(id: string): void {
    void this.router.navigate([], { queryParams: { tab: id }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected openPanel(): void {
    void this.router.navigate([], { queryParams: { werkstatt: 'offen' }, queryParamsHandling: 'merge' });
  }

  protected closePanel(): void {
    void this.router.navigate([], { queryParams: { werkstatt: null, termin: null }, queryParamsHandling: 'merge' });
  }
}
