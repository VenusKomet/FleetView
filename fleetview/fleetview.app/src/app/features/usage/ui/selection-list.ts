import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking, WorkshopVisit } from '../../../core/api/models';
import { AppointmentDue } from '../../../core/maintenance/appointment-due';
import { PeriodComponent } from '../../../shared/ui/period/period';

/** Ein ausgewählter Eintrag im Belegungsplan */
export type SelectionOption =
  | { readonly id: string; readonly kind: 'booking'; readonly booking: Booking }
  | { readonly id: string; readonly kind: 'workshop'; readonly visit: WorkshopVisit }
  | { readonly id: string; readonly kind: 'appointment'; readonly due: AppointmentDue };

/** Mehrere Einträge an einer Stelle („2×“): Liste zum Auswählen. */
@Component({
  selector: 'app-selection-list',
  imports: [TranslatePipe, PeriodComponent],
  template: `
    <h2 class="border-b border-line px-6 py-4 text-lg font-semibold text-ink">{{ 'usage.details.several' | translate }}</h2>
    <ul>
      @for (option of options(); track option.id) {
        <li class="border-b border-line last:border-b-0">
          <button type="button" class="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-x-4 px-6 py-3 text-left hover:bg-canvas"
            (click)="selected.emit(option.id)">
            @switch (option.kind) {
              @case ('booking') {
                <span class="font-semibold text-ink">
                  {{ option.booking.vehicle.license_plate }} ·
                  {{ option.booking.driver ? option.booking.driver.name : ('usage.plan.bar.occupied' | translate) }}
                </span>
                <span class="text-ink-muted"><app-period [start]="option.booking.start_at" [end]="option.booking.end_at" /></span>
              }
              @case ('workshop') {
                <span class="font-semibold text-ink">{{ 'usage.plan.bar.workshop' | translate: { workshop: option.visit.workshop.name } }}</span>
              }
              @case ('appointment') {
                <span class="font-semibold text-ink">{{ option.due.appointment.service_type.name }}</span>
              }
            }
          </button>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectionListComponent {
  readonly options = input.required<readonly SelectionOption[]>();
  readonly selected = output<string>();
}
