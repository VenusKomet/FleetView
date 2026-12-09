import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { WorkshopVisit } from '../../../core/api/models';

export interface RecentVisitRow {
  readonly visit: WorkshopVisit;
  readonly licensePlate: string;
  /** Leistungen kurz, z. B. „HU, Bremsen vorn“ */
  readonly services: string;
}

/** Letzte Werkstattbesuche, laufender Besuch zuerst. */
@Component({
  selector: 'app-recent-visits-table',
  imports: [CurrencyPipe, DatePipe, RouterLink, TranslatePipe],
  template: `
    <section class="rounded-xl border border-line bg-surface" aria-labelledby="recent-visits-title">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="recent-visits-title" class="text-lg font-semibold text-ink">{{ 'dashboard.visits.title' | translate }}</h2>
        @if (openRow(); as open) {
          <a [routerLink]="['/fahrzeuge', open.visit.vehicle]" [queryParams]="{ tab: 'historie', werkstatt: 'offen' }"
            class="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
            {{ 'dashboard.visits.openVisit' | translate: { plate: open.licensePlate } }}
          </a>
        }
      </div>
      @if (rows().length === 0) {
        <p class="px-6 py-8 text-ink-muted">{{ 'dashboard.visits.empty' | translate }}</p>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-line text-xs font-semibold tracking-wider whitespace-nowrap text-ink-muted uppercase">
                <th scope="col" class="px-6 py-3">{{ 'dashboard.visits.period' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'dashboard.visits.vehicle' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'dashboard.visits.workshop' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'dashboard.visits.services' | translate }}</th>
                <th scope="col" class="px-6 py-3 text-right">{{ 'dashboard.visits.cost' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.visit.id) {
                <tr class="border-b border-line last:border-b-0">
                  <td class="px-6 py-3.5 whitespace-nowrap text-ink">
                    @if (row.visit.end_date === null) {
                      {{ 'dashboard.visits.since' | translate: { date: (row.visit.start_date | date: 'dd.MM.yyyy') } }}
                    } @else {
                      {{ row.visit.end_date | date: 'dd.MM.yyyy' }}
                    }
                  </td>
                  <td class="px-4 py-3.5 whitespace-nowrap">
                    <a [routerLink]="['/fahrzeuge', row.visit.vehicle]" [queryParams]="{ tab: 'historie' }" class="font-semibold text-ink hover:underline">
                      {{ row.licensePlate }}
                    </a>
                  </td>
                  <td class="px-4 py-3.5 text-ink">{{ row.visit.workshop.name }}</td>
                  <td class="px-4 py-3.5 text-ink">{{ row.services }}</td>
                  <td class="px-6 py-3.5 text-right whitespace-nowrap text-ink">
                    @if (row.visit.end_date === null) {
                      {{ 'dashboard.visits.costOpen' | translate }}
                    } @else {
                      {{ row.visit.total_cost | currency: 'EUR' }}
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
export class RecentVisitsTableComponent {
  readonly rows = input.required<readonly RecentVisitRow[]>();
  readonly openRow = input<RecentVisitRow | null>(null);
}
