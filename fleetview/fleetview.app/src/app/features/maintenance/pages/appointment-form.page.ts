import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { merge } from 'rxjs';

import { ApiError } from '../../../core/http/api-error';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import { createAppointmentForm, suggestDue, toAppointmentFormValue, toAppointmentRequest } from '../data/appointment-form';
import { AppointmentFormComponent } from '../ui/appointment-form';

const toId = (value: unknown) => (value == null || value === '' ? null : numberAttribute(value));

/**
 * Termin planen (`/wartung/neu`, optional `?fahrzeug=<id>`) oder bearbeiten (`/wartung/:id/bearbeiten`).
 * Nur Fuhrparkleitung.
 */
@Component({
  selector: 'app-appointment-form-page',
  imports: [RouterLink, TranslatePipe, AppointmentFormComponent],
  template: `
    <nav [attr.aria-label]="'common.breadcrumb' | translate" class="text-sm">
      <a routerLink="/wartung" class="font-medium text-primary hover:underline">{{ 'maintenance.title' | translate }}</a>
    </nav>
    <h1 class="mt-4 text-3xl font-semibold text-ink">
      {{ (isEdit() ? 'maintenance.form.titleEdit' : 'maintenance.form.titleNew') | translate }}
    </h1>

    @if (ready()) {
      <div class="mt-6 max-w-4xl">
        <app-appointment-form
          [form]="form"
          [vehicles]="vehicleOptions()"
          [serviceTypes]="masterData.serviceTypes()"
          [saving]="maintenance.saving()"
          [canDelete]="isEdit()"
          [formErrors]="formErrors()"
          [showDueError]="showDueError()"
          (submitted)="save()"
          (cancelled)="back()"
          (deleted)="remove()"
        />
      </div>
    } @else if (notFound()) {
      <p class="mt-6 text-ink-muted">{{ 'maintenance.form.notFound' | translate }}</p>
    } @else if (masterData.errorKey() ?? vehicles.errorKey() ?? maintenance.errorKey(); as errorKey) {
      <p class="mt-6 text-danger-ink" role="alert">{{ errorKey | translate }}</p>
    } @else {
      <p class="mt-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AppointmentFormPage {
  /** gesetzt beim Bearbeiten (Route `:id/bearbeiten`) */
  readonly id = input(null, { transform: toId });
  /** Query-Parameter `?fahrzeug=` zum Vorbelegen beim Anlegen */
  readonly fahrzeug = input(null, { transform: toId });

  protected readonly maintenance = inject(MaintenanceStore);
  protected readonly masterData = inject(MasterDataStore);
  protected readonly vehicles = inject(VehiclesStore);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  protected readonly form = createAppointmentForm(inject(NonNullableFormBuilder));
  protected readonly formErrors = signal<string[]>([]);
  protected readonly showDueError = signal(false);
  protected readonly isEdit = computed(() => this.id() !== null);
  private readonly appointment = computed(() => {
    const id = this.id();
    return id === null || !this.maintenance.loaded() ? null : this.maintenance.byId(id);
  });
  protected readonly notFound = computed(() => this.isEdit() && this.maintenance.loaded() && this.appointment() === null);

  /** Ausgemusterte Fahrzeuge bekommen keine neuen Termine (beim Bearbeiten bleibt das eigene wählbar) */
  protected readonly vehicleOptions = computed(() => {
    const ownId = this.appointment()?.vehicle.id;
    return this.vehicles.sorted().filter((v) => v.status !== 'decommissioned' || v.id === ownId);
  });

  protected readonly ready = computed(
    () =>
      this.masterData.loaded() &&
      this.vehicles.loaded() &&
      this.maintenance.loaded() &&
      (!this.isEdit() || this.appointment() !== null),
  );

  constructor() {
    void this.masterData.ensureLoaded();
    void this.vehicles.load();
    void this.maintenance.load();

    // Leistungsart oder Fahrzeug gewählt → Datum und km-Stand aus dem Intervall vorschlagen
    const { vehicle_id, service_type_id } = this.form.controls;
    merge(vehicle_id.valueChanges, service_type_id.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.applySuggestion());

    // Hinweis „Datum oder km-Stand“ wieder neutral, sobald eins davon gesetzt ist
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.showDueError()) this.showDueError.set(this.form.hasError('dueDateOrMileage'));
    });

    // Anlegen: Fahrzeug aus dem Query-Parameter vorbelegen
    effect(() => {
      const vehicleId = this.fahrzeug();
      if (vehicleId !== null && !this.isEdit()) untracked(() => vehicle_id.setValue(vehicleId));
    });

    // Bearbeiten: Formular einmal mit dem geladenen Termin füllen (ohne Vorschlag auszulösen)
    let filledFor: number | null = null;
    effect(() => {
      const appointment = this.appointment();
      if (!appointment || filledFor === appointment.id) return;
      filledFor = appointment.id;
      untracked(() => this.form.reset(toAppointmentFormValue(appointment), { emitEvent: false }));
    });
  }

  private applySuggestion(): void {
    const { vehicle_id, service_type_id, due_date, due_mileage } = this.form.controls;
    const serviceType = this.masterData.serviceTypes().find((t) => t.id === service_type_id.value);
    if (!serviceType) return;
    const vehicle = this.vehicles.vehicles().find((v) => v.id === vehicle_id.value);
    const suggestion = suggestDue(serviceType, vehicle?.mileage ?? null, new Date());
    due_date.setValue(suggestion.due_date);
    due_mileage.setValue(suggestion.due_mileage);
  }

  protected async save(): Promise<void> {
    this.formErrors.set([]);
    this.form.markAllAsTouched();
    this.showDueError.set(this.form.hasError('dueDateOrMileage'));
    if (this.form.invalid) return;

    const result = await this.maintenance.save(this.id(), toAppointmentRequest(this.form.getRawValue()));
    if (result.ok) {
      this.back();
      return;
    }
    this.showError(result.error);
  }

  protected async remove(): Promise<void> {
    const id = this.id();
    if (id === null || !confirm(this.translate.instant('maintenance.form.confirmDelete'))) return;
    const result = await this.maintenance.remove(id);
    if (result.ok) this.back();
    else this.showError(result.error);
  }

  private showError(error: ApiError): void {
    if (error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form, error));
    } else if (error.status !== 403 && error.status < 500 && error.status !== 0) {
      // 403, 5xx und Netzwerk meldet bereits der errorInterceptor per Toast
      this.formErrors.set([error.detail ?? this.translate.instant(error.messageKey)]);
    }
  }

  protected back(): void {
    void this.router.navigate(['/wartung']);
  }
}
