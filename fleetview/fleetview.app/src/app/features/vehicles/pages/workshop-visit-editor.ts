import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, output, signal, untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { map, startWith } from 'rxjs';

import { Vehicle } from '../../../core/api/models';
import { ApiError } from '../../../core/http/api-error';
import { ToastStore } from '../../../core/layout/toast.store';
import { toIsoDate } from '../../../core/maintenance/appointment-due';
import { MaintenanceStore } from '../../../core/maintenance/maintenance.store';
import { followUpPreview, totalCost } from '../../../core/maintenance/workshop-visit-rules';
import { WorkshopVisitsStore } from '../../../core/maintenance/workshop-visits.store';
import { MasterDataStore } from '../../../core/master-data/master-data.store';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import { createVisitForm, createVisitItem, resetForNewVisit, resetForVisit, toVisitRequest } from '../data/workshop-visit-form';
import { CompletableAppointment, WorkshopVisitPanelComponent } from '../ui/workshop-visit-panel';

/** API-Felder, deren Meldungen über dem Formular stehen (kein eigenes Feld im Panel) */
const FORM_LEVEL_FIELDS = { items: '-', appointment_ids: '-', vehicle_id: '-' };

/**
 * Werkstattbesuch erfassen oder fortsetzen (Panel im Fahrzeugdetail, nur Fuhrparkleitung).
 * Hält den Formularzustand und entscheidet, welche Termine angehakt sind.
 */
