import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { VehicleStatus } from '../../../core/api/models';

/** Die einzige Stelle, an der ein Status auf eine Farbe abgebildet wird. */
const STATUS_CLASSES: Record<VehicleStatus, string> = {
  available: 'bg-status-free text-status-free-ink',
  in_use: 'bg-status-use text-status-use-ink',
  in_shop: 'bg-status-shop text-status-shop-ink',
  blocked: 'bg-danger text-danger-ink',
  decommissioned: 'bg-status-off text-status-off-ink',
};

@Component({
  selector: 'app-status-badge',
  imports: [TranslatePipe],
  template: `
    <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap" [class]="classes()">
      {{ 'status.vehicle.' + status() | translate }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly status = input.required<VehicleStatus>();

  protected readonly classes = computed(() => STATUS_CLASSES[this.status()]);
}
