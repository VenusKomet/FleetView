import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';

/** „Vergangene Fahrten“: Datum, Fahrzeug, Zweck, km-Stände und gefahrene km. */
@Component({
  selector: 'app-trip-history-table',
  imports: [DatePipe, DecimalPipe, TranslatePipe],
  template: `
    <section class="rounded-xl border border-line bg-surface" aria-labelledby="trips-title">
      <h2 id="trips-title" class="border-b border-line px-6 py-4 text-xl font-semibold text-ink">{{ 'usage.myBookings.past' | translate }}</h2>
      @if (trips().length === 0) {
        <p class="px-6 py-4 text-ink-muted">{{ 'usage.myBookings.noPast' | translate }}</p>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="whitespace-nowrap border-b border-line text-xs font-semibold tracking-wider text-ink-muted uppercase">
                <th scope="col" class="px-6 py-3">{{ 'usage.myBookings.columns.date' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'usage.myBookings.columns.vehicle' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'usage.myBookings.columns.purpose' | translate }}</th>
                <th scope="col" class="px-4 py-3 text-right">{{ 'usage.myBookings.columns.km' | translate }}</th>
                <th scope="col" class="px-6 py-3 text-right">{{ 'usage.myBookings.columns.driven' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (trip of trips(); track trip.id) {
                <tr class="border-b border-line last:border-b-0">
                  <td class="px-6 py-3.5 whitespace-nowrap text-ink">{{ trip.start_at | date: 'dd.MM.yyyy' }}</td>
                  <th scope="row" class="px-4 py-3.5 font-semibold whitespace-nowrap text-ink">{{ trip.vehicle.license_plate }}</th>
                  <td class="px-4 py-3.5 text-ink">{{ trip.purpose }}</td>
                  <td class="px-4 py-3.5 text-right whitespace-nowrap text-ink">
                    @if (trip.mileage_start !== null && trip.mileage_end !== null) {
                      {{ trip.mileage_start | number }} <span aria-hidden="true">→</span><span class="sr-only">–</span> {{ trip.mileage_end | number }}
                    }
                  </td>
                  <td class="px-6 py-3.5 text-right whitespace-nowrap text-ink">
                    @if (trip.mileage_start !== null && trip.mileage_end !== null) {
                      {{ 'common.units.km' | translate: { value: (trip.mileage_end - trip.mileage_start | number) } }}
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripHistoryTableComponent {
  readonly trips = input.required<readonly Booking[]>();
}