@Component({
  selector: 'app-workshop-visit-editor',
  imports: [WorkshopVisitPanelComponent],
  template: `
    @if (ready()) {
      <app-workshop-visit-panel
        [form]="form"
        [licensePlate]="vehicle().license_plate"
        [isNew]="openVisit() === null"
        [workshops]="masterData.workshops()"
        [serviceTypes]="masterData.serviceTypes()"
        [appointments]="completable()"
        [total]="total()"
        [saving]="visits.saving()"
        [formErrors]="formErrors()"
        (addItem)="addItem()"
        (removeItem)="removeItem($event)"
        (toggleAppointment)="toggle($event)"
        (saveDraft)="saveDraft()"
        (completeVisit)="complete()"
        (closed)="closed.emit()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopVisitEditorComponent {
  readonly vehicle = input.required<Vehicle>();
  /** Termin, der beim Öffnen schon angehakt sein soll (aus der Wartungsseite) */
  readonly preselectAppointmentId = input<number | null>(null);
  readonly closed = output<void>();

  protected readonly visits = inject(WorkshopVisitsStore);
  protected readonly masterData = inject(MasterDataStore);
  private readonly maintenance = inject(MaintenanceStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly form = createVisitForm(this.fb);
  protected readonly formErrors = signal<string[]>([]);
  protected readonly openVisit = computed(() => this.visits.openVisitOf(this.vehicle().id));
  protected readonly ready = computed(
    () => this.visits.loaded() && this.masterData.loaded() && this.maintenance.loaded() && this.initializedFor() !== null,
  );

  private readonly initializedFor = signal<number | null>(null);
  /** vom Nutzer abgehakte Termine – werden nicht wieder automatisch angehakt */
  private readonly manuallyUnchecked = new Set<number>();

  private readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue()), startWith(this.form.getRawValue())), {
    requireSync: true,
  });
  protected readonly total = computed(() => totalCost(this.value().items));

  private readonly openAppointments = computed(() => this.maintenance.dueByVehicle().get(this.vehicle().id) ?? []);

  protected readonly completable = computed<CompletableAppointment[]>(() => {
    const { appointment_ids, end_date, mileage } = this.value();
    const base = end_date || toIsoDate(new Date());
    return this.openAppointments().map((due) => ({
      due,
      checked: appointment_ids.includes(due.appointment.id),
      followUp: followUpPreview(due.appointment.service_type, base, mileage),
    }));
  });

  constructor() {
    void this.visits.load();
    void this.masterData.ensureLoaded();
    void this.maintenance.load();

    // Formular einmal füllen, sobald die Besuche geladen sind: laufender Besuch oder neuer
    effect(() => {
      const vehicle = this.vehicle();
      if (!this.visits.loaded() || this.initializedFor() === vehicle.id) return;
      untracked(() => {
        const open = this.visits.openVisitOf(vehicle.id);
        if (open) resetForVisit(this.form, this.fb, open);
        else resetForNewVisit(this.form, this.fb, vehicle);
        const preselect = this.preselectAppointmentId();
        if (preselect !== null) this.form.controls.appointment_ids.setValue([preselect]);
        this.initializedFor.set(vehicle.id);
      });
    });

    // Position mit der Leistungsart eines offenen Termins → Termin anhaken (außer der Nutzer hat ihn abgehakt)
    effect(() => {
      const typeIds = new Set(this.value().items.map((item) => item.service_type_id));
      const control = this.form.controls.appointment_ids;
      const toAdd = this.openAppointments()
        .map((d) => d.appointment)
        .filter((a) => typeIds.has(a.service_type.id) && !this.manuallyUnchecked.has(a.id) && !control.value.includes(a.id))
        .map((a) => a.id);
      if (toAdd.length > 0) untracked(() => control.setValue([...control.value, ...toAdd]));
    });
  }

  protected addItem(): void {
    this.form.controls.items.push(createVisitItem(this.fb));
  }

  protected removeItem(index: number): void {
    this.form.controls.items.removeAt(index);
  }

  protected toggle(appointmentId: number): void {
    const control = this.form.controls.appointment_ids;
    if (control.value.includes(appointmentId)) {
      this.manuallyUnchecked.add(appointmentId);
      control.setValue(control.value.filter((id) => id !== appointmentId));
    } else {
      this.manuallyUnchecked.delete(appointmentId);
      control.setValue([...control.value, appointmentId]);
    }
  }

  /** Zwischenspeichern: Besuch bleibt offen, „Bis“ wird noch nicht gesetzt. */
  protected async saveDraft(): Promise<void> {
    this.formErrors.set([]);
    const { workshop_id, start_date, mileage } = this.form.controls;
    [workshop_id, start_date, mileage].forEach((c) => c.markAsTouched());
    if (workshop_id.invalid || start_date.invalid || mileage.invalid) {
      this.revealFirstProblem();
      return;
    }

    const result = await this.visits.save(this.openVisit()?.id ?? null, toVisitRequest(this.form.getRawValue(), this.vehicle().id));
    if (result.ok) {
      this.toasts.show('vehicles.visit.savedDraft', 'info');
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  /** Abschließen: braucht „Bis“ und mindestens eine vollständige Position. */
  protected async complete(): Promise<void> {
    this.formErrors.set([]);
    const endDate = this.form.controls.end_date;
    endDate.setValidators(Validators.required);
    endDate.updateValueAndValidity();
    this.form.markAllAsTouched();
    const items = this.form.controls.items;
    const noItems = items.length === 0;
    endDate.clearValidators();
    if (this.form.invalid || noItems) {
      if (noItems) this.formErrors.set([this.translate.instant('vehicles.visit.hints.needsItem')]);
      this.revealFirstProblem();
      return;
    }

    const value = this.form.getRawValue();
    const result = await this.visits.complete(this.openVisit()?.id ?? null, toVisitRequest(value, this.vehicle().id), {
      end_date: value.end_date,
      appointment_ids: value.appointment_ids,
    });
    if (result.ok) {
      const count = result.followUps.length;
      this.toasts.show(
        count === 0 ? 'vehicles.visit.completed' : count === 1 ? 'vehicles.visit.completedOne' : 'vehicles.visit.completedMany',
        'info',
      );
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  /**
   * Das Panel scrollt; der Knopf steht unten, die Meldungen oben. Nach dem Rendern
   * bekommt das erste ungültige Feld den Fokus, sonst wird die Meldung sichtbar gemacht.
   */
  private revealFirstProblem(): void {
    afterNextRender(
      () => {
        const target = this.host.nativeElement.querySelector<HTMLElement>(
          '[role=alert], input.ng-invalid, select.ng-invalid, textarea.ng-invalid',
        );
        if (!target) return;
        if (target.matches('input, select, textarea')) target.focus();
        else target.scrollIntoView({ block: 'nearest' });
      },
      { injector: this.injector },
    );
  }

  private showError(error: ApiError): void {
    if (error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form, error, FORM_LEVEL_FIELDS).map(String));
    } else if (error.status !== 403 && error.status < 500 && error.status !== 0) {
      // 403, 5xx und Netzwerk meldet bereits der errorInterceptor per Toast
      this.formErrors.set([error.detail ?? this.translate.instant(error.messageKey)]);
    }
    this.revealFirstProblem();
  }
}
