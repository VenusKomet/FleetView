import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** „Weitere Buchungen“: reservierte eigene Buchungen nach der nächsten, mit Ändern und Stornieren. */
@Component({
  selector: 'app-upcoming-booking-list',
  imports: [TranslatePipe, PeriodComponent, StatusBadgeComponent],
  template: `
    <section class="rounded-xl border border-line bg-surface" aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" class="border-b border-line px-6 py-4 text-xl font-semibold text-ink">{{ 'usage.myBookings.upcoming' | translate }}</h2>
      @if (bookings().length === 0) {
        <p class="px-6 py-4 text-ink-muted">{{ 'usage.myBookings.noUpcoming' | translate }}</p>
      }
      <ul>
        @for (b of bookings(); track b.id) {
          <li class="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-6 py-4 last:border-b-0">
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-ink">{{ b.vehicle.license_plate }} · {{ b.vehicle.manufacturer }} {{ b.vehicle.model }}</p>
              <p class="text-ink-muted"><app-period [start]="b.start_at" [end]="b.end_at" [withTime]="false" /> · {{ b.purpose }}</p>
            </div>
            <app-status-badge kind="booking" [status]="b.status" />
            <div class="flex gap-2">
              <button type="button" class="min-h-11 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas"
                [attr.aria-label]="'usage.myBookings.editFor' | translate: { plate: b.vehicle.license_plate }" (click)="edit.emit(b.id)">
                {{ 'usage.actions.edit' | translate }}
              </button>
              <button type="button" [disabled]="busy()" class="min-h-11 rounded-lg border border-danger-ink/40 bg-surface px-4 font-semibold text-danger-ink hover:bg-danger"
                [attr.aria-label]="'usage.myBookings.cancelFor' | translate: { plate: b.vehicle.license_plate }" (click)="cancelBooking.emit(b.id)">
                {{ 'usage.actions.cancel' | translate }}
              </button>
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpcomingBookingListComponent {
  readonly bookings = input.required<readonly Booking[]>();
  readonly busy = input(false);
  readonly edit = output<number>();
  readonly cancelBooking = output<number>();
}
