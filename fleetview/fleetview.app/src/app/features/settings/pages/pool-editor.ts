import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { ApiError } from '../../../core/http/api-error';
import { ToastStore } from '../../../core/layout/toast.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import { PoolForm, PoolFormPanelComponent } from '../ui/pool-form-panel';

function createPoolForm(): PoolForm {
  return new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    is_company_wide: new FormControl(false, { nonNullable: true }),
    department_ids: new FormControl<number[]>([], { nonNullable: true }),
  });
}

/** Container fürs Pool-Panel: füllen, speichern, löschen. */
@Component({
  selector: 'app-pool-editor',
  imports: [PoolFormPanelComponent],
  template: `
    <app-pool-form-panel
      [form]="form()"
      [isNew]="poolId() === null"
      [vehicleCount]="pool()?.vehicle_count ?? 0"
      [departments]="masterData.departments()"
      [formErrors]="formErrors()"
      [saving]="saving()"
      (save)="save()"
      (remove)="remove()"
      (closed)="closed.emit()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoolEditorComponent {
  /** null = neuer Pool */
  readonly poolId = input.required<number | null>();
  readonly closed = output<void>();

  protected readonly masterData = inject(MasterDataStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);

  protected readonly form = signal(createPoolForm());
  protected readonly formErrors = signal<string[]>([]);
  protected readonly saving = signal(false);
  protected readonly pool = computed(() => this.masterData.pools().find((p) => p.id === this.poolId()) ?? null);

  constructor() {
    effect(() => {
      const pool = this.pool();
      untracked(() => {
        const form = createPoolForm();
        if (pool) {
          form.reset({ name: pool.name, is_company_wide: pool.is_company_wide ?? false, department_ids: pool.departments.map((d) => d.id) });
        }
        this.form.set(form);
      });
    });
  }

  protected async save(): Promise<void> {
    const form = this.form();
    form.markAllAsTouched();
    this.formErrors.set([]);
    if (form.invalid || this.saving()) return;
    const value = form.getRawValue();
    this.saving.set(true);
    const result = await this.masterData.savePool(this.poolId(), {
      name: value.name.trim(),
      is_company_wide: value.is_company_wide,
      department_ids: value.department_ids,
    });
    this.saving.set(false);
    if (result.ok) {
      this.toasts.show('settings.pools.saved', 'info');
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  protected async remove(): Promise<void> {
    const id = this.poolId();
    if (id === null || !confirm(this.translate.instant('settings.pools.confirmDelete', { name: this.pool()?.name }))) return;
    this.saving.set(true);
    const result = await this.masterData.deletePool(id);
    this.saving.set(false);
    if (result.ok) {
      this.toasts.show('settings.pools.deleted', 'info');
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  private showError(error: ApiError): void {
    if (error.status === 400) this.formErrors.set(applyServerErrors(this.form(), error));
    else if (error.status !== 403 && error.status < 500 && error.status !== 0) {
      this.formErrors.set([error.detail ?? this.translate.instant(error.messageKey)]);
    }
  }
}
