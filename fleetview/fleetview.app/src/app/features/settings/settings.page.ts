import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { MasterDataStore, SaveResult } from '../../core/master-data/master-data.store';
import { ApiError } from '../../core/http/api-error';
import { TabItem, TabsComponent } from '../../shared/ui/tabs/tabs';
import { CatalogDraft, VehicleCatalogTabComponent } from './ui/vehicle-catalog-tab';

const TABS: readonly TabItem[] = [{ id: 'fahrzeugdaten', labelKey: 'settings.tabs.vehicleData' }];

/** Einstellungen mit Reitern; der aktive Reiter steht im Query-Parameter `tab`. */
@Component({
  selector: 'app-settings-page',
  imports: [TranslatePipe, TabsComponent, VehicleCatalogTabComponent],
  template: `
    <div class="px-4 pt-6 md:px-8">
      <h1 class="text-2xl font-semibold text-ink">{{ 'settings.title' | translate }}</h1>
    </div>
    <div class="mt-4">
      <app-tabs [tabs]="tabs" [activeId]="activeTab()" (selected)="selectTab($event)" />
    </div>
    <div [id]="'tabpanel-' + activeTab()" role="tabpanel" [attr.aria-labelledby]="'tab-' + activeTab()" class="px-4 py-6 md:px-8">
      @if (masterData.errorKey(); as errorKey) {
        <p role="alert" class="mb-4 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
      }
      @if (!masterData.loaded() && masterData.loading()) {
        <p class="text-ink-muted">{{ 'common.states.loading' | translate }}</p>
      } @else {
        <app-vehicle-catalog-tab
          [manufacturers]="masterData.manufacturers()"
          [vehicleTypes]="masterData.vehicleTypes()"
          [draft]="draft()"
          [draftError]="draftError()"
          [saving]="saving()"
          (startDraft)="startDraft($event)"
          (cancelDraft)="cancelDraft()"
          (submitDraft)="submitDraft($event)"
        />
      }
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

  protected readonly draft = signal<CatalogDraft | null>(null);
  protected readonly draftError = signal<string | null>(null);
  protected readonly saving = signal(false);

  ngOnInit(): void {
    // Immer frisch laden, damit die Fahrzeuganzahlen stimmen
    void this.masterData.reload();
  }

  protected selectTab(id: string): void {
    void this.router.navigate([], { queryParams: { tab: id }, replaceUrl: true });
  }

  protected startDraft(draft: CatalogDraft): void {
    this.draft.set(draft);
    this.draftError.set(null);
  }

  protected cancelDraft(): void {
    this.draft.set(null);
    this.draftError.set(null);
  }

  protected async submitDraft(name: string): Promise<void> {
    const draft = this.draft();
    if (!draft || this.saving()) return;
    this.saving.set(true);
    let result: SaveResult;
    switch (draft.kind) {
      case 'manufacturer':
        result = await this.masterData.addManufacturer(name);
        break;
      case 'model':
        result = await this.masterData.addModel(draft.manufacturerId, name);
        break;
      case 'type':
        result = await this.masterData.addVehicleType(name);
        break;
    }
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
