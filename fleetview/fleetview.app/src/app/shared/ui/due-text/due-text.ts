import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentDue } from '../../../core/maintenance/appointment-due';

/**
 * Fälligkeit eines Termins in zwei Zeilen: Datum bzw. km-Stand und der Abstand
 * („7 Tage überfällig“, „noch 1.060 km“), farbig nach Dringlichkeit.
 */
@Component({
  selector: 'app-due-text',
  imports: [DatePipe, DecimalPipe, TranslatePipe],
  template: `
    @let d = due();
    <span class="block text-ink">
      @if (label(); as text) {
        {{ text }}
      } @else if (d.by === 'date') {
        {{ d.appointment.due_date | date: 'dd.MM.yyyy' }}
      } @else {
        {{ 'common.due.atKm' | translate: { km: d.appointment.due_mileage | number } }}
      }
    </span>
    <span class="block font-semibold" [class]="toneClass()">
      {{ relative().key | translate: { count: relative().count | number } }}
    </span>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DueTextComponent {
  readonly due = input.required<AppointmentDue>();
  /** ersetzt die erste Zeile (Datum/km), z. B. durch den Namen der Leistungsart */
  readonly label = input<string | null>(null);

  protected readonly toneClass = computed(() => {
    switch (this.due().group) {
      case 'overdue':
        return 'text-danger-ink';
      case 'soon':
        return 'text-status-shop-ink';
      default:
        return 'text-ink-muted';
    }
  });

  protected readonly relative = computed(() => {
    const d = this.due();
    if (d.by === 'km') {
      const km = d.kmLeft ?? 0;
      return km <= 0 ? { key: 'common.due.kmOverdue', count: -km } : { key: 'common.due.kmLeft', count: km };
    }
    const days = d.daysLeft ?? 0;
    if (days === 0) return { key: 'common.due.today', count: 0 };
    if (days === 1) return { key: 'common.due.tomorrow', count: 1 };
    if (days === -1) return { key: 'common.due.overdueOne', count: 1 };
    return days < 0 ? { key: 'common.due.overdueDays', count: -days } : { key: 'common.due.inDays', count: days };
  });
}
