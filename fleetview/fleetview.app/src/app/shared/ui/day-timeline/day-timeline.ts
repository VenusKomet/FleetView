import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { TIMELINE_BAR_CLASSES, TimelineBar, TimelineRow } from '../asset-timeline/timeline';

const HOUR_MS = 3_600_000;

interface PlacedBar {
  readonly bar: TimelineBar;
  /** Lage im sichtbaren Fenster in Prozent */
  readonly left: number;
  readonly width: number;
  readonly startsBefore: boolean;
  readonly endsAfter: boolean;
  readonly classes: string;
}

/**
 * Tagesansicht: ausgewählte Zeilen × Stunden eines Tages, stundengenau.
 * Gegenstück zur AssetTimeline (Monat) mit denselben Balken; zeigt nur Zeilen mit Balken an diesem Tag.
 */
@Component({
  selector: 'app-day-timeline',
  imports: [DatePipe, TranslatePipe],
  template: `
    @if (placedRows().length === 0) {
      <p class="py-6 text-ink-muted">{{ 'common.dayTimeline.empty' | translate }}</p>
    } @else {
      <div class="overflow-x-auto">
        <div class="min-w-[30rem]">
          <div class="grid grid-cols-[6.5rem_1fr]" aria-hidden="true">
            <span></span>
            <div class="relative h-7 border-b border-line">
              @for (tick of ticks(); track tick.hour) {
                <span class="absolute bottom-1 border-l border-line pl-1.5 text-xs text-ink-muted" [style.left.%]="tick.left">
                  {{ 'common.dayTimeline.hour' | translate: { hour: tick.label } }}
                </span>
              }
            </div>
          </div>
          <ul>
            @for (row of placedRows(); track row.row.id) {
              <li class="grid grid-cols-[6.5rem_1fr] items-center border-b border-line last:border-b-0">
                <span class="truncate py-3 pr-2 font-semibold text-ink">{{ row.row.label }}</span>
                <div class="relative h-12">
                  @for (tick of ticks(); track tick.hour) {
                    <span class="absolute inset-y-0 border-l border-line" [style.left.%]="tick.left" aria-hidden="true"></span>
                  }
                  @for (p of row.bars; track p.bar.id) {
                    <button type="button"
                      class="absolute top-1/2 min-h-9 -translate-y-1/2 truncate rounded-md px-2 text-left text-sm font-semibold"
                      [class]="p.classes"
                      [class.outline-2]="isSelected(p.bar)" [class.outline-ink]="isSelected(p.bar)"
                      [style.left.%]="p.left" [style.width.%]="p.width"
                      [attr.aria-pressed]="isSelected(p.bar)"
                      [attr.title]="p.bar.labelKey | translate: p.bar.labelParams"
                      [attr.aria-label]="'common.timeline.barLabel' | translate: {
                        label: (p.bar.labelKey | translate: p.bar.labelParams),
                        from: (p.bar.start | date: 'd.M. HH:mm'),
                        to: (p.bar.end | date: 'd.M. HH:mm')
                      }"
                      (click)="barClick.emit(p.bar)">
                      @let time = timeText(p);
                      {{ 'common.dayTimeline.bar' | translate: { label: (p.bar.labelKey | translate: p.bar.labelParams), time: (time.key | translate: time) } }}
                    </button>
                  }
                </div>
              </li>
            }
          </ul>
        </div>
      </div>
    }
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayTimelineComponent {
  readonly day = input.required<Date>();
  readonly rows = input.required<readonly TimelineRow[]>();
  readonly bars = input.required<readonly TimelineBar[]>();
  readonly selectedIds = input<readonly string[]>([]);
  /** sichtbares Fenster, volle Stunden */
  readonly fromHour = input(6);
  readonly toHour = input(20);

  readonly barClick = output<TimelineBar>();

  private readonly window = computed(() => {
    const d = this.day();
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), this.fromHour()).getTime();
    return { start, end: start + (this.toHour() - this.fromHour()) * HOUR_MS };
  });

  /** Beschriftung alle zwei Stunden */
  protected readonly ticks = computed(() => {
    const span = this.toHour() - this.fromHour();
    const ticks: { hour: number; label: string; left: number }[] = [];
    for (let h = this.fromHour(); h < this.toHour(); h += 2) {
      ticks.push({ hour: h, label: String(h).padStart(2, '0'), left: ((h - this.fromHour()) / span) * 100 });
    }
    return ticks;
  });

  /** nur Zeilen mit Balken an diesem Tag (ganzer Kalendertag, nicht nur das Fenster) */
  protected readonly placedRows = computed(() => {
    const { start, end } = this.window();
    const d = this.day();
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const span = end - start;
    const byRow = new Map<string, PlacedBar[]>();
    for (const bar of this.bars()) {
      const s = bar.start.getTime();
      const e = bar.end.getTime();
      if (!(s < dayEnd && e > dayStart)) continue;
      // Balken außerhalb des Fensters (z. B. 05:00 oder 21:00) an den Rand kleben, damit sie sichtbar bleiben
      const from = Math.min(Math.max(s, start), end - HOUR_MS / 2);
      const to = Math.max(Math.min(e, end), from + HOUR_MS / 2);
      const placed: PlacedBar = {
        bar,
        left: ((from - start) / span) * 100,
        width: ((to - from) / span) * 100,
        // ab Mitternacht bzw. bis Mitternacht zählt als ganzer Tag (z. B. Werkstatt)
        startsBefore: s <= dayStart,
        endsAfter: e >= dayEnd,
        classes: TIMELINE_BAR_CLASSES[bar.kind],
      };
      byRow.set(bar.rowId, [...(byRow.get(bar.rowId) ?? []), placed]);
    }
    return this.rows()
      .filter((row) => byRow.has(row.id))
      .map((row) => ({ row, bars: byRow.get(row.id)!.sort((a, b) => a.left - b.left) }));
  });

  protected isSelected(bar: TimelineBar): boolean {
    return this.selectedIds().includes(bar.id);
  }

  /** „07:30–17:00“, „ab 13:00“, „bis 12:00“ oder „ganztägig“ (als Schlüssel mit Parametern) */
  protected timeText(p: PlacedBar): { key: string; from: string; to: string } {
    const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const times = { from: hm(p.bar.start), to: hm(p.bar.end) };
    if (p.startsBefore && p.endsAfter) return { key: 'common.dayTimeline.allDay', ...times };
    if (p.startsBefore) return { key: 'common.dayTimeline.until', ...times };
    if (p.endsAfter) return { key: 'common.dayTimeline.from', ...times };
    return { key: 'common.dayTimeline.range', ...times };
  }

}
