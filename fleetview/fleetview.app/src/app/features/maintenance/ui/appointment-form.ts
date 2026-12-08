import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { ServiceType, Vehicle } from '../../../core/api/models';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { AppointmentFormGroup } from '../data/appointment-form';

/** Darstellung des Terminformulars. Laden, Vorschlag und Speichern macht die Page. */
@Component({
  selector: 'app-appointment-form',
  imports: [ReactiveFormsModule, TranslatePipe, FormFieldComponent],
  templateUrl: './appointment-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentFormComponent {
  readonly form = input.required<AppointmentFormGroup>();
  readonly vehicles = input.required<readonly Vehicle[]>();
  readonly serviceTypes = input.required<readonly ServiceType[]>();
  readonly saving = input(false);
  /** Löschen nur beim Bearbeiten */
  readonly canDelete = input(false);
  /** Meldungen, die keinem Feld zugeordnet sind */
  readonly formErrors = input<readonly string[]>([]);
  /** Fehler „Datum oder km-Stand“ anzeigen (erst nach dem ersten Absenden) */
  readonly showDueError = input(false);

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  readonly deleted = output<void>();
}
