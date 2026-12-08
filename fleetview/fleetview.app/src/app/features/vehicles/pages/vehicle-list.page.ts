import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { VehicleTableComponent } from '../ui/vehicle-table';

@Component({
  selector: 'app-vehicle-list-page',
  imports: [RouterLink, TranslatePipe, VehicleTableComponent],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold text-ink">{{ 'vehicles.list.title' | translate }}</h1>
        <p class="mt-1 text-ink-muted">{{ 'vehicles.list.subtitle' | translate }}</p>
      </div>
      @if (auth.isFleetManager()) {
        <a
          routerLink="/fahrzeuge/neu"
          class="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover"
        >
          {{ 'vehicles.list.create' | translate }}
        </a>
      }
    </div>

    <section class="mt-6 rounded-xl border border-line bg-surface">
      @if (store.loading() && !store.loaded()) {
        <p class="px-6 py-10 text-center text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
      } @else if (store.errorKey(); as errorKey) {
        <div class="px-6 py-10 text-center" role="alert">
          <p class="text-danger-ink">{{ errorKey | translate }}</p>
          <button type="button" class="mt-3 min-h-11 rounded-lg px-4 font-semibold text-primary hover:bg-canvas" (click)="store.load(true)">
            {{ 'common.actions.retry' | translate }}
          </button>
        </div>
      } @else if (store.sorted().length === 0) {
        <p class="px-6 py-10 text-center text-ink-muted">{{ 'vehicles.list.empty' | translate }}</p>
      } @else {
        <div class="flex flex-wrap justify-between gap-2 border-b border-line px-6 py-3.5 text-sm text-ink-muted">
          <span>{{ 'vehicles.list.count' | translate: { shown: store.sorted().length, total: store.vehicles().length } }}</span>
          <span>{{ 'vehicles.list.sortedBy' | translate }}</span>
        </div>
        <app-vehicle-table [vehicles]="store.sorted()" [nextAppointments]="maintenance.nextByVehicle()" />
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class VehicleListPage implements OnInit {
  protected readonly store = inject(VehiclesStore);
  protected readonly auth = inject(AuthStore);
  protected readonly maintenance = inject(MaintenanceStore);

  ngOnInit(): void {
    // Bei jedem Öffnen frisch laden – der Status kann sich inzwischen geändert haben
    void this.store.load(true);
    void this.maintenance.load(true);
  }
}
