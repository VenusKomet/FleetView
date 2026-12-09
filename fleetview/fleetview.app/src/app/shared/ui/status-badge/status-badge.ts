import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentStatus, BookingStatus, VehicleStatus } from '../../../core/api/models';

/** Die einzige Stelle, an der ein Status auf eine Farbe abgebildet wird. */
const STATUS_CLASSES = {
  vehicle: {
    available: 'bg-status-free text-status-free-ink',
    in_use: 'bg-status-use text-status-use-ink',
    in_shop: 'bg-status-shop text-status-shop-ink',
    blocked: 'bg-danger text-danger-ink',
    decommissioned: 'bg-status-off text-status-off-ink',
  } satisfies Record<VehicleStatus, string>,
  appointment: {
    open: 'bg-status-off text-status-off-ink',
    scheduled: 'bg-status-use text-status-use-ink',
    done: 'bg-status-free text-status-free-ink',
  } satisfies Record<AppointmentStatus, string>,
  booking: {
    reserved: 'bg-status-use text-status-use-ink',
    active: 'bg-primary text-surface',
    completed: 'bg-status-off text-status-off-ink',
    cancelled: 'bg-danger text-danger-ink',
  } satisfies Record<BookingStatus, string>,
};

type BadgeKind = keyof typeof STATUS_CLASSES;

@Component({
  selector: 'app-status-badge',
  imports: [TranslatePipe],
  template: `
    <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap" [class]="classes()">
      {{ 'status.' + kind() + '.' + status() | translate }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly status = input.required<VehicleStatus | AppointmentStatus | BookingStatus>();
  /** Fahrzeug-, Termin- oder Buchungsstatus */
  readonly kind = input<BadgeKind>('vehicle');

  protected readonly classes = computed(
    () => (STATUS_CLASSES[this.kind()] as Record<string, string>)[this.status()] ?? '',
  );
}
