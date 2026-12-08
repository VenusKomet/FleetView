import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentDue, DueGroup } from '../../../core/maintenance/appointment-due';
import { DueTextComponent } from '../../../shared/ui/due-text/due-text';
import { ServiceIntervalComponent } from '../../../shared/ui/service-interval/service-interval';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

const DOT_CLASSES: Record<DueGroup, string> = {
  overdue: 'bg-danger-ink',
  soon: 'bg-status-shop-ink',
  later: 'bg-ink-muted',
};

/** Eine Gruppe der Terminliste: überfällig, nächste 30 Tage oder später. */
@Component({
  selector: 'app-appointment-group',
  imports: [RouterLink, TranslatePipe, DueTextComponent, ServiceIntervalComponent, StatusBadgeComponent],
  template: `
    <section class="@container rounded-xl border border-line bg-surface" [attr.aria-labelledby]="'group-' + group()">
      <h2 [id]="'group-' + group()" class="flex items-center gap-3 border-b border-line px-6 py-4 text-xl font-semibold text-ink">
        <span class="size-3 shrink-0 rounded-sm" [class]="dotClass()" aria-hidden="true"></span>
        {{ 'maintenance.groups.' + group() | translate }}
        <span class="shrink-0 rounded-full bg-canvas px-2.5 text-base font-medium text-ink-muted">{{ items().length }}</span>
      </h2>
      @if (items().length === 0) {
        <p class="px-6 py-4 text-ink-muted">{{ 'maintenance.groups.empty' | translate }}</p>
      } @else {
        <ul>
          @for (item of items(); track item.appointment.id) {
            @let a = item.appointment;
            <li class="grid grid-cols-1 items-center gap-x-4 gap-y-2 border-b border-line px-6 py-4 last:border-b-0 @lg:grid-cols-[1fr_9rem_6.5rem] @4xl:grid-cols-[1fr_9rem_6.5rem_auto]">
              <div class="min-w-0">
                <p class="font-semibold text-ink">
                  <a [routerLink]="['/fahrzeuge', a.vehicle.id]" class="hover:underline">{{ a.vehicle.license_plate }}</a>
                  · {{ a.service_type.name }}
                </p>
                <p class="text-ink-muted">
                  {{ a.vehicle.manufacturer }} {{ a.vehicle.model }} ·
                  <app-service-interval [months]="a.service_type.interval_months" [km]="a.service_type.interval_km" [prefix]="true" />
                </p>
              </div>
              <app-due-text [due]="item" />
              <!-- Steht das Fahrzeug in der Werkstatt, ist das wichtiger als offen/geplant -->
              @if (a.vehicle.status === 'in_shop') {
                <app-status-badge class="@lg:justify-self-end" status="in_shop" />
              } @else {
                <app-status-badge class="@lg:justify-self-end" kind="appointment" [status]="a.status ?? 'open'" />
              }
              <div class="flex flex-wrap gap-2 @lg:col-span-3 @lg:justify-end @4xl:col-span-1">
                <a [routerLink]="['/fahrzeuge', a.vehicle.id]" [queryParams]="{ tab: 'historie', werkstatt: 'offen', termin: a.id }"
                  class="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover"
                  [attr.aria-label]="'maintenance.list.recordVisitFor' | translate: { plate: a.vehicle.license_plate, service: a.service_type.name }">
                  {{ 'maintenance.list.recordVisit' | translate }}
                </a>
                <a [routerLink]="['/wartung', a.id, 'bearbeiten']"
                  class="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-4 font-semibold text-ink hover:bg-canvas"
                  [attr.aria-label]="'maintenance.list.editFor' | translate: { plate: a.vehicle.license_plate, service: a.service_type.name }">
                  {{ 'common.actions.edit' | translate }}
                </a>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentGroupComponent {
  readonly group = input.required<DueGroup>();
  readonly items = input.required<readonly AppointmentDue[]>();

  protected dotClass(): string {
    return DOT_CLASSES[this.group()];
  }
}
