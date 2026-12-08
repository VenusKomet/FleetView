import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Vehicle } from '../../../core/api/models';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Kopf der Detailseite: Kennzeichen, Status, Modell · Typ. Aktionen (z. B. Bearbeiten) kommen per ng-content. */
@Component({
  selector: 'app-vehicle-header',
  imports: [StatusBadgeComponent],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 class="text-4xl font-bold text-ink">{{ vehicle().license_plate }}</h1>
        <app-status-badge [status]="vehicle().status" />
        <span class="text-lg text-ink-muted">
          {{ vehicle().manufacturer.name }} {{ vehicle().model.name }}<span aria-hidden="true"> · </span>{{ vehicle().vehicle_type.name }}
        </span>
      </div>
      <div class="flex gap-2"><ng-content /></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleHeaderComponent {
  readonly vehicle = input.required<Vehicle>();
}
