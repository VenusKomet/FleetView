import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { Manufacturer, ManufacturerModel, VehiclePool, VehicleType } from '../../../core/api/models';
import { FormFieldComponent } from '../../../shared/forms/form-field';
import { VehicleFormGroup } from '../data/vehicle-form';

/** Darstellung des Fahrzeugformulars. Laden, Speichern und Fehlerzuordnung macht die Page. */
@Component({
  selector: 'app-vehicle-form',
  imports: [ReactiveFormsModule, TranslatePipe, FormFieldComponent],
  templateUrl: './vehicle-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleFormComponent {
  readonly form = input.required<VehicleFormGroup>();
  readonly manufacturers = input.required<readonly Manufacturer[]>();
  /** Modelle des gewählten Herstellers */
  readonly models = input.required<readonly ManufacturerModel[]>();
  readonly vehicleTypes = input.required<readonly VehicleType[]>();
  readonly pools = input.required<readonly VehiclePool[]>();
  readonly showPool = input(false);
  readonly saving = input(false);
  /** Meldungen, die keinem Feld zugeordnet sind */
  readonly formErrors = input<readonly string[]>([]);

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
