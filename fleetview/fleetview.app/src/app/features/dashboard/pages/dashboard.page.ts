import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { WorkshopVisit } from '../../../core/api/models';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { WorkshopVisitsStore } from '../../../core/maintenance/workshop-visits.store';
import { UsageStore } from '../../../core/usage/usage.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { KpiCardComponent } from '../../../shared/ui/kpi-card/kpi-card';
import { ActiveUsageListComponent } from '../ui/active-usage-list';
import { DueAppointmentListComponent } from '../ui/due-appointment-list';
import { FleetStatusBarComponent } from '../ui/fleet-status-bar';
import { RecentVisitRow, RecentVisitsTableComponent } from '../ui/recent-visits-table';

/** so viele Besuche zeigt „Letzte Werkstattbesuche“ */
const RECENT_VISITS = 5;

/** Leistungen eines Besuchs kurz: Beschreibungen der Positionen, sonst die Leistungsarten */
function servicesOf(visit: WorkshopVisit): string {
  const names = (visit.items ?? []).map((item) => item.description?.trim() || item.service_type.name);
  if (names.length === 0) names.push(...visit.completed_appointments.map((a) => a.service_type.name));
  return [...new Set(names)].join(', ');
}

/**
 * Übersicht für die Fuhrparkleitung. Kein eigener Store: liest aus Fahrzeugen, Terminen,
 * Werkstattbesuchen und laufenden Fahrten.
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    DatePipe, TranslatePipe, KpiCardComponent, FleetStatusBarComponent,
    DueAppointmentListComponent, ActiveUsageListComponent, RecentVisitsTableComponent,
  ],
  template: `
    <h1 class="text-3xl font-semibold text-ink">{{ 'dashboard.title' | translate }}</h1>
    <p class="mt-1 text-ink-muted">
      {{ 'dashboard.subtitle' | translate: { date: (now | date: 'EEEE, dd.MM.yyyy'), count: vehicles.vehicles().length } }}
    </p>

    @if (vehicles.loading() && !vehicles.loaded()) {
      <p class="mt-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
    } @else if (vehicles.errorKey(); as errorKey) {
      <div class="mt-6 rounded-xl border border-line bg-surface px-6 py-10 text-center" role="alert">
        <p class="text-danger-ink">{{ errorKey | translate }}</p>
        <button type="button" class="mt-3 min-h-11 rounded-lg px-4 font-semibold text-primary hover:bg-canvas" (click)="reload()">
          {{ 'common.actions.retry' | translate }}
        </button>
      </div>
    } @else {
      @let c = vehicles.countByStatus();
      <div class="mt-6 grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4">
        <app-kpi-card labelKey="dashboard.kpi.total" [value]="vehicles.vehicles().length"
          hintKey="dashboard.kpi.totalHint" [hintParams]="{ active: vehicles.vehicles().length - (c.decommissioned ?? 0), off: c.decommissioned ?? 0 }" />
        <app-kpi-card labelKey="dashboard.kpi.available" [value]="c.available ?? 0" hintKey="dashboard.kpi.availableHint" tone="free" />
        <app-kpi-card labelKey="dashboard.kpi.inUse" [value]="c.in_use ?? 0" [hintKey]="returnsKey()" [hintParams]="{ count: returnsToday() }" tone="use" />
        <app-kpi-card labelKey="dashboard.kpi.inShop" [value]="c.in_shop ?? 0"
          [hintKey]="inShop() ? 'dashboard.kpi.inShopHint' : 'dashboard.kpi.inShopNone'"
          [hintParams]="{ plate: inShop()?.plate, date: (inShop()?.since | date: 'dd.MM.') }" tone="shop" />
        <app-kpi-card labelKey="dashboard.kpi.due" [value]="dueItems().length"
          [hintKey]="maintenance.overdue().length > 0 ? 'dashboard.kpi.dueHint' : 'dashboard.kpi.dueNone'"
          [hintParams]="{ count: maintenance.overdue().length }" [tone]="maintenance.overdue().length > 0 ? 'danger' : 'neutral'" />
      </div>

      <app-fleet-status-bar class="mt-6 block" [counts]="c" />

      <div class="mt-6 grid gap-6 xl:grid-cols-2">
        <app-due-appointment-list [items]="dueItems()" />
        <app-active-usage-list [bookings]="usage.active()" [now]="now" />
      </div>

      <app-recent-visits-table class="mt-6 block" [rows]="recentVisits()" [openRow]="openVisitRow()" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage implements OnInit {
  protected readonly vehicles = inject(VehiclesStore);
  protected readonly maintenance = inject(MaintenanceStore);
  protected readonly visits = inject(WorkshopVisitsStore);
  protected readonly usage = inject(UsageStore);

  protected readonly now = new Date();

  /** überfällig und nächste 30 Tage, dringendste zuerst */
  protected readonly dueItems = computed(() => [...this.maintenance.overdue(), ...this.maintenance.dueIn30Days()]);

  protected readonly returnsToday = computed(() => this.usage.returnsDueBy(this.now));
  protected readonly returnsKey = computed(() => {
    const n = this.returnsToday();
    return n === 0 ? 'dashboard.kpi.returnsNone' : n === 1 ? 'dashboard.kpi.returnsOne' : 'dashboard.kpi.returns';
  });

  private readonly plateOf = computed(() => new Map(this.vehicles.vehicles().map((v) => [v.id, v.license_plate])));

  private toRow(visit: WorkshopVisit): RecentVisitRow {
    return { visit, licensePlate: this.plateOf().get(visit.vehicle) ?? '', services: servicesOf(visit) };
  }

  /** Besuche kommen sortiert: laufende zuerst, dann nach Ende absteigend */
  protected readonly recentVisits = computed(() => this.visits.visits().slice(0, RECENT_VISITS).map((v) => this.toRow(v)));

  protected readonly openVisitRow = computed(() => {
    const open = this.visits.visits().find((v) => v.end_date === null);
    return open ? this.toRow(open) : null;
  });

  /** erstes Fahrzeug in der Werkstatt für „OS-ST 104 seit 02.12.“ */
  protected readonly inShop = computed(() => {
    const row = this.openVisitRow();
    return row ? { plate: row.licensePlate, since: row.visit.start_date } : null;
  });

  ngOnInit(): void {
    this.reload();
  }

  protected reload(): void {
    // Bei jedem Öffnen frisch laden – die Übersicht soll den aktuellen Stand zeigen
    void this.vehicles.load(true);
    void this.maintenance.load(true);
    void this.visits.load(true);
    void this.usage.loadActive();
  }
}
