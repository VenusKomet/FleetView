import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Legende über dem Belegungsplan und Anzahl der gezeigten Fahrzeuge. */
@Component({
  selector: 'app-plan-legend',
  imports: [TranslatePipe],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-6 py-4">
      <ul class="flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-muted">
        <li class="flex items-center gap-2"><span class="h-3 w-6 rounded bg-primary" aria-hidden="true"></span>{{ 'usage.plan.legend.active' | translate }}</li>
        <li class="flex items-center gap-2"><span class="h-3 w-6 rounded bg-status-use" aria-hidden="true"></span>{{ 'usage.plan.legend.reserved' | translate }}</li>
        <li class="flex items-center gap-2"><span class="h-3 w-6 rounded bg-status-off" aria-hidden="true"></span>{{ 'usage.plan.legend.done' | translate }}</li>
        <li class="flex items-center gap-2"><span class="h-3 w-6 rounded bg-status-shop" aria-hidden="true"></span>{{ 'usage.plan.legend.workshop' | translate }}</li>
        @if (showMarkers()) {
          <li class="flex items-center gap-2"><span class="mx-1 size-3 rotate-45 bg-danger-ink" aria-hidden="true"></span>{{ 'usage.plan.legend.due' | translate }}</li>
        } @else {
          <li class="flex items-center gap-2">{{ 'usage.plan.legend.occupiedHint' | translate }}</li>
        }
      </ul>
      <p class="text-ink-muted">{{ 'usage.plan.count' | translate: { shown: shown(), total: total() } }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanLegendComponent {
  /** Rauten für fällige Termine (nur Fuhrparkleitung) */
  readonly showMarkers = input(false);
  readonly shown = input(0);
  readonly total = input(0);
}
