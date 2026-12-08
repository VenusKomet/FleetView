import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { ServiceType, ServiceTypeRequest } from '../../../core/api/models';
import { ServiceIntervalComponent } from '../../../shared/ui/service-interval/service-interval';

/** Tab „Leistungsarten“: Liste mit Intervallen und eine Zeile zum Hinzufügen. */
@Component({
  selector: 'app-service-types-tab',
  imports: [TranslatePipe, ServiceIntervalComponent],
  template: `
    <section class="max-w-3xl rounded-xl border border-line" aria-labelledby="service-types-tab-title">
      <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <h2 id="service-types-tab-title" class="text-lg font-semibold text-ink">{{ 'settings.serviceTypes.title' | translate }}</h2>
          <p class="text-sm text-ink-muted">{{ 'settings.serviceTypes.subtitle' | translate }}</p>
        </div>
        <button type="button" class="min-h-11 shrink-0 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas" (click)="startDraft.emit()">
          {{ 'settings.serviceTypes.add' | translate }}
        </button>
      </div>

      @if (draftOpen()) {
        <form class="grid gap-3 border-b border-line px-6 py-4 sm:grid-cols-[1fr_8rem_9rem]" (submit)="submit($event, name, months, km)">
          <div>
            <label for="new-service-type-name" class="text-sm font-medium text-ink">{{ 'settings.serviceTypes.name' | translate }}</label>
            <input #name id="new-service-type-name" maxlength="100" autocomplete="off"
              class="mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink" />
          </div>
          <div>
            <label for="new-service-type-months" class="text-sm font-medium text-ink">
              {{ 'settings.serviceTypes.months' | translate }} <span class="font-normal text-ink-muted">{{ 'common.validation.optional' | translate }}</span>
            </label>
            <input #months id="new-service-type-months" type="number" inputmode="numeric" min="1"
              class="mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink" />
          </div>
          <div>
            <label for="new-service-type-km" class="text-sm font-medium text-ink">
              {{ 'settings.serviceTypes.km' | translate }} <span class="font-normal text-ink-muted">{{ 'common.validation.optional' | translate }}</span>
            </label>
            <input #km id="new-service-type-km" type="number" inputmode="numeric" min="1"
              class="mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink" />
          </div>
          @if (draftError()) {
            <p role="alert" class="text-sm text-danger-ink sm:col-span-3">{{ draftError() }}</p>
          }
          <div class="flex gap-2 sm:col-span-3">
            <button type="submit" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
              {{ 'common.actions.add' | translate }}
            </button>
            <button type="button" class="min-h-11 rounded-lg px-3 font-medium text-ink-muted hover:bg-canvas" (click)="cancelDraft.emit()">
              {{ 'common.actions.cancel' | translate }}
            </button>
          </div>
        </form>
      }

      <ul>
        @for (type of serviceTypes(); track type.id) {
          <li class="flex items-center justify-between gap-4 border-b border-line px-6 py-3.5 last:border-b-0">
            <span class="text-ink">{{ type.name }}</span>
            <app-service-interval class="text-right text-ink-muted" [months]="type.interval_months" [km]="type.interval_km" />
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceTypesTabComponent {
  readonly serviceTypes = input.required<readonly ServiceType[]>();
  readonly draftOpen = input(false);
  readonly draftError = input<string | null>(null);
  readonly saving = input(false);

  readonly startDraft = output<void>();
  readonly cancelDraft = output<void>();
  readonly submitDraft = output<ServiceTypeRequest>();

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('name');

  constructor() {
    afterRenderEffect(() => {
      if (this.draftOpen()) this.nameInput()?.nativeElement.focus();
    });
  }

  protected submit(event: Event, name: HTMLInputElement, months: HTMLInputElement, km: HTMLInputElement): void {
    event.preventDefault();
    const trimmed = name.value.trim();
    if (!trimmed) {
      name.focus();
      return;
    }
    this.submitDraft.emit({
      name: trimmed,
      interval_months: months.value ? Number(months.value) : null,
      interval_km: km.value ? Number(km.value) : null,
    });
  }
}
