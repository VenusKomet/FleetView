import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ServiceTypeRequest, WorkshopRequest } from '../../core/api/models';
import { ApiError } from '../../core/http/api-error';
import { MasterDataStore, SaveResult } from '../../core/master-data/master-data.store';
import { TabItem, TabsComponent } from '../../shared/ui/tabs/tabs';
import { ServiceTypesTabComponent } from './ui/service-types-tab';
import { CatalogDraft, VehicleCatalogTabComponent } from './ui/vehicle-catalog-tab';
import { WorkshopsTabComponent } from './ui/workshops-tab';

const TABS: readonly TabItem[] = [
  { id: 'fahrzeugdaten', labelKey: 'settings.tabs.vehicleData' },
  { id: 'leistungsarten', labelKey: 'settings.tabs.serviceTypes' },
  { id: 'werkstaetten', labelKey: 'settings.tabs.workshops' },
];

/** Was gerade hinzugefügt wird (nur eins zur Zeit, über alle Tabs) */
type Draft = CatalogDraft | { readonly kind: 'serviceType' } | { readonly kind: 'workshop' };

/** Einstellungen mit Reitern; der aktive Reiter steht im Query-Parameter `tab`. */
@Component({
  selector: 'app-settings-page',
  imports: [TranslatePipe, TabsComponent, VehicleCatalogTabComponent, ServiceTypesTabComponent, WorkshopsTabComponent],
  template: `
    <h1 class="text-3xl font-semibold text-ink">{{ 'settings.title' | translate }}</h1>
    <p class="mt-1 text-ink-muted">{{ 'settings.subtitle' | translate }}</p>

    <div class="mt-6 rounded-xl border border-line bg-surface">
      <app-tabs [tabs]="tabs" [activeId]="activeTab()" (selected)="selectTab($event)" />
      <div [id]="'tabpanel-' + activeTab()" role="tabpanel" [attr.aria-labelledby]="'tab-' + activeTab()" class="p-4 md:p-6">
        @if (masterData.errorKey(); as errorKey) {
          <p role="alert" class="mb-4 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
        }
        @if (!masterData.loaded() && masterData.loading()) {
          <p class="text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
        } @else {
          @switch (activeTab()) {
            @case ('leistungsarten') {
              <app-service-types-tab
                [serviceTypes]="masterData.serviceTypes()"
                [draftOpen]="draft()?.kind === 'serviceType'"
                [draftError]="draftError()"
                [saving]="saving()"
                (startDraft)="startDraft({ kind: 'serviceType' })"
                (cancelDraft)="cancelDraft()"
                (submitDraft)="addServiceType($event)"
              />
            }
            @case ('werkstaetten') {
              <app-workshops-tab
                [workshops]="masterData.workshops()"
                [draftOpen]="draft()?.kind === 'workshop'"
                [draftError]="draftError()"
                [saving]="saving()"
                (startDraft)="startDraft({ kind: 'workshop' })"
                (cancelDraft)="cancelDraft()"
                (submitDraft)="addWorkshop($event)"
              />
            }
            @default {
              <app-vehicle-catalog-tab
                [manufacturers]="masterData.manufacturers()"
                [vehicleTypes]="masterData.vehicleTypes()"
                [draft]="catalogDraft()"
                [draftError]="draftError()"
                [saving]="saving()"
                (startDraft)="startDraft($event)"
                (cancelDraft)="cancelDraft()"
                (submitDraft)="addCatalogEntry($event)"
              />
            }
          }
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SettingsPage implements OnInit {
  protected readonly masterData = inject(MasterDataStore);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  /** Query-Parameter `?tab=` (über withComponentInputBinding) */
  readonly tab = input<string | undefined>();

  protected readonly tabs = TABS;
  protected readonly activeTab = computed(() => TABS.find((t) => t.id === this.tab())?.id ?? TABS[0].id);

  protected readonly draft = signal<Draft | null>(null);
  protected readonly catalogDraft = computed(() => {
    const draft = this.draft();
    return draft && draft.kind !== 'serviceType' && draft.kind !== 'workshop' ? draft : null;
  });
  protected readonly draftError = signal<string | null>(null);
  protected readonly saving = signal(false);

  constructor() {
    // Reiterwechsel schließt eine offene Eingabe
    effect(() => {
      this.activeTab();
      untracked(() => this.cancelDraft());
    });
  }

  ngOnInit(): void {
    // Immer frisch laden, damit die Fahrzeuganzahlen stimmen
    void this.masterData.reload();
  }

  protected selectTab(id: string): void {
    void this.router.navigate([], { queryParams: { tab: id }, replaceUrl: true });
  }

  protected startDraft(draft: Draft): void {
    this.draft.set(draft);
    this.draftError.set(null);
  }

  protected cancelDraft(): void {
    this.draft.set(null);
    this.draftError.set(null);
  }

  protected addCatalogEntry(name: string): Promise<void> {
    const draft = this.catalogDraft();
    if (!draft) return Promise.resolve();
    switch (draft.kind) {
      case 'manufacturer':
        return this.run(() => this.masterData.addManufacturer(name));
      case 'model':
        return this.run(() => this.masterData.addModel(draft.manufacturerId, name));
      case 'type':
        return this.run(() => this.masterData.addVehicleType(name));
    }
  }

  protected addServiceType(body: ServiceTypeRequest): Promise<void> {
    return this.run(() => this.masterData.addServiceType(body));
  }

  protected addWorkshop(body: WorkshopRequest): Promise<void> {
    return this.run(() => this.masterData.addWorkshop(body));
  }

  private async run(action: () => Promise<SaveResult>): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    const result = await action();
    this.saving.set(false);
    if (result.ok) this.cancelDraft();
    else this.draftError.set(this.messageOf(result.error));
  }

  /** Erste Feldmeldung des Backends, sonst die allgemeine Meldung */
  private messageOf(error: ApiError): string {
    const fieldMessage = Object.values(error.fieldErrors).flat()[0];
    return fieldMessage ?? error.detail ?? this.translate.instant(error.messageKey);
  }
}
