import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Department, VehiclePool } from '../../../core/api/models';

const INPUT = 'block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink';

/** Was gerade bearbeitet wird: neue Abteilung oder Umbenennen einer vorhandenen */
export type DepartmentDraft = { readonly kind: 'department' } | { readonly kind: 'renameDepartment'; readonly id: number };

/** Tab „Abteilungen & Pools“ (nur admin): Abteilungen links, Pools mit Freigaben rechts. */
@Component({
  selector: 'app-departments-pools-tab',
  imports: [TranslatePipe],
  template: `
    <div class="grid items-start gap-6 xl:grid-cols-2">
      <section class="rounded-xl border border-line" aria-labelledby="departments-title">
        <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h2 id="departments-title" class="text-lg font-semibold text-ink">{{ 'settings.departments.title' | translate }}</h2>
            <p class="text-sm text-ink-muted">{{ 'settings.departments.subtitle' | translate }}</p>
          </div>
          <button type="button" class="min-h-11 shrink-0 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas"
            (click)="startDraft.emit({ kind: 'department' })">
            {{ 'settings.departments.add' | translate }}
          </button>
        </div>
        @if (draft()?.kind === 'department') {
          <form class="flex flex-wrap items-end gap-2 border-b border-line px-6 py-4" (submit)="submit($event, newName.value)">
            <div class="min-w-48 flex-1">
              <label for="new-department-name" class="text-sm font-medium text-ink">{{ 'settings.departments.name' | translate }}</label>
              <input #newName #draftInput id="new-department-name" maxlength="100" autocomplete="off" [class]="inputClass" class="mt-1" />
            </div>
            <button type="submit" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
              {{ 'common.actions.add' | translate }}
            </button>
            <button type="button" class="min-h-11 rounded-lg px-3 font-medium text-ink-muted hover:bg-canvas" (click)="cancelDraft.emit()">
              {{ 'common.actions.cancel' | translate }}
            </button>
            @if (draftError()) {
              <p role="alert" class="w-full text-sm text-danger-ink">{{ draftError() }}</p>
            }
          </form>
        }
        <ul>
          @for (d of departments(); track d.id) {
            <li class="border-b border-line px-6 py-3 last:border-b-0">
              @if (isRenaming(d.id)) {
                <form class="flex flex-wrap items-end gap-2" (submit)="submit($event, renameInput.value)">
                  <div class="min-w-48 flex-1">
                    <label [for]="'rename-department-' + d.id" class="text-sm font-medium text-ink">{{ 'settings.departments.name' | translate }}</label>
                    <input #renameInput #draftInput [id]="'rename-department-' + d.id" maxlength="100" autocomplete="off" [value]="d.name" [class]="inputClass" class="mt-1" />
                  </div>
                  <button type="submit" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
                    {{ 'common.actions.save' | translate }}
                  </button>
                  <button type="button" class="min-h-11 rounded-lg px-3 font-medium text-ink-muted hover:bg-canvas" (click)="cancelDraft.emit()">
                    {{ 'common.actions.cancel' | translate }}
                  </button>
                  @if (draftError()) {
                    <p role="alert" class="w-full text-sm text-danger-ink">{{ draftError() }}</p>
                  }
                </form>
              } @else {
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="font-medium text-ink">{{ d.name }}</span>
                    <span class="ml-2 text-ink-muted">{{ 'settings.departments.employeeCount' | translate: { count: d.employee_count } }}</span>
                  </div>
                  <div class="flex gap-1">
                    <button type="button" class="min-h-11 rounded-lg px-3 font-semibold text-primary hover:bg-canvas"
                      [attr.aria-label]="'settings.departments.renameFor' | translate: { name: d.name }"
                      (click)="startDraft.emit({ kind: 'renameDepartment', id: d.id })">
                      {{ 'settings.departments.rename' | translate }}
                    </button>
                    @if (d.employee_count === 0) {
                      <button type="button" class="min-h-11 rounded-lg px-3 font-semibold text-danger-ink hover:bg-danger"
                        [attr.aria-label]="'settings.departments.deleteFor' | translate: { name: d.name }"
                        [disabled]="saving()" (click)="remove.emit(d)">
                        {{ 'common.actions.delete' | translate }}
                      </button>
                    }
                  </div>
                </div>
              }
            </li>
          } @empty {
            <li class="px-6 py-4 text-ink-muted">{{ 'settings.departments.empty' | translate }}</li>
          }
        </ul>
        @if (removeError()) {
          <p role="alert" class="border-t border-line px-6 py-3 text-sm text-danger-ink">{{ removeError() }}</p>
        }
      </section>

      <section class="rounded-xl border border-line" aria-labelledby="pools-title">
        <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h2 id="pools-title" class="text-lg font-semibold text-ink">{{ 'settings.pools.title' | translate }}</h2>
            <p class="text-sm text-ink-muted">{{ 'settings.pools.subtitle' | translate }}</p>
          </div>
          <button type="button" class="min-h-11 shrink-0 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas" (click)="createPool.emit()">
            {{ 'settings.pools.add' | translate }}
          </button>
        </div>
        <ul>
          @for (p of pools(); track p.id) {
            <li class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3 last:border-b-0">
              <div class="min-w-0">
                <span class="font-medium text-ink">{{ p.name }}</span>
                <span class="ml-2 text-ink-muted">{{ 'settings.vehicleData.vehicleCount' | translate: { count: p.vehicle_count } }}</span>
                <p class="text-sm text-ink-muted">
                  @if (p.is_company_wide) {
                    {{ 'settings.pools.companyWide' | translate }}
                  } @else if (p.departments.length > 0) {
                    {{ 'settings.pools.bookableBy' | translate: { departments: namesOf(p) } }}
                  } @else {
                    {{ 'settings.pools.nobody' | translate }}
                  }
                </p>
              </div>
              <button type="button" class="min-h-11 rounded-lg px-3 font-semibold text-primary hover:bg-canvas"
                [attr.aria-label]="'settings.pools.editFor' | translate: { name: p.name }" (click)="editPool.emit(p.id)">
                {{ 'common.actions.edit' | translate }}
              </button>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartmentsPoolsTabComponent {
  readonly departments = input.required<readonly Department[]>();
  readonly pools = input.required<readonly VehiclePool[]>();
  readonly draft = input<DepartmentDraft | null>(null);
  readonly draftError = input<string | null>(null);
  readonly removeError = input<string | null>(null);
  readonly saving = input(false);

  readonly startDraft = output<DepartmentDraft>();
  readonly cancelDraft = output<void>();
  readonly submitDraft = output<string>();
  readonly remove = output<Department>();
  readonly createPool = output<void>();
  readonly editPool = output<number>();

  protected readonly inputClass = INPUT;
  private readonly draftInput = viewChild<ElementRef<HTMLInputElement>>('draftInput');

  constructor() {
    // Beim Öffnen einer Eingabe den Fokus hineinsetzen
    afterRenderEffect(() => this.draftInput()?.nativeElement.focus());
  }

  protected isRenaming(id: number): boolean {
    const draft = this.draft();
    return draft?.kind === 'renameDepartment' && draft.id === id;
  }

  protected namesOf(pool: VehiclePool): string {
    return pool.departments.map((d) => d.name).join(', ');
  }

  protected submit(event: Event, name: string): void {
    event.preventDefault();
    this.submitDraft.emit(name.trim());
  }
}
