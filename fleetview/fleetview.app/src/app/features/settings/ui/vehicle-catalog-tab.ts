import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

import { Manufacturer, VehicleType } from '../../../core/api/models';

/** Was gerade hinzugefügt wird (nur eins zur Zeit) */
export type CatalogDraft =
  | { readonly kind: 'manufacturer' }
  | { readonly kind: 'model'; readonly manufacturerId: number }
  | { readonly kind: 'type' };

/** Tab „Fahrzeugdaten“: Hersteller mit Modellen und Fahrzeugtypen, jeweils mit Fahrzeuganzahl. */
@Component({
  selector: 'app-vehicle-catalog-tab',
  imports: [NgTemplateOutlet, TranslatePipe],
  templateUrl: './vehicle-catalog-tab.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleCatalogTabComponent {
  readonly manufacturers = input.required<readonly Manufacturer[]>();
  readonly vehicleTypes = input.required<readonly VehicleType[]>();
  readonly draft = input<CatalogDraft | null>(null);
  readonly draftError = input<string | null>(null);
  readonly saving = input(false);

  readonly startDraft = output<CatalogDraft>();
  readonly cancelDraft = output<void>();
  readonly submitDraft = output<string>();

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  constructor() {
    // Neues Eingabefeld direkt fokussieren, damit man gleich tippen kann
    afterRenderEffect(() => {
      this.draft();
      this.nameInput()?.nativeElement.focus();
    });
  }

  protected isDraft(kind: CatalogDraft['kind'], manufacturerId?: number): boolean {
    const draft = this.draft();
    if (!draft || draft.kind !== kind) return false;
    return draft.kind !== 'model' || draft.manufacturerId === manufacturerId;
  }

  protected submit(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const name = input.value.trim();
    if (name) this.submitDraft.emit(name);
    else input.focus();
  }
}
