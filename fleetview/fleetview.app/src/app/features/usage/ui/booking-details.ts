import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Detailpanel einer Buchung im Belegungsplan. Bei fremden Buchungen (Mitarbeiter) nur Zeitraum. */
@Component({
  selector: 'app-booking-details',
  imports: [DecimalPipe, RouterLink, TranslatePipe, PeriodComponent, StatusBadgeComponent],
  template: `
    @let b = booking();
    <div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
      <div>
        <p class="text-xs font-semibold tracking-wider text-ink-muted uppercase">{{ 'usage.details.booking' | translate }}</p>
        <h2 class="text-xl font-semibold text-ink">{{ b.vehicle.license_plate }} · {{ b.vehicle.manufacturer }} {{ b.vehicle.model }}</h2>
      </div>
      <app-status-badge kind="booking" [status]="b.status" />
    </div>
    <dl class="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 px-6 py-4">
      <dt class="text-ink-muted">{{ 'usage.details.period' | translate }}</dt>
      <dd class="text-ink"><app-period [start]="b.start_at" [end]="b.end_at" /></dd>
      @if (b.driver; as driver) {
        <dt class="text-ink-muted">{{ 'usage.details.driver' | translate }}</dt>
        <dd class="text-ink">{{ driver.name }}</dd>
        <dt class="text-ink-muted">{{ 'usage.details.purpose' | translate }}</dt>
        <dd class="text-ink">{{ b.purpose }}</dd>
        @if (b.mileage_start !== null) {
          <dt class="text-ink-muted">{{ 'usage.details.mileage' | translate }}</dt>
          <dd class="text-ink">
            {{ b.mileage_start | number }}
            @if (b.mileage_end !== null) {
              → {{ b.mileage_end | number }}
              ({{ 'common.units.km' | translate: { value: (b.mileage_end - b.mileage_start | number) } }})
            }
          </dd>
        }
      }
    </dl>
    @if (!b.driver) {
      <p class="px-6 pb-4 text-ink-muted">{{ 'usage.details.occupiedHint' | translate }}</p>
    }
    <div class="flex flex-wrap gap-3 border-t border-line px-6 py-4">
      @if (canManage() && b.status === 'reserved') {
        <button type="button" class="min-h-11 rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover" (click)="edit.emit()">
          {{ 'usage.actions.edit' | translate }}
        </button>
        <button type="button" class="min-h-11 rounded-lg border border-danger-ink/40 bg-surface px-4 font-semibold text-danger-ink hover:bg-danger"
          [disabled]="busy()" (click)="cancelBooking.emit()">
          {{ 'usage.actions.cancel' | translate }}
        </button>
      }
      <a [routerLink]="['/fahrzeuge', b.vehicle.id]" class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas">
        {{ 'usage.actions.openVehicle' | translate }}
      </a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingDetailsComponent {
  readonly booking = input.required<Booking>();
  /** Fahrer selbst oder Fuhrparkleitung */
  readonly canManage = input(false);
  readonly busy = input(false);

  readonly edit = output<void>();
  readonly cancelBooking = output<void>();
}
