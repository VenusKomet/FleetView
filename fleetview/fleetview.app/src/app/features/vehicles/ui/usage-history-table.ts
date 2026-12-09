import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Reiter „Nutzung“: Buchungen des Fahrzeugs, neueste zuerst. Fremde Buchungen (Mitarbeiter) nur als „belegt“. */
@Component({
  selector: 'app-usage-history-table',
  imports: [DecimalPipe, RouterLink, TranslatePipe, PeriodComponent, StatusBadgeComponent],
  template: `
    @if (bookings().length === 0) {
      <p class="px-6 py-8 text-ink-muted">{{ 'vehicles.detail.usage.empty' | translate }}</p>
    } @else {
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="whitespace-nowrap border-b border-line text-xs font-semibold tracking-wider text-ink-muted uppercase">
              <th scope="col" class="px-6 py-3">{{ 'vehicles.detail.usage.period' | translate }}</th>
              <th scope="col" class="px-4 py-3">{{ 'vehicles.detail.usage.driver' | translate }}</th>
              <th scope="col" class="px-4 py-3">{{ 'vehicles.detail.usage.purpose' | translate }}</th>
              <th scope="col" class="px-4 py-3 text-right">{{ 'vehicles.detail.usage.driven' | translate }}</th>
              <th scope="col" class="px-6 py-3">{{ 'vehicles.detail.usage.status' | translate }}</th>
            </tr>
          </thead>
          <tbody>
            @for (b of bookings(); track b.id) {
              <tr class="border-b border-line last:border-b-0">
                <td class="px-6 py-3.5 whitespace-nowrap text-ink"><app-period [start]="b.start_at" [end]="b.end_at" /></td>
                @if (b.driver; as driver) {
                  <td class="px-4 py-3.5 text-ink">{{ driver.name }}</td>
                  <td class="px-4 py-3.5 text-ink">{{ b.purpose }}</td>
                } @else {
                  <td class="px-4 py-3.5 text-ink-muted" colspan="2">{{ 'usage.plan.bar.occupied' | translate }}</td>
                }
                <td class="px-4 py-3.5 text-right whitespace-nowrap text-ink">
                  @if (b.mileage_start !== null && b.mileage_end !== null) {
                    {{ 'common.units.km' | translate: { value: (b.mileage_end - b.mileage_start | number) } }}
                  }
                </td>
                <td class="px-6 py-3.5"><app-status-badge kind="booking" [status]="b.status" /></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
    <div class="border-t border-line px-6 py-4">
      <a routerLink="/belegung" [queryParams]="{ buchen: 'neu', fahrzeug: vehicleId() }"
        class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas">
        {{ 'usage.actions.book' | translate }}
      </a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsageHistoryTableComponent {
  readonly bookings = input.required<readonly Booking[]>();
  readonly vehicleId = input.required<number>();
}
