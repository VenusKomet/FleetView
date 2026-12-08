import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { AppointmentGroupComponent } from '../ui/appointment-group';
import { ServiceTypeCardComponent } from '../ui/service-type-card';

/** Wartung & Termine: fällige Termine in drei Gruppen, daneben die Leistungsarten. Nur Fuhrparkleitung. */
@Component({
  selector: 'app-maintenance-page',
  imports: [RouterLink, TranslatePipe, AppointmentGroupComponent, ServiceTypeCardComponent],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold text-ink">{{ 'maintenance.title' | translate }}</h1>
        <p class="mt-1 text-ink-muted">{{ 'maintenance.subtitle' | translate }}</p>
      </div>
      <a routerLink="/wartung/neu"
        class="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover">
        {{ 'maintenance.plan' | translate }}
      </a>
    </div>

    <div class="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
      <div class="space-y-6">
        @if (store.loading() && !store.loaded()) {
          <p class="text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
        } @else if (store.errorKey(); as errorKey) {
          <div class="rounded-xl border border-line bg-surface px-6 py-10 text-center" role="alert">
            <p class="text-danger-ink">{{ errorKey | translate }}</p>
            <button type="button" class="mt-3 min-h-11 rounded-lg px-4 font-semibold text-primary hover:bg-canvas" (click)="store.load(true)">
              {{ 'common.actions.retry' | translate }}
            </button>
          </div>
        } @else {
          <app-appointment-group group="overdue" [items]="store.overdue()" />
          <app-appointment-group group="soon" [items]="store.dueIn30Days()" />
          <app-appointment-group group="later" [items]="store.later()" />
        }
      </div>
      @if (masterData.loaded()) {
        <app-service-type-card [serviceTypes]="masterData.serviceTypes()" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class MaintenancePage implements OnInit {
  protected readonly store = inject(MaintenanceStore);
  protected readonly masterData = inject(MasterDataStore);

  ngOnInit(): void {
    // Frisch laden: Fälligkeiten hängen vom heutigen Tag und den km-Ständen ab
    void this.store.load(true);
    void this.masterData.ensureLoaded();
  }
}
