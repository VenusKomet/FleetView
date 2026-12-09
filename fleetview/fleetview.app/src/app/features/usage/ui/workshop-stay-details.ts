import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Vehicle, Workshop, WorkshopVisit } from '../../../core/api/models';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Detailpanel eines Werkstattaufenthalts im Belegungsplan. Positionen und Kosten nur für die Fuhrparkleitung. */
@Component({
  selector: 'app-workshop-stay-details',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink, TranslatePipe, PeriodComponent, StatusBadgeComponent],
  template: `
    @let v = visit();
    <div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
      <div>
        <p class="text-xs font-semibold tracking-wider text-ink-muted uppercase">{{ 'usage.details.workshopStay' | translate }}</p>
        <h2 class="text-xl font-semibold text-ink">
          {{ vehicle()?.license_plate }} · {{ vehicle()?.manufacturer?.name }} {{ vehicle()?.model?.name }}
        </h2>
      </div>
      @if (v.end_date === null) {
        <app-status-badge status="in_shop" />
      }
    </div>
    <dl class="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 px-6 py-4">
      <dt class="text-ink-muted">{{ 'usage.details.workshop' | translate }}</dt>
      <dd class="text-ink">
        <span class="font-semibold">{{ v.workshop.name }}</span>
        @if (workshop(); as w) {
          <br />
          <span>
            @if (w.street) {
              {{ w.street }} {{ w.house_number }},
            }
            {{ w.postal_code }} {{ w.city }}
            @if (w.phone) {
              <span aria-hidden="true"> · </span>{{ w.phone }}
            }
          </span>
        }
      </dd>
      <dt class="text-ink-muted">{{ 'usage.details.period' | translate }}</dt>
      <dd class="text-ink">
        @if (v.end_date) {
          <app-period [start]="v.start_date" [end]="v.end_date" [withTime]="false" />
        } @else {
          {{ 'usage.details.since' | translate: { date: (v.start_date | date: 'dd.MM.yyyy') } }}
        }
      </dd>
      <dt class="text-ink-muted">{{ 'usage.details.mileage' | translate }}</dt>
      <dd class="text-ink">{{ v.mileage | number }}</dd>
      @if (v.completed_appointments.length > 0) {
        <dt class="text-ink-muted">{{ 'usage.details.completed' | translate }}</dt>
        <dd class="text-ink">
          @for (a of v.completed_appointments; track a.id) {
            <span class="block">{{ a.service_type.name }}</span>
          }
        </dd>
      }
    </dl>

    @if (showCosts() && (v.items ?? []).length > 0) {
      <ul class="mx-6 border-t border-line">
        @for (item of v.items; track $index) {
          <li class="flex justify-between gap-4 border-b border-line py-2.5">
            <span class="text-ink">{{ item.description || item.service_type.name }}</span>
            <span class="text-ink">{{ item.cost | currency: 'EUR' }}</span>
          </li>
        }
        <li class="flex justify-between gap-4 py-2.5 font-semibold text-ink">
          <span>{{ (v.end_date ? 'usage.details.total' : 'usage.details.totalSoFar') | translate }}</span>
          <span>{{ v.total_cost | currency: 'EUR' }}</span>
        </li>
      </ul>
    }

    <div class="flex flex-wrap gap-3 border-t border-line px-6 py-4">
      @if (canManage() && v.end_date === null) {
        <a [routerLink]="['/fahrzeuge', v.vehicle]" [queryParams]="{ tab: 'historie', werkstatt: 'offen' }"
          class="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover">
          {{ 'usage.actions.completeVisit' | translate }}
        </a>
      }
      <a [routerLink]="['/fahrzeuge', v.vehicle]" [queryParams]="{ tab: 'historie' }"
        class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas">
        {{ 'usage.actions.openVehicle' | translate }}
      </a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopStayDetailsComponent {
  readonly visit = input.required<WorkshopVisit>();
  readonly vehicle = input<Vehicle | null>(null);
  /** Anschrift und Telefon aus den Stammdaten */
  readonly workshop = input<Workshop | null>(null);
  readonly canManage = input(false);
  readonly showCosts = input(false);
}
