import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { ServiceType, Workshop } from '../../../core/api/models';
import { AppointmentDue } from '../../../core/maintenance/appointment-due';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { IconComponent } from '../../../shared/ui/icon/icon';
import { SidePanelComponent } from '../../../shared/ui/side-panel/side-panel';
import { VisitFormGroup } from '../data/workshop-visit-form';

/** Offener Termin mit Vorschau des Folgetermins für den Abschnitt „Mit diesem Besuch erledigt“ */
export interface CompletableAppointment {
  readonly due: AppointmentDue;
  readonly checked: boolean;
  readonly followUp: { due_date: string | null; due_mileage: number | null } | null;
}

/** Werkstatt-Panel (Darstellung). Speichern, Vorschau und Anhaken entscheidet die Seite. */
@Component({
  selector: 'app-workshop-visit-panel',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, ReactiveFormsModule, TranslatePipe, FormFieldComponent, IconComponent, SidePanelComponent],
  templateUrl: './workshop-visit-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopVisitPanelComponent {
  readonly form = input.required<VisitFormGroup>();
  readonly licensePlate = input.required<string>();
  readonly isNew = input(true);
  readonly workshops = input.required<readonly Workshop[]>();
  readonly serviceTypes = input.required<readonly ServiceType[]>();
  readonly appointments = input.required<readonly CompletableAppointment[]>();
  readonly total = input(0);
  readonly saving = input(false);
  readonly formErrors = input<readonly string[]>([]);

  readonly addItem = output<void>();
  readonly removeItem = output<number>();
  readonly toggleAppointment = output<number>();
  readonly saveDraft = output<void>();
  readonly completeVisit = output<void>();
  readonly closed = output<void>();
}
