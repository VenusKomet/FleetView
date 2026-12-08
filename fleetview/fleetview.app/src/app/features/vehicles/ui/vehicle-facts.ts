import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Vehicle } from '../../../core/api/models';

/** Karte „Stammdaten“ im Fahrzeugdetail. */
@Component({
  selector: 'app-vehicle-facts',
  imports: [DatePipe, DecimalPipe, TranslatePipe],
  template: `
    <section class="rounded-xl border border-line bg-surface p-6 md:p-8" aria-labelledby="vehicle-facts-title">
      <h2 id="vehicle-facts-title" class="text-xl font-semibold text-ink">{{ 'vehicles.detail.facts.title' | translate }}</h2>
      <dl class="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.licensePlate' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ vehicle().license_plate }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.vin' | translate }}</dt>
          <dd class="mt-0.5 text-lg break-all text-ink">{{ vehicle().vin }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.manufacturer' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ vehicle().manufacturer.name }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.model' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ vehicle().model.name }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.vehicleType' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ vehicle().vehicle_type.name }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.yearOfManufacture' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ vehicle().year_of_manufacture }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.mileage' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ 'common.units.km' | translate: { value: (vehicle().mileage | number) } }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.fields.decommissionedAt' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">
            {{ vehicle().decommissioned_at ? (vehicle().decommissioned_at | date: 'dd.MM.yyyy') : ('common.empty' | translate) }}
          </dd>
        </div>
      </dl>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleFactsComponent {
  readonly vehicle = input.required<Vehicle>();
}
