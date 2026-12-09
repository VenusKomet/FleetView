import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { NamedRef, VehicleStatus } from '../../../core/api/models';

const STATUS_CHIPS: readonly VehicleStatus[] = ['available', 'in_use', 'in_shop', 'decommissioned'];

/** Filterleiste der Fahrzeugliste: Suche, Typ, „Termin fällig“, Status-Chips mit Anzahl. */
@Component({
  selector: 'app-vehicle-filter-bar',
  imports: [TranslatePipe],
  template: `
    <div class="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div class="grid gap-4 lg:grid-cols-[1fr_14rem_auto] lg:items-end">
        <div>
          <label for="vehicle-search" class="mb-1.5 block text-sm font-medium text-ink">{{ 'vehicles.filter.search' | translate }}</label>
          <input id="vehicle-search" type="search" autocomplete="off" [value]="search()"
            [placeholder]="(canSearchPeople() ? 'vehicles.filter.searchPlaceholder' : 'vehicles.filter.searchPlaceholderNoPeople') | translate"
            class="block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink placeholder:text-ink-muted"
            (input)="searchChange.emit($any($event.target).value)" />
        </div>
        <div>
          <label for="vehicle-type-filter" class="mb-1.5 block text-sm font-medium text-ink">{{ 'vehicles.filter.type' | translate }}</label>
          <select id="vehicle-type-filter" class="block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink"
            (change)="emitType($any($event.target).value)">
            <option value="" [selected]="typeId() === null">{{ 'vehicles.filter.allTypes' | translate }}</option>
            @for (type of types(); track type.id) {
              <option [value]="type.id" [selected]="typeId() === type.id">{{ type.name }}</option>
            }
          </select>
        </div>
        <label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-4 text-ink hover:bg-canvas">
          <input type="checkbox" class="size-5 accent-primary" [checked]="dueOnly()"
            (change)="dueOnlyChange.emit($any($event.target).checked)" />
          {{ 'vehicles.filter.dueOnly' | translate }}
        </label>
      </div>

      <div class="mt-4 flex flex-wrap gap-2" role="group" [attr.aria-label]="'vehicles.filter.statusGroup' | translate">
        <button type="button" [class]="chipClass(status() === null)" [attr.aria-pressed]="status() === null" (click)="statusChange.emit(null)">
          {{ 'vehicles.filter.chip' | translate: { label: ('vehicles.filter.all' | translate), count: total() } }}
        </button>
        @for (chip of chips(); track chip) {
          <button type="button" [class]="chipClass(status() === chip)" [attr.aria-pressed]="status() === chip"
            (click)="statusChange.emit(status() === chip ? null : chip)">
            {{ 'vehicles.filter.chip' | translate: { label: ('status.vehicle.' + chip | translate), count: counts()[chip] ?? 0 } }}
          </button>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleFilterBarComponent {
  readonly search = input('');
  readonly typeId = input<number | null>(null);
  readonly status = input<VehicleStatus | null>(null);
  readonly dueOnly = input(false);
  readonly types = input<readonly NamedRef[]>([]);
  /** Anzahl je Status bei den übrigen Filtern */
  readonly counts = input<Partial<Record<VehicleStatus, number>>>({});
  readonly total = input(0);
  /** Nur die Fuhrparkleitung sieht Fahrernamen – nur dann hilft die Suche nach Mitarbeitern. */
  readonly canSearchPeople = input(false);

  readonly searchChange = output<string>();
  readonly typeChange = output<number | null>();
  readonly statusChange = output<VehicleStatus | null>();
  readonly dueOnlyChange = output<boolean>();

  /** „Gesperrt“ nur, wenn es gesperrte Fahrzeuge gibt oder der Filter gerade darauf steht */
  protected readonly chips = computed(() =>
    (this.counts().blocked ?? 0) > 0 || this.status() === 'blocked' ? [...STATUS_CHIPS, 'blocked' as const] : STATUS_CHIPS,
  );

  protected emitType(value: string): void {
    this.typeChange.emit(value === '' ? null : Number(value));
  }

  protected chipClass(active: boolean): string {
    const base = 'min-h-11 rounded-full border px-4 font-semibold';
    return active ? `${base} border-primary bg-primary text-surface` : `${base} border-line bg-surface text-ink hover:bg-canvas`;
  }
}
