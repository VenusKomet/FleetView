import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { FreeSlot, TimelineBar, TimelineBarKind, TimelineMarker, TimelineRow } from './timeline';

const BAR_CLASSES: Record<TimelineBarKind, string> = {
  active: 'bg-primary text-surface',
  reserved: 'bg-status-use text-status-use-ink',
  done: 'bg-status-off text-status-off-ink',
  workshop: 'bg-status-shop text-status-shop-ink',
  occupied: 'bg-status-off text-ink-muted',
};

/** Ein oder mehrere Balken, die sich in der Tagesansicht überschneiden („2×“) */
interface PlacedCluster {
  readonly key: string;
  readonly bars: readonly TimelineBar[];
  /** Spaltenindex (0 = erster Tag), inklusive */
  readonly from: number;
  readonly to: number;
}

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/**
 * Belegungsplan als Raster: Zeilen (z. B. Fahrzeuge) × Tage. Freie Tage sind Buttons zum Buchen,
 * Balken und Marker liegen darüber. Kennt keine Fahrzeuge oder Rollen – nur Zeilen, Balken und Marker.
 */
@Component({
  selector: 'app-asset-timeline',
  imports: [DatePipe, TranslatePipe],
  templateUrl: './asset-timeline.html',
  styleUrl: './asset-timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetTimelineComponent {
  /** die sichtbaren Tage, z. B. ein Monat */
  readonly days = input.required<readonly Date[]>();
  readonly rows = input.required<readonly TimelineRow[]>();
  readonly bars = input.required<readonly TimelineBar[]>();
  readonly markers = input<readonly TimelineMarker[]>([]);
  /** IDs der ausgewählten Balken oder Marker */
  readonly selectedIds = input<readonly string[]>([]);
  readonly today = input<Date>(new Date());

  /** ein Balken oder mehrere, die am selben Tag liegen */
  readonly barClick = output<readonly TimelineBar[]>();
  readonly markerClick = output<TimelineMarker>();
  readonly freeSlotClick = output<FreeSlot>();

  protected readonly barClasses = BAR_CLASSES;
  protected readonly todayIndex = computed(() => this.indexOf(this.today()));

  /** Balken je Zeile, auf Spalten gelegt und zu Gruppen zusammengefasst, wo sie sich überschneiden */
  protected readonly clusters = computed(() => {
    const last = this.days().length - 1;
    const byRow = new Map<string, PlacedCluster[]>();
    const placed = this.bars()
      .map((bar) => ({ bar, from: this.indexOf(bar.start), to: this.indexOf(new Date(bar.end.getTime() - 1)) }))
      .filter(({ from, to }) => to >= 0 && from <= last)
      .map((p) => ({ ...p, from: Math.max(0, p.from), to: Math.min(last, p.to) }))
      .sort((a, b) => a.from - b.from || a.bar.start.getTime() - b.bar.start.getTime());

    for (const p of placed) {
      const clusters = byRow.get(p.bar.rowId) ?? [];
      const current = clusters.at(-1);
      if (current && p.from <= current.to) {
        clusters[clusters.length - 1] = { ...current, bars: [...current.bars, p.bar], to: Math.max(current.to, p.to) };
      } else {
        clusters.push({ key: p.bar.id, bars: [p.bar], from: p.from, to: p.to });
      }
      byRow.set(p.bar.rowId, clusters);
    }
    return byRow;
  });

  /** belegte Tage je Zeile – dort gibt es keinen Buchen-Button */
  protected readonly busyDays = computed(() => {
    const busy = new Map<string, Set<number>>();
    for (const [rowId, clusters] of this.clusters()) {
      const days = new Set<number>();
      for (const c of clusters) for (let i = c.from; i <= c.to; i++) days.add(i);
      busy.set(rowId, days);
    }
    return busy;
  });

  protected readonly markersByRow = computed(() => {
    const map = new Map<string, { marker: TimelineMarker; index: number }[]>();
    const last = this.days().length - 1;
    for (const marker of this.markers()) {
      const index = this.indexOf(marker.date);
      if (index < 0 || index > last) continue;
      map.set(marker.rowId, [...(map.get(marker.rowId) ?? []), { marker, index }]);
    }
    return map;
  });

  protected isWeekend(day: Date): boolean {
    return day.getDay() === 0 || day.getDay() === 6;
  }

  protected isSelected(cluster: PlacedCluster): boolean {
    return cluster.bars.some((b) => this.selectedIds().includes(b.id));
  }

  /** Grid-Spalte: 1 = Beschriftung, 2 = erster Tag */
  protected column(from: number, to = from): string {
    return `${from + 2} / ${to + 3}`;
  }

  protected canBook(row: TimelineRow, index: number): boolean {
    return row.bookable && index >= this.todayIndex() && !this.busyDays().get(row.id)?.has(index);
  }

  private indexOf(date: Date): number {
    const first = this.days()[0];
    if (!first) return -1;
    return Math.round((dayStart(date) - dayStart(first)) / 86_400_000);
  }
}
