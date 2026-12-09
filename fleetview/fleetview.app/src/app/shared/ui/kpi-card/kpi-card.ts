import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type KpiTone = 'neutral' | 'free' | 'use' | 'shop' | 'danger';

const TONE_CLASSES: Record<KpiTone, string> = {
  neutral: 'text-ink-muted',
  free: 'text-status-free-ink',
  use: 'text-status-use-ink',
  shop: 'text-status-shop-ink',
  danger: 'text-danger-ink',
};

/** Kennzahl-Karte: Bezeichnung, große Zahl, Zusatzzeile in der Farbe des Themas. */
@Component({
  selector: 'app-kpi-card',
  imports: [TranslatePipe],
  template: `
    <div class="h-full rounded-xl border border-line bg-surface px-5 py-4">
      <p class="text-ink-muted">{{ labelKey() | translate }}</p>
      <p class="mt-1 text-4xl font-semibold text-ink">{{ value() }}</p>
      @if (hintKey(); as key) {
        <p class="mt-1" [class]="toneClass()">{{ key | translate: hintParams() }}</p>
      }
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCardComponent {
  readonly labelKey = input.required<string>();
  readonly value = input.required<number>();
  readonly hintKey = input<string | null>(null);
  readonly hintParams = input<Record<string, unknown>>({});
  readonly tone = input<KpiTone>('neutral');

  protected readonly toneClass = computed(() => TONE_CLASSES[this.tone()]);
}
