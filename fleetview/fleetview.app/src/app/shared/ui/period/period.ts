import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Zeitraum einer Buchung, kompakt:
 * an einem Tag „Do., 10.12.2026 · 09:00–12:00“, über mehrere Tage „Mo., 28.12. 07:00 – Mi., 30.12.2026 18:00“.
 * Mit `withTime=false` nur die Tage.
 */
@Component({
  selector: 'app-period',
  imports: [DatePipe],
  template: `
    @if (sameDay()) {
      {{ from() | date: 'EE, dd.MM.yyyy' }}@if (withTime()) {<span aria-hidden="true"> · </span>{{ from() | date: 'HH:mm' }}–{{ to() | date: 'HH:mm' }}}
    } @else {
      {{ from() | date: 'EE, dd.MM.' }}@if (withTime()) { {{ from() | date: 'HH:mm' }}} – {{ to() | date: 'EE, dd.MM.yyyy' }}@if (withTime()) { {{ to() | date: 'HH:mm' }}}
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PeriodComponent {
  readonly start = input.required<string | Date>();
  readonly end = input.required<string | Date>();
  readonly withTime = input(true);

  protected readonly from = computed(() => new Date(this.start()));
  protected readonly to = computed(() => new Date(this.end()));
  protected readonly sameDay = computed(() => this.from().toDateString() === this.to().toDateString());
}
