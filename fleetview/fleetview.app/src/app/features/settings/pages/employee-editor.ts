import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, output,
  signal, untracked,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { ApiError } from '../../../core/http/api-error';
import { ToastStore } from '../../../core/layout/toast.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import { EmployeeAccountsStore } from '../data/employee-accounts.store';
import { createEmployeeForm, toEmployeeFormValue, toEmployeeRequest } from '../data/employee-form';
import { EmployeeFormPanelComponent } from '../ui/employee-form-panel';

const FIELD_MAP = { department_id: 'department_id', roles: 'roles' };

/** Container fürs Mitarbeiterpanel: Formular füllen, speichern, Fehler zuordnen. */
@Component({
  selector: 'app-employee-editor',
  imports: [EmployeeFormPanelComponent],
  template: `
    <app-employee-form-panel
      [form]="form()"
      [isNew]="accountId() === null"
      [isSelf]="isSelf()"
      [name]="name()"
      [departments]="masterData.departments()"
      [formErrors]="formErrors()"
      [saving]="accounts.saving()"
      (save)="save()"
      (closed)="closed.emit()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeEditorComponent {
  /** null = neues Konto */
  readonly accountId = input.required<number | null>();
  readonly closed = output<void>();

  protected readonly accounts = inject(EmployeeAccountsStore);
  protected readonly masterData = inject(MasterDataStore);
  private readonly auth = inject(AuthStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly form = signal(createEmployeeForm(true));
  protected readonly formErrors = signal<string[]>([]);

  private readonly account = computed(() => {
    const id = this.accountId();
    return id === null ? null : this.accounts.byId(id);
  });
  protected readonly isSelf = computed(() => this.accountId() !== null && this.accountId() === this.auth.employeeId());
  protected readonly name = computed(() => {
    const a = this.account();
    return a ? `${a.first_name} ${a.last_name}` : '';
  });

  constructor() {
    effect(() => {
      const id = this.accountId();
      const account = this.account();
      untracked(() => {
        const form = createEmployeeForm(id === null);
        if (account) form.reset(toEmployeeFormValue(account));
        if (this.isSelf()) form.controls.is_active.disable();
        this.form.set(form);
        this.formErrors.set([]);
      });
    });
  }

  protected async save(): Promise<void> {
    this.formErrors.set([]);
    const form = this.form();
    form.markAllAsTouched();
    if (form.invalid) {
      this.revealFirstProblem();
      return;
    }
    const isNew = this.accountId() === null;
    const result = await this.accounts.save(this.accountId(), toEmployeeRequest(form.getRawValue()));
    if (result.ok) {
      this.toasts.show(isNew ? 'settings.employees.created' : 'settings.employees.saved', 'info');
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  private showError(error: ApiError): void {
    if (error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form(), error, FIELD_MAP));
    } else if (error.status !== 403 && error.status < 500 && error.status !== 0) {
      // 403, 5xx und Netzwerk meldet bereits der errorInterceptor per Toast
      this.formErrors.set([error.detail ?? this.translate.instant(error.messageKey)]);
    }
    this.revealFirstProblem();
  }

  /** Erstes ungültiges Feld fokussieren, sonst die Meldung sichtbar machen */
  private revealFirstProblem(): void {
    afterNextRender(
      () => {
        const target = this.host.nativeElement.querySelector<HTMLElement>(
          '[role=alert], input.ng-invalid, select.ng-invalid, fieldset.ng-invalid input',
        );
        if (!target) return;
        if (target.matches('input, select')) target.focus();
        else target.scrollIntoView({ block: 'nearest' });
      },
      { injector: this.injector },
    );
  }
}
