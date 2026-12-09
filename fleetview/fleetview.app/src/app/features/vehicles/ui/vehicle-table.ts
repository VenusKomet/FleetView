import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Vehicle } from '../../../core/api/models';
import { AppointmentDue } from '../../../core/maintenance/appointment-due';
import { DueTextComponent } from '../../../shared/ui/due-text/due-text';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Fahrzeugtabelle wie im Entwurf; „Aktuell bei“ zeigt Fahrer (oder „belegt“), Werkstatt oder Ausmusterung. */
@Component({
  selector: 'app-vehicle-table',
  imports: [DatePipe, DecimalPipe, RouterLink, TranslatePipe, DueTextComponent, StatusBadgeComponent],
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-left">
        <thead>
          <tr class="border-b border-line text-xs font-semibold tracking-wider whitespace-nowrap text-ink-muted uppercase">
            <th scope="col" class="px-6 py-3">{{ 'vehicles.list.columns.licensePlate' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.vehicle' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.type' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.status' | translate }}</th>
            <th scope="col" class="px-4 py-3 text-right">{{ 'vehicles.list.columns.mileage' | translate }}</th>
            <th scope="col" class="px-4 py-3">{{ 'vehicles.list.columns.nextAppointment' | translate }}</th>
            <th scope="col" class="px-6 py-3">{{ 'vehicles.list.columns.holder' | translate }}</th>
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
              <td class="px-4 py-3.5 whitespace-nowrap text-ink">{{ vehicle.manufacturer.name }} {{ vehicle.model.name }}</td>
              <td class="px-4 py-3.5 text-ink">{{ vehicle.vehicle_type.name }}</td>
              <td class="px-4 py-3.5"><app-status-badge [status]="vehicle.status" /></td>
              <td class="px-4 py-3.5 text-right text-ink">{{ vehicle.mileage | number }}</td>
              <td class="px-4 py-3.5 whitespace-nowrap">
                @if (nextAppointments().get(vehicle.id); as next) {
                  <app-due-text [due]="next" [label]="next.appointment.service_type.name" />
                } @else {
                  <span class="text-ink-muted">{{ 'common.empty' | translate }}</span>
                }
              </td>
              <td class="px-6 py-3.5 whitespace-nowrap text-ink">
                @if (vehicle.current_holder; as holder) {
                  @if (holder.name) {
                    {{ holder.name }}
                  } @else {
                    <span class="text-ink-muted">{{ 'vehicles.list.holder.occupied' | translate }}</span>
                  }
                } @else if (vehicle.decommissioned_at) {
                  {{ 'vehicles.list.holder.decommissioned' | translate: { date: (vehicle.decommissioned_at | date: 'dd.MM.yyyy') } }}
                } @else {
                  <span class="text-ink-muted">{{ 'common.empty' | translate }}</span>
                }
              </td>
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
  /** dringendster offener Termin je Fahrzeug-ID */
  readonly nextAppointments = input<ReadonlyMap<number, AppointmentDue>>(new Map());
}
