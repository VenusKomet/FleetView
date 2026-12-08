import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { ServiceType } from '../../../core/api/models';
import { ServiceIntervalComponent } from '../../../shared/ui/service-interval/service-interval';

/** Karte „Leistungsarten & Intervalle“ neben der Terminliste (nur lesen; gepflegt wird in den Einstellungen). */
@Component({
  selector: 'app-service-type-card',
  imports: [RouterLink, TranslatePipe, ServiceIntervalComponent],
  template: `
    <section class="rounded-xl border border-line bg-surface" aria-labelledby="service-types-title">
      <div class="border-b border-line px-6 py-4">
        <h2 id="service-types-title" class="text-xl font-semibold text-ink">{{ 'maintenance.serviceTypes.title' | translate }}</h2>
        <p class="text-ink-muted">{{ 'maintenance.serviceTypes.subtitle' | translate }}</p>
      </div>
      <ul>
        @for (type of serviceTypes(); track type.id) {
          <li class="flex justify-between gap-4 border-b border-line px-6 py-3.5">
            <span class="text-ink">{{ type.name }}</span>
            <app-service-interval class="text-right text-ink-muted" [months]="type.interval_months" [km]="type.interval_km" />
          </li>
        }
      </ul>
      <div class="px-6 py-4">
        <a routerLink="/einstellungen" [queryParams]="{ tab: 'leistungsarten' }"
          class="inline-flex min-h-11 items-center rounded-lg border border-line px-4 font-semibold text-ink hover:bg-canvas">
          {{ 'maintenance.serviceTypes.create' | translate }}
        </a>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceTypeCardComponent {
  readonly serviceTypes = input.required<readonly ServiceType[]>();
}
