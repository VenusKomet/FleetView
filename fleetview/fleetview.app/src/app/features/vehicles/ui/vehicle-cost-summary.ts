import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CostSummary } from '../../../core/maintenance/workshop-visit-rules';

/** Karte „Werkstattkosten“ neben den Stammdaten. */
@Component({
  selector: 'app-vehicle-cost-summary',
  imports: [CurrencyPipe, TranslatePipe],
  template: `
    <section class="rounded-xl border border-line bg-surface p-6 md:p-8" aria-labelledby="vehicle-costs-title">
      <h2 id="vehicle-costs-title" class="text-xl font-semibold text-ink">{{ 'vehicles.detail.costs.title' | translate }}</h2>
      <dl class="mt-5 space-y-5">
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.detail.costs.thisYear' | translate: { year: year() } }}</dt>
          <dd class="mt-0.5 text-3xl font-semibold text-ink">{{ costs().thisYear | currency: 'EUR' }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.detail.costs.total' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ costs().total | currency: 'EUR' }}</dd>
        </div>
        <div>
          <dt class="text-sm text-ink-muted">{{ 'vehicles.detail.costs.visits' | translate }}</dt>
          <dd class="mt-0.5 text-lg text-ink">{{ costs().visitCount }}</dd>
        </div>
      </dl>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleCostSummaryComponent {
  readonly costs = input.required<CostSummary>();
  readonly year = input.required<number>();
}
