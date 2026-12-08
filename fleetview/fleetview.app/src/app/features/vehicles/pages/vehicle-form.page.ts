import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, firstValueFrom } from 'rxjs';

import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { mileageNotBelow } from '../../../shared/forms/validators';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import { licensePlateAvailable } from '../data/license-plate-available.validator';
import { createVehicleForm, toVehicleFormValue, toVehicleRequest } from '../data/vehicle-form';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { VehicleFormComponent } from '../ui/vehicle-form';

/** Fahrzeug anlegen (`/fahrzeuge/neu`) oder bearbeiten (`/fahrzeuge/:id/bearbeiten`). Nur Fuhrparkleitung. */
@Component({
  selector: 'app-vehicle-form-page',
  imports: [RouterLink, TranslatePipe, VehicleFormComponent],
  template: `
    <nav [attr.aria-label]="'common.breadcrumb' | translate" class="text-sm">
      <a routerLink="/fahrzeuge" class="font-medium text-primary hover:underline">{{ 'vehicles.list.title' | translate }}</a>
      @if (vehicle(); as v) {
        <span class="text-ink-muted" aria-hidden="true"> / </span>
        <a [routerLink]="['/fahrzeuge', v.id]" class="font-medium text-primary hover:underline">{{ v.license_plate }}</a>
      }
    </nav>
    <h1 class="mt-4 text-3xl font-semibold text-ink">
      {{ (isEdit() ? 'vehicles.form.titleEdit' : 'vehicles.form.titleNew') | translate }}
    </h1>

    @if (ready()) {
      <div class="mt-6 max-w-4xl">
        <app-vehicle-form
          [form]="form"
          [manufacturers]="masterData.manufacturers()"
          [models]="models()"
          [vehicleTypes]="masterData.vehicleTypes()"
          [pools]="masterData.pools()"
          [showPool]="masterData.hasMultiplePools()"
          [saving]="vehicles.saving()"
          [formErrors]="formErrors()"
          (submitted)="save()"
          (cancelled)="cancel()"
        />
      </div>
    } @else if (vehicles.selectedNotFound()) {
      <p class="mt-6 text-ink-muted">{{ 'vehicles.detail.notFound' | translate }}</p>
    } @else if (masterData.errorKey() ?? vehicles.errorKey(); as errorKey) {
      <p class="mt-6 text-danger-ink" role="alert">{{ errorKey | translate }}</p>
    } @else {
      <p class="mt-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class VehicleFormPage {
  /** gesetzt beim Bearbeiten (Route `:id/bearbeiten`), leer beim Anlegen */
  readonly id = input(null, { transform: (value: unknown) => (value == null ? null : numberAttribute(value)) });

  protected readonly vehicles = inject(VehiclesStore);
  protected readonly masterData = inject(MasterDataStore);
  private readonly router = inject(Router);

  protected readonly form = createVehicleForm(inject(NonNullableFormBuilder));
  protected readonly formErrors = signal<string[]>([]);
  protected readonly isEdit = computed(() => this.id() !== null);
  protected readonly vehicle = computed(() => (this.isEdit() ? this.vehicles.selected() : null));

  /** Formular erst zeigen, wenn Stammdaten (und beim Bearbeiten das Fahrzeug) geladen sind */
  protected readonly ready = computed(() => this.masterData.loaded() && (!this.isEdit() || this.vehicle() !== null));

  private readonly manufacturerId = toSignal(this.form.controls.manufacturer_id.valueChanges, { initialValue: null });
  protected readonly models = computed(() => this.masterData.modelsOf(this.manufacturerId()));

  constructor() {
    void this.masterData.ensureLoaded();

    // Neues Kennzeichen beim Tippen gegen die API prüfen (das eigene beim Bearbeiten ausgenommen)
    this.form.controls.license_plate.addAsyncValidators(
      licensePlateAvailable((plate) => this.vehicles.isLicensePlateTaken(plate, this.id())),
    );

    // Hersteller gewechselt → Modell zurücksetzen; ohne Hersteller ist die Modellauswahl gesperrt
    const modelControl = this.form.controls.model_id;
    modelControl.disable();
    this.form.controls.manufacturer_id.valueChanges.pipe(takeUntilDestroyed()).subscribe((manufacturerId) => {
      modelControl.reset(null);
      if (manufacturerId === null) modelControl.disable();
      else modelControl.enable();
    });

    effect(() => {
      const id = this.id();
      if (id !== null) untracked(() => void this.vehicles.select(id));
    });

    // Beim Bearbeiten: Formular einmal mit dem geladenen Fahrzeug füllen
    let filledFor: number | null = null;
    effect(() => {
      const vehicle = this.vehicle();
      if (!vehicle || filledFor === vehicle.id) return;
      filledFor = vehicle.id;
      untracked(() => {
        this.form.reset(toVehicleFormValue(vehicle));
        this.form.controls.mileage.addValidators(mileageNotBelow(vehicle.mileage));
        this.form.controls.mileage.updateValueAndValidity();
      });
    });
  }

  protected async save(): Promise<void> {
    this.formErrors.set([]);
    this.form.markAllAsTouched();
    if (this.form.pending) {
      await firstValueFrom(this.form.statusChanges.pipe(filter((status) => status !== 'PENDING')));
    }
    if (this.form.invalid) return;

    const result = await this.vehicles.save(this.id(), toVehicleRequest(this.form.getRawValue()));
    if (result.ok) {
      await this.router.navigate(['/fahrzeuge', result.vehicle.id]);
      return;
    }
    if (result.error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form, result.error));
    } else if (result.error.status !== 403 && result.error.status < 500 && result.error.status !== 0) {
      // 403, 5xx und Netzwerk meldet bereits der errorInterceptor per Toast
      this.formErrors.set([result.error.detail ?? result.error.messageKey]);
    }
  }

  protected cancel(): void {
    const id = this.id();
    void this.router.navigate(id === null ? ['/fahrzeuge'] : ['/fahrzeuge', id]);
  }
}
