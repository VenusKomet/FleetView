import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { Department } from '../../../core/api/models';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { SidePanelComponent } from '../../../shared/ui/side-panel/side-panel';

export type PoolForm = FormGroup<{
  name: FormControl<string>;
  is_company_wide: FormControl<boolean>;
  department_ids: FormControl<number[]>;
}>;

/** Pool anlegen oder bearbeiten: Name, unternehmensweit, freigegebene Abteilungen. */
@Component({
  selector: 'app-pool-form-panel',
  imports: [ReactiveFormsModule, TranslatePipe, FormFieldComponent, SidePanelComponent],
  template: `
    @let f = form();
    <app-side-panel panelId="pool" [titleKey]="isNew() ? 'settings.pools.titleNew' : 'settings.pools.titleEdit'" (closed)="closed.emit()">
      <form id="pool-form" [formGroup]="f" novalidate class="space-y-3" (ngSubmit)="save.emit()">
        @if (formErrors().length > 0) {
          <div role="alert" class="mb-4 rounded-xl bg-danger px-5 py-4 text-danger-ink">
            @for (message of formErrors(); track $index) {
              <p>{{ message }}</p>
            }
          </div>
        }
        <app-form-field fieldId="pool-name" labelKey="settings.pools.name" [control]="f.controls.name">
          <input id="pool-name" formControlName="name" maxlength="100" autocomplete="off" aria-describedby="pool-name-message"
            class="block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink" />
        </app-form-field>

        <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3 hover:bg-canvas">
          <input type="checkbox" class="mt-0.5 size-5 shrink-0 accent-primary" formControlName="is_company_wide" />
          <span>
            <span class="block font-medium text-ink">{{ 'settings.pools.companyWideLabel' | translate }}</span>
            <span class="block text-sm text-ink-muted">{{ 'settings.pools.companyWideHint' | translate }}</span>
          </span>
        </label>

        <fieldset [disabled]="f.controls.is_company_wide.value">
          <legend class="text-sm font-medium text-ink">{{ 'settings.pools.departments' | translate }}</legend>
          <div class="mt-1.5 space-y-2" [class.opacity-60]="f.controls.is_company_wide.value">
            @for (d of departments(); track d.id) {
              <label class="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-4 py-3 hover:bg-canvas">
                <input type="checkbox" class="size-5 shrink-0 accent-primary" [checked]="f.controls.department_ids.value.includes(d.id)"
                  (change)="toggleDepartment(d.id, $any($event.target).checked)" />
                <span class="text-ink">{{ d.name }}</span>
              </label>
            } @empty {
              <p class="text-ink-muted">{{ 'settings.departments.empty' | translate }}</p>
            }
          </div>
        </fieldset>

        @if (!isNew()) {
          <div class="mt-6 border-t border-line pt-4">
            @if (vehicleCount() === 0) {
              <button type="button" class="min-h-11 rounded-lg px-3 font-semibold text-danger-ink hover:bg-danger" [disabled]="saving()" (click)="remove.emit()">
                {{ 'settings.pools.delete' | translate }}
              </button>
            } @else {
              <p class="text-sm text-ink-muted">{{ 'settings.pools.deleteBlocked' | translate: { count: vehicleCount() } }}</p>
            }
          </div>
        }
      </form>
      <ng-container panelFooter>
        <button type="button" class="min-h-11 rounded-lg border border-line bg-surface px-5 font-semibold text-ink hover:bg-canvas" (click)="closed.emit()">
          {{ 'common.actions.cancel' | translate }}
        </button>
        <button type="submit" form="pool-form" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
          {{ (saving() ? 'common.actions.saving' : 'common.actions.save') | translate }}
        </button>
      </ng-container>
    </app-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoolFormPanelComponent {
  readonly form = input.required<PoolForm>();
  readonly isNew = input.required<boolean>();
  readonly vehicleCount = input(0);
  readonly departments = input<readonly Department[]>([]);
  readonly formErrors = input<readonly string[]>([]);
  readonly saving = input(false);

  readonly save = output<void>();
  readonly remove = output<void>();
  readonly closed = output<void>();

  protected toggleDepartment(id: number, checked: boolean): void {
    const control = this.form().controls.department_ids;
    const ids = control.value.filter((d) => d !== id);
    control.setValue(checked ? [...ids, id] : ids);
    control.markAsDirty();
  }
}
