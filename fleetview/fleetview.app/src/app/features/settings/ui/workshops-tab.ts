import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Workshop, WorkshopRequest } from '../../../core/api/models';

const INPUT_CLASSES = 'mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink';

/** Tab „Werkstätten“: Liste mit Anschrift und ein Formular zum Hinzufügen. */
@Component({
  selector: 'app-workshops-tab',
  imports: [TranslatePipe],
  template: `
    <section class="max-w-3xl rounded-xl border border-line" aria-labelledby="workshops-tab-title">
      <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <h2 id="workshops-tab-title" class="text-lg font-semibold text-ink">{{ 'settings.workshops.title' | translate }}</h2>
          <p class="text-sm text-ink-muted">{{ 'settings.workshops.subtitle' | translate }}</p>
        </div>
        <button type="button" class="min-h-11 shrink-0 rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas" (click)="startDraft.emit()">
          {{ 'settings.workshops.add' | translate }}
        </button>
      </div>

      @if (draftOpen()) {
        <form class="grid gap-3 border-b border-line px-6 py-4 sm:grid-cols-[1fr_7rem]" (submit)="submit($event, name, street, houseNumber, postalCode, city, phone)">
          <div class="sm:col-span-2">
            <label for="new-workshop-name" class="text-sm font-medium text-ink">{{ 'settings.workshops.name' | translate }}</label>
            <input #name id="new-workshop-name" maxlength="100" autocomplete="off" [class]="inputClasses" />
          </div>
          <div>
            <label for="new-workshop-street" class="text-sm font-medium text-ink">
              {{ 'settings.workshops.street' | translate }} <span class="font-normal text-ink-muted">{{ 'common.validation.optional' | translate }}</span>
            </label>
            <input #street id="new-workshop-street" maxlength="100" autocomplete="off" [class]="inputClasses" />
          </div>
          <div>
            <label for="new-workshop-house-number" class="text-sm font-medium text-ink">{{ 'settings.workshops.houseNumber' | translate }}</label>
            <input #houseNumber id="new-workshop-house-number" maxlength="10" autocomplete="off" [class]="inputClasses" />
          </div>
          <div class="grid gap-3 sm:col-span-2 sm:grid-cols-[7rem_1fr]">
            <div>
              <label for="new-workshop-postal-code" class="text-sm font-medium text-ink">{{ 'settings.workshops.postalCode' | translate }}</label>
              <input #postalCode id="new-workshop-postal-code" maxlength="10" inputmode="numeric" autocomplete="off" [class]="inputClasses" />
            </div>
            <div>
              <label for="new-workshop-city" class="text-sm font-medium text-ink">{{ 'settings.workshops.city' | translate }}</label>
              <input #city id="new-workshop-city" maxlength="100" autocomplete="off" [class]="inputClasses" />
            </div>
          </div>
          <div class="sm:col-span-2">
            <label for="new-workshop-phone" class="text-sm font-medium text-ink">
              {{ 'settings.workshops.phone' | translate }} <span class="font-normal text-ink-muted">{{ 'common.validation.optional' | translate }}</span>
            </label>
            <input #phone id="new-workshop-phone" type="tel" maxlength="30" autocomplete="off" [class]="inputClasses" />
          </div>
          @if (draftError()) {
            <p role="alert" class="text-sm text-danger-ink sm:col-span-2">{{ draftError() }}</p>
          }
          <div class="flex gap-2 sm:col-span-2">
            <button type="submit" [disabled]="saving()" class="min-h-11 rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
              {{ 'common.actions.add' | translate }}
            </button>
            <button type="button" class="min-h-11 rounded-lg px-3 font-medium text-ink-muted hover:bg-canvas" (click)="cancelDraft.emit()">
              {{ 'common.actions.cancel' | translate }}
            </button>
          </div>
        </form>
      }

      @if (workshops().length === 0) {
        <p class="px-6 py-4 text-ink-muted">{{ 'settings.workshops.empty' | translate }}</p>
      }
      <ul>
        @for (workshop of workshops(); track workshop.id) {
          <li class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-6 py-3.5 last:border-b-0">
            <span class="font-medium text-ink">{{ workshop.name }}</span>
            <span class="text-ink-muted">
              @if (workshop.street) {
                {{ workshop.street }} {{ workshop.house_number }},
              }
              {{ workshop.postal_code }} {{ workshop.city }}
              @if (workshop.phone) {
                <span aria-hidden="true"> · </span>{{ workshop.phone }}
              }
            </span>
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopsTabComponent {
  readonly workshops = input.required<readonly Workshop[]>();
  readonly draftOpen = input(false);
  readonly draftError = input<string | null>(null);
  readonly saving = input(false);

  readonly startDraft = output<void>();
  readonly cancelDraft = output<void>();
  readonly submitDraft = output<WorkshopRequest>();

  protected readonly inputClasses = INPUT_CLASSES;
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('name');

  constructor() {
    afterRenderEffect(() => {
      if (this.draftOpen()) this.nameInput()?.nativeElement.focus();
    });
  }

  protected submit(
    event: Event,
    name: HTMLInputElement,
    street: HTMLInputElement,
    houseNumber: HTMLInputElement,
    postalCode: HTMLInputElement,
    city: HTMLInputElement,
    phone: HTMLInputElement,
  ): void {
    event.preventDefault();
    const trimmedName = name.value.trim();
    const trimmedCity = city.value.trim();
    // Name und Ort sind Pflicht; das Backend prüft zusätzlich
    if (!trimmedName) {
      name.focus();
      return;
    }
    if (!trimmedCity) {
      city.focus();
      return;
    }
    this.submitDraft.emit({
      name: trimmedName,
      street: street.value.trim(),
      house_number: houseNumber.value.trim(),
      postal_code: postalCode.value.trim(),
      city: trimmedCity,
      phone: phone.value.trim(),
    });
  }
}
