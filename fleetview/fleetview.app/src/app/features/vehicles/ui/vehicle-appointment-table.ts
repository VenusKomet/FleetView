import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentDue } from '../../../core/maintenance/appointment-due';
import { DueTextComponent } from '../../../shared/ui/due-text/due-text';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Tab „Termine“: offene Termine des Fahrzeugs, dringendste zuerst. */
@Component({
  selector: 'app-vehicle-appointment-table',
  imports: [RouterLink, TranslatePipe, DueTextComponent, StatusBadgeComponent],
  template: `
    @if (vehicleId(); as id) {
      @if (canEdit()) {
        <div class="flex justify-end border-b border-line px-6 py-3">
          <a routerLink="/wartung/neu" [queryParams]="{ fahrzeug: id }"
            class="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold text-ink hover:bg-canvas">
            {{ 'maintenance.plan' | translate }}
          </a>
        </div>
      }
    }
    @if (items().length === 0) {
      <p class="px-6 py-8 text-ink-muted">{{ 'vehicles.detail.appointments.empty' | translate }}</p>
    } @else {
      <ul>
        @for (item of items(); track item.appointment.id) {
          @let a = item.appointment;
          <li class="grid items-center gap-x-4 gap-y-2 border-b border-line px-6 py-3.5 last:border-b-0 sm:grid-cols-[1fr_9rem_5.5rem_auto]">
            <span class="font-semibold text-ink">{{ a.service_type.name }}</span>
            <app-due-text [due]="item" />
            <app-status-badge class="sm:justify-self-end" kind="appointment" [status]="a.status ?? 'open'" />
            @if (canEdit()) {
              <a [routerLink]="['/wartung', a.id, 'bearbeiten']"
                class="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-4 font-semibold text-ink hover:bg-canvas"
                [attr.aria-label]="'maintenance.list.editFor' | translate: { plate: a.vehicle.license_plate, service: a.service_type.name }">
                {{ 'common.actions.edit' | translate }}
              </a>
            }
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleAppointmentTableComponent {
  readonly items = input.required<readonly AppointmentDue[]>();
  readonly vehicleId = input<number | null>(null);
  readonly canEdit = input(false);
}
