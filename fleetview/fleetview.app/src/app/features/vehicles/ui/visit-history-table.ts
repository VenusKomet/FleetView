import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { WorkshopVisit } from '../../../core/api/models';

/** Tab „Werkstatthistorie“: Besuche, der laufende hervorgehoben und oben. */
@Component({
  selector: 'app-visit-history-table',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, TranslatePipe],
  template: `
    @if (visits().length === 0) {
      <p class="px-6 py-8 text-ink-muted">{{ 'vehicles.detail.history.empty' | translate }}</p>
    } @else {
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="whitespace-nowrap border-b border-line text-xs font-semibold tracking-wider text-ink-muted uppercase">
              <th scope="col" class="px-6 py-3">{{ 'vehicles.detail.history.period' | translate }}</th>
              <th scope="col" class="px-4 py-3">{{ 'vehicles.detail.history.workshop' | translate }}</th>
              <th scope="col" class="px-4 py-3 text-right">{{ 'vehicles.detail.history.km' | translate }}</th>
              <th scope="col" class="px-4 py-3">{{ 'vehicles.detail.history.items' | translate }}</th>
              <th scope="col" class="px-6 py-3 text-right">{{ 'vehicles.detail.history.cost' | translate }}</th>
            </tr>
          </thead>
          <tbody>
            @for (visit of visits(); track visit.id) {
              @let open = visit.end_date === null;
              <tr class="border-b border-line last:border-b-0" [class.bg-status-shop]="open">
                <td class="px-6 py-3.5 whitespace-nowrap text-ink">
                  @if (open) {
                    {{ 'vehicles.detail.history.since' | translate: { date: (visit.start_date | date: 'dd.MM.yyyy') } }}
                  } @else if (visit.end_date === visit.start_date) {
                    {{ visit.start_date | date: 'dd.MM.yyyy' }}
                  } @else {
                    {{ visit.start_date | date: 'dd.MM.' }}–{{ visit.end_date | date: 'dd.MM.yyyy' }}
                  }
                </td>
                <td class="px-4 py-3.5 text-ink">{{ visit.workshop.name }}</td>
                <td class="px-4 py-3.5 text-right text-ink">{{ visit.mileage | number }}</td>
                <td class="px-4 py-3.5 text-ink">
                  {{ itemSummary(visit) }}
                  @if (open && canEdit()) {
                    <button type="button" class="ml-2 font-semibold text-primary hover:underline" (click)="openVisit.emit()">
                      {{ 'vehicles.detail.history.continue' | translate }}
                    </button>
                  }
                </td>
                <td class="px-6 py-3.5 text-right whitespace-nowrap text-ink">{{ visit.total_cost | currency: 'EUR' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisitHistoryTableComponent {
  readonly visits = input.required<readonly WorkshopVisit[]>();
  readonly canEdit = input(false);
  readonly openVisit = output<void>();

  /** „Inspektion, Ölwechsel“ – Leistungsarten ohne Doppelte */
  protected itemSummary(visit: WorkshopVisit): string {
    return [...new Set((visit.items ?? []).map((item) => item.service_type.name))].join(', ');
  }
}
