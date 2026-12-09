import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { FormFieldComponent } from '../../shared/forms/form-field';
import { applyServerErrors } from '../../shared/forms/server-errors';
import { SidePanelComponent } from '../../shared/ui/side-panel/side-panel';
import { AuthStore } from '../auth/auth.store';
import { ToastStore } from './toast.store';

/** Wiederholung muss zum neuen Passwort passen (Fehler am Feld „Wiederholen“) */
const repeatMatches: ValidatorFn = (group): ValidationErrors | null => {
  const repeat = group.get('repeat')!;
  const mismatch = repeat.value !== '' && repeat.value !== group.get('new_password')!.value;
  const { passwordMismatch: _ignored, ...others } = repeat.errors ?? {};
  repeat.setErrors(mismatch ? { ...others, passwordMismatch: true } : Object.keys(others).length ? others : null);
  return null;
};

/** „Passwort ändern“ aus dem Konto-Menü. Regeln (Länge, zu einfach …) prüft das Backend. */
@Component({
  selector: 'app-change-password-panel',
  imports: [ReactiveFormsModule, TranslatePipe, FormFieldComponent, SidePanelComponent],
  template: `
    <app-side-panel panelId="change-password" titleKey="account.password.title" (closed)="closed.emit()">
      <form id="change-password-form" [formGroup]="form" novalidate class="max-w-md space-y-3" (ngSubmit)="save()">
        @if (formErrors().length > 0) {
          <div role="alert" class="mb-4 rounded-xl bg-danger px-5 py-4 text-danger-ink">
            @for (message of formErrors(); track $index) {
              <p>{{ message }}</p>
            }
          </div>
        }
        <app-form-field fieldId="password-old" labelKey="account.password.old" [control]="form.controls.old_password">
          <input id="password-old" type="password" formControlName="old_password" autocomplete="current-password"
            aria-describedby="password-old-message" [class]="inputClass" />
        </app-form-field>
        <app-form-field fieldId="password-new" labelKey="account.password.new" [control]="form.controls.new_password" hintKey="account.password.hint">
          <input id="password-new" type="password" formControlName="new_password" autocomplete="new-password"
            aria-describedby="password-new-message" [class]="inputClass" />
        </app-form-field>
        <app-form-field fieldId="password-repeat" labelKey="account.password.repeat" [control]="form.controls.repeat">
          <input id="password-repeat" type="password" formControlName="repeat" autocomplete="new-password"
            aria-describedby="password-repeat-message" [class]="inputClass" />
        </app-form-field>
      </form>
      <ng-container panelFooter>
        <button type="button" class="min-h-11 rounded-lg border border-line bg-surface px-5 font-semibold text-ink hover:bg-canvas" (click)="closed.emit()">
          {{ 'common.actions.cancel' | translate }}
        </button>
        <button type="submit" form="change-password-form" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
          {{ (saving() ? 'common.actions.saving' : 'account.password.submit') | translate }}
        </button>
      </ng-container>
    </app-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordPanelComponent {
  readonly closed = output<void>();

  private readonly auth = inject(AuthStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);

  protected readonly inputClass = 'block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink';
  protected readonly form = new FormGroup(
    {
      old_password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      new_password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
      repeat: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: repeatMatches },
  );
  protected readonly formErrors = signal<string[]>([]);
  protected readonly saving = signal(false);

  protected async save(): Promise<void> {
    this.formErrors.set([]);
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    const { old_password, new_password } = this.form.getRawValue();
    this.saving.set(true);
    const result = await this.auth.changePassword(old_password, new_password);
    this.saving.set(false);
    if (result.ok) {
      this.toasts.show('account.password.changed', 'info');
      this.closed.emit();
    } else if (result.error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form, result.error));
    } else if (result.error.status !== 403 && result.error.status < 500 && result.error.status !== 0) {
      this.formErrors.set([result.error.detail ?? this.translate.instant(result.error.messageKey)]);
    }
  }
}
