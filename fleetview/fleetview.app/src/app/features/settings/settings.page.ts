import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { Department, ServiceTypeRequest, WorkshopRequest } from '../../core/api/models';
import { AuthStore } from '../../core/auth/auth.store';
import { ToastStore } from '../../core/layout/toast.store';
import { ApiError } from '../../core/http/api-error';
import { MasterDataStore, SaveResult } from '../../core/master-data/master-data.store';
import { TabItem, TabsComponent } from '../../shared/ui/tabs/tabs';
import { EmployeeAccountsStore } from './data/employee-accounts.store';
import { EmployeeEditorComponent } from './pages/employee-editor';
import { PoolEditorComponent } from './pages/pool-editor';
import { DepartmentDraft, DepartmentsPoolsTabComponent } from './ui/departments-pools-tab';
import { EmployeesTabComponent } from './ui/employees-tab';
import { ServiceTypesTabComponent } from './ui/service-types-tab';
import { CatalogDraft, VehicleCatalogTabComponent } from './ui/vehicle-catalog-tab';
import { WorkshopsTabComponent } from './ui/workshops-tab';

/** Stammdaten der Fuhrparkleitung */
const FLEET_TABS: readonly TabItem[] = [
  { id: 'fahrzeugdaten', labelKey: 'settings.tabs.vehicleData' },
  { id: 'werkstaetten', labelKey: 'settings.tabs.workshops' },
  { id: 'leistungsarten', labelKey: 'settings.tabs.serviceTypes' },
];

/** nur für die Rolle admin */
const ADMIN_TABS: readonly TabItem[] = [
  { id: 'mitarbeiter', labelKey: 'settings.tabs.employees', badgeKey: 'settings.tabs.adminBadge' },
  { id: 'pools', labelKey: 'settings.tabs.departmentsPools', badgeKey: 'settings.tabs.adminBadge' },
];

/** Was gerade hinzugefügt wird (nur eins zur Zeit, über alle Tabs) */
type Draft = CatalogDraft | DepartmentDraft | { readonly kind: 'serviceType' } | { readonly kind: 'workshop' };

/**
 * Einstellungen mit Reitern; der aktive Reiter steht im Query-Parameter `tab`.
 * Fuhrparkleitung: Stammdaten. Admin: Mitarbeiter & Rollen, Abteilungen & Pools.
 */
@Component({
  selector: 'app-settings-page',
  imports: [
    TranslatePipe, TabsComponent, VehicleCatalogTabComponent, ServiceTypesTabComponent, WorkshopsTabComponent,
    EmployeesTabComponent, DepartmentsPoolsTabComponent, EmployeeEditorComponent, PoolEditorComponent,
  ],
  template: `
    <h1 class="text-3xl font-semibold text-ink">{{ 'settings.title' | translate }}</h1>
    <p class="mt-1 text-ink-muted">{{ 'settings.subtitle' | translate }}</p>

    <div class="mt-6 rounded-xl border border-line bg-surface">
      <app-tabs [tabs]="tabs()" [activeId]="activeTab()" (selected)="selectTab($event)" />
      <div [id]="'tabpanel-' + activeTab()" role="tabpanel" [attr.aria-labelledby]="'tab-' + activeTab()" class="p-4 md:p-6">
        @if (masterData.errorKey(); as errorKey) {
          <p role="alert" class="mb-4 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
        }
        @if (!masterData.loaded() && masterData.loading()) {
          <p class="text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
        } @else {
          @switch (activeTab()) {
            @case ('mitarbeiter') {
              @if (accounts.errorKey(); as errorKey) {
                <p role="alert" class="mb-4 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
              }
              <app-employees-tab [accounts]="accounts.sorted()" [loading]="accounts.loading()"
                (create)="employeePanel.set('neu')" (edit)="employeePanel.set($event)" />
            }
            @case ('pools') {
              <app-departments-pools-tab
                [departments]="masterData.departments()"
                [pools]="masterData.pools()"
                [draft]="departmentDraft()"
                [draftError]="draftError()"
                [removeError]="removeError()"
                [saving]="saving()"
                (startDraft)="startDraft($event)"
                (cancelDraft)="cancelDraft()"
                (submitDraft)="submitDepartment($event)"
                (remove)="removeDepartment($event)"
                (createPool)="poolPanel.set('neu')"
                (editPool)="poolPanel.set($event)"
              />
            }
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

    @if (employeePanel(); as panel) {
      <app-employee-editor [accountId]="panel === 'neu' ? null : panel" (closed)="employeePanel.set(null)" />
    }
    @if (poolPanel(); as panel) {
      <app-pool-editor [poolId]="panel === 'neu' ? null : panel" (closed)="poolPanel.set(null)" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SettingsPage implements OnInit {
  protected readonly masterData = inject(MasterDataStore);
  protected readonly accounts = inject(EmployeeAccountsStore);
  private readonly auth = inject(AuthStore);
  private readonly toasts = inject(ToastStore);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  /** Query-Parameter `?tab=` (über withComponentInputBinding) */
  readonly tab = input<string | undefined>();

  /** Reiter je nach Rolle: Fuhrparkleitung die Stammdaten, admin zusätzlich die Admin-Reiter */
  protected readonly tabs = computed(() => [
    ...(this.auth.isFleetManager() ? FLEET_TABS : []),
    ...(this.auth.isAdmin() ? ADMIN_TABS : []),
  ]);
  protected readonly activeTab = computed(() => {
    const tabs = this.tabs();
    return tabs.find((t) => t.id === this.tab())?.id ?? tabs[0]?.id ?? '';
  });

  /** offenes Seitenpanel: 'neu' oder die ID */
  protected readonly employeePanel = signal<'neu' | number | null>(null);
  protected readonly poolPanel = signal<'neu' | number | null>(null);
  protected readonly removeError = signal<string | null>(null);

  protected readonly draft = signal<Draft | null>(null);
  protected readonly catalogDraft = computed(() => {
    const draft = this.draft();
    return draft && (draft.kind === 'manufacturer' || draft.kind === 'model' || draft.kind === 'type') ? draft : null;
  });
  protected readonly departmentDraft = computed(() => {
    const draft = this.draft();
    return draft && (draft.kind === 'department' || draft.kind === 'renameDepartment') ? draft : null;
  });
  protected readonly draftError = signal<string | null>(null);
  protected readonly saving = signal(false);

  constructor() {
    // Reiterwechsel schließt eine offene Eingabe
    effect(() => {
      const tab = this.activeTab();
      untracked(() => {
        this.cancelDraft();
        this.removeError.set(null);
        if (tab === 'mitarbeiter') void this.accounts.load();
      });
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

  protected submitDepartment(name: string): Promise<void> {
    const draft = this.departmentDraft();
    if (!draft) return Promise.resolve();
    if (name === '') {
      this.draftError.set(this.translate.instant('common.validation.required'));
      return Promise.resolve();
    }
    return draft.kind === 'department'
      ? this.run(() => this.masterData.addDepartment(name))
      : this.run(() => this.masterData.renameDepartment(draft.id, name));
  }

  protected async removeDepartment(department: Department): Promise<void> {
    if (!confirm(this.translate.instant('settings.departments.confirmDelete', { name: department.name }))) return;
    this.removeError.set(null);
    this.saving.set(true);
    const result = await this.masterData.deleteDepartment(department.id);
    this.saving.set(false);
    if (result.ok) this.toasts.show('settings.departments.deleted', 'info');
    else this.removeError.set(this.messageOf(result.error));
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
