import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentDue, relativeDue } from '../../../core/maintenance/appointment-due';

/** Fällige Termine der nächsten 30 Tage (inkl. überfälliger) mit Abstand als Pille. */
@Component({
  selector: 'app-due-appointment-list',
  imports: [DatePipe, DecimalPipe, RouterLink, TranslatePipe],
  template: `
    <section class="h-full rounded-xl border border-line bg-surface" aria-labelledby="due-list-title">
      <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="due-list-title" class="text-lg font-semibold text-ink">{{ 'dashboard.due.title' | translate }}</h2>
        <a routerLink="/wartung" class="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
          {{ 'dashboard.due.all' | translate }}
        </a>
      </div>
      @if (items().length === 0) {
        <p class="px-6 py-8 text-ink-muted">{{ 'dashboard.due.empty' | translate }}</p>
      } @else {
        <ul>
          @for (d of items(); track d.appointment.id) {
            @let a = d.appointment;
            @let rel = relative(d);
            <li class="flex items-center justify-between gap-4 border-b border-line px-6 py-3.5 last:border-b-0">
              <div class="min-w-0">
                <a [routerLink]="['/fahrzeuge', a.vehicle.id]" [queryParams]="{ tab: 'termine' }" class="font-semibold text-ink hover:underline">
                  {{ 'dashboard.due.item' | translate: { plate: a.vehicle.license_plate, service: a.service_type.name } }}
                </a>
                <p class="text-ink-muted">
                  @if (d.by === 'km') {
                    {{ 'dashboard.due.atKm' | translate: { model: a.vehicle.manufacturer + ' ' + a.vehicle.model, km: (a.due_mileage | number) } }}
                  } @else {
                    {{ 'dashboard.due.atDate' | translate: { model: a.vehicle.manufacturer + ' ' + a.vehicle.model, date: (a.due_date | date: 'dd.MM.yyyy') } }}
                  }
                </p>
              </div>
              <span class="shrink-0 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap"
                [class]="d.group === 'overdue' ? 'bg-danger text-danger-ink' : 'bg-status-shop text-status-shop-ink'">
                {{ rel.key | translate: { count: rel.count | number } }}
              </span>
            </li>
          }
        </ul>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DueAppointmentListComponent {
  readonly items = input.required<readonly AppointmentDue[]>();

  protected readonly relative = relativeDue;
}
