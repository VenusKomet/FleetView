import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { EmployeeAccount } from '../../../core/api/models';

/** Tab „Mitarbeiter & Rollen“ (nur admin): alle Konten, Bearbeiten im Seitenpanel. */
@Component({
  selector: 'app-employees-tab',
  imports: [TranslatePipe],
  template: `
    <section class="rounded-xl border border-line" aria-labelledby="employees-tab-title">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <h2 id="employees-tab-title" class="text-lg font-semibold text-ink">{{ 'settings.employees.title' | translate }}</h2>
          <p class="text-sm text-ink-muted">{{ 'settings.employees.subtitle' | translate }}</p>
        </div>
        <button type="button" class="min-h-11 shrink-0 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas" (click)="create.emit()">
          {{ 'settings.employees.add' | translate }}
        </button>
      </div>
      @if (loading() && accounts().length === 0) {
        <p class="px-6 py-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-line text-xs font-semibold tracking-wider whitespace-nowrap text-ink-muted uppercase">
                <th scope="col" class="px-6 py-3">{{ 'settings.employees.name' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'settings.employees.number' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'settings.employees.email' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'settings.employees.department' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'settings.employees.roles' | translate }}</th>
                <th scope="col" class="px-4 py-3">{{ 'settings.employees.status' | translate }}</th>
                <th scope="col" class="px-6 py-3"><span class="sr-only">{{ 'common.actions.edit' | translate }}</span></th>
              </tr>
            </thead>
            <tbody>
              @for (a of accounts(); track a.id) {
                <tr class="border-b border-line last:border-b-0" [class.text-ink-muted]="a.is_active === false">
                  <td class="px-6 py-3.5 whitespace-nowrap">
                    <span class="font-semibold" [class.text-ink]="a.is_active !== false">{{ a.first_name }} {{ a.last_name }}</span>
                    @if (!a.has_login) {
                      <span class="block text-sm text-ink-muted">{{ 'settings.employees.noLogin' | translate }}</span>
                    }
                  </td>
                  <td class="px-4 py-3.5 whitespace-nowrap">{{ a.employee_number }}</td>
                  <td class="px-4 py-3.5">{{ a.email }}</td>
                  <td class="px-4 py-3.5 whitespace-nowrap">{{ a.department?.name ?? ('common.empty' | translate) }}</td>
                  <td class="px-4 py-3.5">
                    <span class="flex flex-wrap gap-1">
                      @for (role of a.roles; track role) {
                        <span class="rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap"
                          [class]="role === 'admin' ? 'bg-status-shop text-status-shop-ink' : role === 'fleet_manager' ? 'bg-status-use text-status-use-ink' : 'bg-status-off text-status-off-ink'">
                          {{ 'roles.' + role | translate }}
                        </span>
                      }
                    </span>
                  </td>
                  <td class="px-4 py-3.5 whitespace-nowrap">
                    <span class="rounded-full px-2.5 py-0.5 text-sm font-semibold"
                      [class]="a.is_active === false ? 'bg-status-off text-status-off-ink' : 'bg-status-free text-status-free-ink'">
                      {{ (a.is_active === false ? 'settings.employees.inactive' : 'settings.employees.activeBadge') | translate }}
                    </span>
                  </td>
                  <td class="px-6 py-3.5 text-right">
                    <button type="button" class="min-h-11 rounded-lg px-3 font-semibold text-primary hover:bg-canvas"
                      [attr.aria-label]="'settings.employees.editFor' | translate: { name: a.first_name + ' ' + a.last_name }"
                      (click)="edit.emit(a.id)">
                      {{ 'common.actions.edit' | translate }}
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeesTabComponent {
  readonly accounts = input.required<readonly EmployeeAccount[]>();
  readonly loading = input(false);
  readonly create = output<void>();
  readonly edit = output<number>();
}
