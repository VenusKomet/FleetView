import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { VehicleStatus } from '../../../core/api/models';

const ORDER: readonly VehicleStatus[] = ['available', 'in_use', 'in_shop', 'blocked', 'decommissioned'];

const SEGMENT_CLASSES: Record<VehicleStatus, string> = {
  available: 'bg-chart-free',
  in_use: 'bg-chart-use',
  in_shop: 'bg-chart-shop',
  blocked: 'bg-danger-ink',
  decommissioned: 'bg-chart-off',
};

/** Flottenstatus als gestapelter Balken mit Legende; Gesperrt nur, wenn vorhanden. */
@Component({
  selector: 'app-fleet-status-bar',
  imports: [TranslatePipe],
  template: `
    <section class="rounded-xl border border-line bg-surface px-6 py-5" aria-labelledby="fleet-status-title">
      <h2 id="fleet-status-title" class="text-lg font-semibold text-ink">{{ 'dashboard.fleet.title' | translate }}</h2>
      <div class="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
        @for (s of segments(); track s.status) {
          <div [class]="s.class" [style.flex-grow]="s.count"></div>
        }
      </div>
      <ul class="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-ink">
        @for (s of segments(); track s.status) {
          <li class="flex items-center gap-2">
            <span class="size-3 rounded-sm" [class]="s.class" aria-hidden="true"></span>
            {{ 'dashboard.fleet.legend' | translate: { label: ('status.vehicle.' + s.status | translate), count: s.count } }}
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FleetStatusBarComponent {
  readonly counts = input.required<Partial<Record<VehicleStatus, number>>>();

  protected readonly segments = computed(() =>
    ORDER.map((status) => ({ status, count: this.counts()[status] ?? 0, class: SEGMENT_CLASSES[status] })).filter(
      (s) => s.count > 0,
    ),
  );
}
