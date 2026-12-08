import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { IconComponent } from '../../../shared/ui/icon/icon';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { VehicleFactsComponent } from '../ui/vehicle-facts';
import { VehicleHeaderComponent } from '../ui/vehicle-header';

/** Fahrzeugdetail: Stammdaten. Tabs (Werkstatthistorie, Termine, Nutzung) und Kosten folgen in Schritt 3–5. */
@Component({
  selector: 'app-vehicle-detail-page',
  imports: [DatePipe, RouterLink, TranslatePipe, IconComponent, VehicleFactsComponent, VehicleHeaderComponent],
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
            <a
              [routerLink]="['/fahrzeuge', vehicle.id, 'bearbeiten']"
              class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas"
            >
              {{ 'vehicles.detail.edit' | translate }}
            </a>
          }
        </app-vehicle-header>
      </div>

      @if (vehicle.blocked_reason) {
        <div role="alert" class="mt-6 flex items-start gap-3 rounded-xl bg-danger px-5 py-4 text-danger-ink">
          <app-icon name="lock" class="mt-0.5" />
          <p><strong>{{ 'vehicles.detail.blocked' | translate }}</strong> {{ vehicle.blocked_reason }}</p>
        </div>
      }
      @if (vehicle.status === 'decommissioned') {
        <div class="mt-6 rounded-xl bg-status-off px-5 py-4 text-status-off-ink">
          {{ 'vehicles.detail.decommissioned' | translate: { date: (vehicle.decommissioned_at | date: 'dd.MM.yyyy') } }}
        </div>
      }

      <div class="mt-6 max-w-4xl">
        <app-vehicle-facts [vehicle]="vehicle" />
      </div>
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

  protected readonly store = inject(VehiclesStore);
  protected readonly auth = inject(AuthStore);

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => void this.store.select(id));
    });
  }
}
