import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { EmployeeRef } from '../../../core/api/models';
import { Conflict } from '../../../core/usage/usage-rules';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { SidePanelComponent } from '../../../shared/ui/side-panel/side-panel';
import { BookingForm } from '../data/booking-form';

export interface VehicleOption {
  readonly id: number;
  readonly label: string;
}

/** Buchungsformular im Seitenpanel (Darstellung). Prüfen und Speichern übernimmt der BookingEditor. */
@Component({
  selector: 'app-booking-form-panel',
  imports: [DatePipe, ReactiveFormsModule, TranslatePipe, FormFieldComponent, PeriodComponent, SidePanelComponent],
  templateUrl: './booking-form-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingFormPanelComponent {
  readonly form = input.required<BookingForm>();
  readonly isNew = input(true);
  readonly vehicles = input.required<readonly VehicleOption[]>();
  /** Fahrer zur Auswahl; leer = Feld ausblenden (Mitarbeiter buchen für sich) */
  readonly employees = input<readonly EmployeeRef[]>([]);
  readonly conflict = input<Conflict | null>(null);
  readonly formErrors = input<readonly string[]>([]);
  readonly saving = input(false);

  readonly save = output<void>();
  readonly applySuggestion = output<void>();
  readonly closed = output<void>();
}
