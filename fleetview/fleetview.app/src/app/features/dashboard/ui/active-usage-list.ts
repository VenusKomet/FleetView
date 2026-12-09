import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';

/** Laufende Fahrten: Fahrer, Fahrzeug, Zweck und bis wann. Nur für die Fuhrparkleitung. */
@Component({
  selector: 'app-active-usage-list',
  imports: [DatePipe, RouterLink, TranslatePipe],
  template: `
    <section class="h-full rounded-xl border border-line bg-surface" aria-labelledby="active-usage-title">
      <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="active-usage-title" class="text-lg font-semibold text-ink">{{ 'dashboard.usage.title' | translate }}</h2>
        <a routerLink="/belegung" class="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
          {{ 'dashboard.usage.plan' | translate }}
        </a>
      </div>
      @if (bookings().length === 0) {
        <p class="px-6 py-8 text-ink-muted">{{ 'dashboard.usage.empty' | translate }}</p>
      } @else {
        <ul>
          @for (b of bookings(); track b.id) {
            @let end = endState(b);
            <li class="flex items-center gap-4 border-b border-line px-6 py-3.5 last:border-b-0">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-status-use text-sm font-semibold text-status-use-ink" aria-hidden="true">
                {{ initials(b) }}
              </span>
              <div class="min-w-0 flex-1">
                <a routerLink="/belegung" [queryParams]="{ auswahl: 'buchung-' + b.id, monat: b.start_at.slice(0, 7) }" class="font-semibold text-ink hover:underline">
                  {{ 'dashboard.usage.item' | translate: { driver: shortName(b), plate: b.vehicle.license_plate } }}
                </a>
                <p class="truncate text-ink-muted">{{ b.purpose }}</p>
              </div>
              <span class="shrink-0 whitespace-nowrap" [class]="end === 'overdue' ? 'font-semibold text-danger-ink' : 'text-ink'">
                @switch (end) {
                  @case ('overdue') { {{ 'dashboard.usage.overdue' | translate }} }
                  @case ('today') { {{ 'dashboard.usage.untilToday' | translate: { time: (b.end_at | date: 'HH:mm') } }} }
                  @default { {{ 'dashboard.usage.until' | translate: { date: (b.end_at | date: 'dd.MM.') } }} }
                }
              </span>
            </li>
          }
        </ul>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveUsageListComponent {
  readonly bookings = input.required<readonly Booking[]>();
  readonly now = input.required<Date>();

  private parts(b: Booking): string[] {
    return (b.driver?.name ?? '').split(/\s+/).filter(Boolean);
  }

  protected initials(b: Booking): string {
    const parts = this.parts(b);
    return parts.length === 0 ? '' : (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  /** „J. Hoffmann“ wie im Entwurf */
  protected shortName(b: Booking): string {
    const parts = this.parts(b);
    return parts.length > 1 ? `${parts[0][0]}. ${parts.slice(1).join(' ')}` : (parts[0] ?? '');
  }

  protected endState(b: Booking): 'overdue' | 'today' | 'later' {
    const end = new Date(b.end_at);
    const now = this.now();
    if (end < now) return 'overdue';
    return end.toDateString() === now.toDateString() ? 'today' : 'later';
  }
}
