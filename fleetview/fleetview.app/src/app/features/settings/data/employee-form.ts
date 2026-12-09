import { FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

import { EmployeeAccount, EmployeeAccountRequest, RoleName } from '../../../core/api/models';

export const ROLE_NAMES: readonly RoleName[] = ['employee', 'fleet_manager', 'admin'];

/** Django verlangt mindestens 8 Zeichen; die übrigen Regeln prüft das Backend */
export const PASSWORD_MIN_LENGTH = 8;

export type RolesGroup = FormGroup<Record<RoleName, FormControl<boolean>>>;

export type EmployeeForm = FormGroup<{
  employee_number: FormControl<string>;
  first_name: FormControl<string>;
  last_name: FormControl<string>;
  email: FormControl<string>;
  department_id: FormControl<number | null>;
  roles: RolesGroup;
  is_active: FormControl<boolean>;
  password: FormControl<string>;
}>;

const atLeastOneRole: ValidatorFn = (group): ValidationErrors | null =>
  Object.values((group as RolesGroup).getRawValue()).some(Boolean) ? null : { noRole: true };

export function createEmployeeForm(isNew: boolean): EmployeeForm {
  const text = (validators = [Validators.required]) => new FormControl('', { nonNullable: true, validators });
  return new FormGroup({
    employee_number: text([Validators.required, Validators.maxLength(20)]),
    first_name: text([Validators.required, Validators.maxLength(150)]),
    last_name: text([Validators.required, Validators.maxLength(150)]),
    email: text([Validators.required, Validators.email]),
    department_id: new FormControl<number | null>(null),
    roles: new FormGroup(
      {
        employee: new FormControl(true, { nonNullable: true }),
        fleet_manager: new FormControl(false, { nonNullable: true }),
        admin: new FormControl(false, { nonNullable: true }),
      },
      { validators: atLeastOneRole },
    ),
    is_active: new FormControl(true, { nonNullable: true }),
    password: new FormControl('', {
      nonNullable: true,
      validators: isNew
        ? [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH)]
        : [Validators.minLength(PASSWORD_MIN_LENGTH)],
    }),
  });
}

export function toEmployeeFormValue(account: EmployeeAccount): ReturnType<EmployeeForm['getRawValue']> {
  return {
    employee_number: account.employee_number,
    first_name: account.first_name,
    last_name: account.last_name,
    email: account.email,
    department_id: account.department?.id ?? null,
    roles: { employee: account.roles.includes('employee'), fleet_manager: account.roles.includes('fleet_manager'), admin: account.roles.includes('admin') },
    is_active: account.is_active ?? true,
    password: '',
  };
}

export function toEmployeeRequest(value: ReturnType<EmployeeForm['getRawValue']>): EmployeeAccountRequest {
  const body: EmployeeAccountRequest = {
    employee_number: value.employee_number.trim(),
    first_name: value.first_name.trim(),
    last_name: value.last_name.trim(),
    email: value.email.trim(),
    department_id: value.department_id,
    roles: ROLE_NAMES.filter((role) => value.roles[role]),
    is_active: value.is_active,
  };
  if (value.password) body.password = value.password;
  return body;
}
