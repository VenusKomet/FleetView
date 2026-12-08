import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Intervall einer Leistungsart: „12 Monate / 30.000 km“, „15.000 km“ oder „ohne Intervall“.
 * Mit `prefix` als „alle 12 Monate“ (Terminzeile).
 */
@Component({
  selector: 'app-service-interval',
  imports: [DecimalPipe, TranslatePipe],
  template: `{{ key() | translate: { months: months(), km: km() | number } }}`,
  host: { class: 'whitespace-nowrap' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceIntervalComponent {
  readonly months = input<number | null | undefined>(null);
  readonly km = input<number | null | undefined>(null);
  readonly prefix = input(false);

  protected readonly key = computed(() => {
    const hasMonths = this.months() != null;
    const hasKm = this.km() != null;
    const variant = hasMonths && hasKm ? 'both' : hasMonths ? 'months' : hasKm ? 'km' : 'none';
    return `common.interval.${this.prefix() && variant !== 'none' ? 'every' : 'plain'}.${variant}`;
  });
}
