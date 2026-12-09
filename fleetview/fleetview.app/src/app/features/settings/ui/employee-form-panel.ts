import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { Department } from '../../../core/api/models';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { SidePanelComponent } from '../../../shared/ui/side-panel/side-panel';
import { EmployeeForm, ROLE_NAMES } from '../data/employee-form';

const INPUT = 'block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink';

/** Mitarbeiterkonto anlegen oder bearbeiten (Seitenpanel). */
@Component({
  selector: 'app-employee-form-panel',
  imports: [ReactiveFormsModule, TranslatePipe, FormFieldComponent, SidePanelComponent],
  template: `
    @let f = form();
    <app-side-panel panelId="employee" [titleKey]="isNew() ? 'settings.employees.titleNew' : 'settings.employees.titleEdit'"
      [titleParams]="{ name: name() }" (closed)="closed.emit()">
      <form id="employee-form" [formGroup]="f" novalidate class="space-y-3" (ngSubmit)="save.emit()">
        @if (formErrors().length > 0) {
          <div role="alert" class="mb-4 rounded-xl bg-danger px-5 py-4 text-danger-ink">
            @for (message of formErrors(); track $index) {
              <p>{{ message }}</p>
            }
          </div>
        }
        <div class="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <app-form-field fieldId="employee-first-name" labelKey="settings.employees.firstName" [control]="f.controls.first_name">
            <input id="employee-first-name" formControlName="first_name" autocomplete="off" aria-describedby="employee-first-name-message" [class]="inputClass" />
          </app-form-field>
          <app-form-field fieldId="employee-last-name" labelKey="settings.employees.lastName" [control]="f.controls.last_name">
            <input id="employee-last-name" formControlName="last_name" autocomplete="off" aria-describedby="employee-last-name-message" [class]="inputClass" />
          </app-form-field>
          <app-form-field fieldId="employee-number" labelKey="settings.employees.number" [control]="f.controls.employee_number">
            <input id="employee-number" formControlName="employee_number" autocomplete="off" aria-describedby="employee-number-message" [class]="inputClass" />
          </app-form-field>
          <app-form-field fieldId="employee-department" labelKey="settings.employees.department" [control]="f.controls.department_id">
            <select id="employee-department" formControlName="department_id" aria-describedby="employee-department-message" [class]="inputClass">
              <option [ngValue]="null">{{ 'settings.employees.noDepartment' | translate }}</option>
              @for (d of departments(); track d.id) {
                <option [ngValue]="d.id">{{ d.name }}</option>
              }
            </select>
          </app-form-field>
        </div>
        <app-form-field fieldId="employee-email" labelKey="settings.employees.email" [control]="f.controls.email" hintKey="settings.employees.emailHint">
          <input id="employee-email" type="email" formControlName="email" autocomplete="off" aria-describedby="employee-email-message" [class]="inputClass" />
        </app-form-field>

        <fieldset formGroupName="roles" aria-describedby="employee-roles-message">
          <legend class="text-sm font-medium text-ink">{{ 'settings.employees.roles' | translate }}</legend>
          <div class="mt-1.5 space-y-2">
            @for (role of roleNames; track role) {
              <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3 hover:bg-canvas">
                <input type="checkbox" class="mt-0.5 size-5 shrink-0 accent-primary" [formControlName]="role" />
                <span>
                  <span class="block font-medium text-ink">{{ 'roles.' + role | translate }}</span>
                  <span class="block text-sm text-ink-muted">{{ 'settings.employees.roleHints.' + role | translate }}</span>
                </span>
              </label>
            }
          </div>
          <p id="employee-roles-message" class="mt-1 min-h-5 text-sm text-danger-ink">
            @if (f.controls.roles.errors?.['server']; as server) {
              {{ server }}
            } @else if (f.controls.roles.hasError('noRole') && f.controls.roles.touched) {
              {{ 'settings.employees.noRole' | translate }}
            }
          </p>
        </fieldset>

        <app-form-field fieldId="employee-password" [labelKey]="isNew() ? 'settings.employees.password' : 'settings.employees.newPassword'"
          [control]="f.controls.password" [optional]="!isNew()" [hintKey]="isNew() ? 'settings.employees.passwordHint' : 'settings.employees.newPasswordHint'">
          <input id="employee-password" type="password" formControlName="password" autocomplete="new-password" aria-describedby="employee-password-message" [class]="inputClass" />
        </app-form-field>

        @if (!isNew()) {
          <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3 hover:bg-canvas" [class.opacity-60]="isSelf()">
            <input type="checkbox" class="mt-0.5 size-5 shrink-0 accent-primary" formControlName="is_active" aria-describedby="employee-active-message" />
            <span>
              <span class="block font-medium text-ink">{{ 'settings.employees.active' | translate }}</span>
              <span id="employee-active-message" class="block text-sm" [class]="f.controls.is_active.errors?.['server'] ? 'text-danger-ink' : 'text-ink-muted'">
                {{ f.controls.is_active.errors?.['server'] ?? ((isSelf() ? 'settings.employees.activeSelf' : 'settings.employees.activeHint') | translate) }}
              </span>
            </span>
          </label>
        }
      </form>
      <ng-container panelFooter>
        <button type="button" class="min-h-11 rounded-lg border border-line bg-surface px-5 font-semibold text-ink hover:bg-canvas" (click)="closed.emit()">
          {{ 'common.actions.cancel' | translate }}
        </button>
        <button type="submit" form="employee-form" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
          {{ (saving() ? 'common.actions.saving' : isNew() ? 'settings.employees.create' : 'common.actions.save') | translate }}
        </button>
      </ng-container>
    </app-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeFormPanelComponent {
  readonly form = input.required<EmployeeForm>();
  readonly isNew = input.required<boolean>();
  /** eigenes Konto: Deaktivieren gesperrt */
  readonly isSelf = input(false);
  readonly name = input('');
  readonly departments = input<readonly Department[]>([]);
  readonly formErrors = input<readonly string[]>([]);
  readonly saving = input(false);

  readonly save = output<void>();
  readonly closed = output<void>();

  protected readonly roleNames = ROLE_NAMES;
  protected readonly inputClass = INPUT;
}
