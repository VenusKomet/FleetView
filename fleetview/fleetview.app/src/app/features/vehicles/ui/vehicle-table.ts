import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Vehicle } from '../../../core/api/models';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Fahrzeugtabelle. Spalten „Nächster Termin“ und „Aktuell bei“ kommen mit Wartung und Nutzung dazu. */
@Component({
  selector: 'app-vehicle-table',
  imports: [DecimalPipe, RouterLink, TranslatePipe, StatusBadgeComponent],
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-left">
        <thead>
          <tr class="border-b border-line text-xs font-semibold tracking-wider text-ink-muted uppercase">
            <th scope="col" class="px-6 py-3">{{ 'vehicles.list.columns.licensePlate' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.vehicle' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.type' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.status' | translate }}</th>
            <th scope="col" class="px-6 py-3 text-right">{{ 'vehicles.list.columns.mileage' | translate }}</th>
          </tr>
        </thead>
        <tbody>
          @for (vehicle of vehicles(); track vehicle.id) {
            <tr class="border-b border-line last:border-b-0 hover:bg-canvas">
              <td class="px-6 py-3.5">
                <a [routerLink]="['/fahrzeuge', vehicle.id]" class="font-semibold whitespace-nowrap text-primary hover:underline">
                  {{ vehicle.license_plate }}
                </a>
              </td>
              <td class="px-4 py-3.5 text-ink">{{ vehicle.manufacturer.name }} {{ vehicle.model.name }}</td>
              <td class="px-4 py-3.5 text-ink">{{ vehicle.vehicle_type.name }}</td>
              <td class="px-4 py-3.5"><app-status-badge [status]="vehicle.status" /></td>
              <td class="px-6 py-3.5 text-right text-ink">{{ vehicle.mileage | number }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleTableComponent {
  readonly vehicles = input.required<readonly Vehicle[]>();
}
