import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { VehicleStatus } from '../../../core/api/models';
import { parseVehicleFilter } from '../../../core/vehicles/vehicle-filter';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { VehicleFilterBarComponent } from '../ui/vehicle-filter-bar';
import { VehicleTableComponent } from '../ui/vehicle-table';

/** Wartezeit, bevor die Suche in die URL geschrieben wird (gefiltert wird sofort) */
const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-vehicle-list-page',
  imports: [RouterLink, TranslatePipe, VehicleFilterBarComponent, VehicleTableComponent],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold text-ink">{{ 'vehicles.list.title' | translate }}</h1>
        <p class="mt-1 text-ink-muted">{{ 'vehicles.list.subtitle' | translate }}</p>
      </div>
      @if (auth.isFleetManager()) {
        <a
          routerLink="/fahrzeuge/neu"
          class="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover"
        >
          {{ 'vehicles.list.create' | translate }}
        </a>
      }
    </div>

    @if (store.loaded()) {
      <app-vehicle-filter-bar
        class="mt-6 block"
        [search]="searchText()"
        [typeId]="filter().typeId"
        [status]="filter().status"
        [dueOnly]="filter().dueOnly"
        [types]="store.typesInUse()"
        [counts]="result().statusCounts"
        [total]="result().matchingAll"
        [canSearchPeople]="auth.isFleetManager()"
        (searchChange)="onSearch($event)"
        (typeChange)="navigate({ typ: $event })"
        (statusChange)="setStatus($event)"
        (dueOnlyChange)="navigate({ faellig: $event ? 1 : null })"
      />
    }

    <section class="mt-6 rounded-xl border border-line bg-surface">
      @if (store.loading() && !store.loaded()) {
        <p class="px-6 py-10 text-center text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
      } @else if (store.errorKey(); as errorKey) {
        <div class="px-6 py-10 text-center" role="alert">
          <p class="text-danger-ink">{{ errorKey | translate }}</p>
          <button type="button" class="mt-3 min-h-11 rounded-lg px-4 font-semibold text-primary hover:bg-canvas" (click)="store.load(true)">
            {{ 'common.actions.retry' | translate }}
          </button>
        </div>
      } @else if (store.sorted().length === 0) {
        <p class="px-6 py-10 text-center text-ink-muted">{{ 'vehicles.list.empty' | translate }}</p>
      } @else {
        <div class="flex flex-wrap justify-between gap-2 border-b border-line px-6 py-3.5 text-sm text-ink-muted">
          <span role="status">{{ 'vehicles.list.count' | translate: { shown: result().vehicles.length, total: store.vehicles().length } }}</span>
          <span>{{ 'vehicles.list.sortedBy' | translate }}</span>
        </div>
        @if (result().vehicles.length === 0) {
          <div class="px-6 py-10 text-center">
            <p class="text-ink-muted">{{ 'vehicles.list.noMatch' | translate }}</p>
            <button type="button" class="mt-3 min-h-11 rounded-lg px-4 font-semibold text-primary hover:bg-canvas" (click)="resetFilter()">
              {{ 'vehicles.list.resetFilter' | translate }}
            </button>
          </div>
        } @else {
          <app-vehicle-table [vehicles]="result().vehicles" [nextAppointments]="maintenance.nextByVehicle()" />
        }
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class VehicleListPage implements OnInit {
  /** Query-Parameter (withComponentInputBinding) */
  readonly q = input<string | undefined>();
  readonly typ = input<string | undefined>();
  readonly status = input<string | undefined>();
  readonly faellig = input<string | undefined>();

  protected readonly store = inject(VehiclesStore);
  protected readonly auth = inject(AuthStore);
  protected readonly maintenance = inject(MaintenanceStore);
  private readonly router = inject(Router);

  /** Text im Suchfeld: filtert sofort, landet verzögert in der URL; folgt der URL bei „Zurück“ */
  protected readonly searchText = linkedSignal(() => this.q() ?? '');
  protected readonly filter = computed(() =>
    parseVehicleFilter({ q: this.searchText(), typ: this.typ(), status: this.status(), faellig: this.faellig() }),
  );
  protected readonly result = computed(() => this.store.filtered(this.filter(), this.maintenance.attentionVehicleIds()));

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  protected onSearch(text: string): void {
    this.searchText.set(text);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.navigate({ q: text.trim() || null }, true), SEARCH_DEBOUNCE_MS);
  }

  protected setStatus(status: VehicleStatus | null): void {
    this.navigate({ status });
  }

  protected resetFilter(): void {
    clearTimeout(this.searchTimer);
    this.searchText.set('');
    this.navigate({ q: null, typ: null, status: null, faellig: null });
  }

  protected navigate(queryParams: Record<string, string | number | null>, replaceUrl = false): void {
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl });
  }

  ngOnInit(): void {
    // Bei jedem Öffnen frisch laden – der Status kann sich inzwischen geändert haben
    void this.store.load(true);
    void this.maintenance.load(true);
  }
}
