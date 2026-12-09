import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, output, signal, untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import { AuthStore } from '../../../core/auth/auth.store';
import { ApiError } from '../../../core/http/api-error';
import { ToastStore } from '../../../core/layout/toast.store';
import { startOfDay } from '../../../core/maintenance/appointment-due';
import { UsageStore } from '../../../core/usage/usage.store';
import { VehiclesStore } from '../../../core/vehicles/vehicles.store';
import { applyServerErrors } from '../../../shared/forms/server-errors';
import {
  BookingFormValue, createBookingForm, periodOf, periodToFormValue, suggestPeriod, toBookingFormValue, toBookingRequest,
} from '../data/booking-form';
import { BookingFormPanelComponent, VehicleOption } from '../ui/booking-form-panel';

/** API-Felder → Formularfelder */
const FIELD_MAP = { start_at: 'start_date', end_at: 'end_date' };

/**
 * Buchung anlegen oder ändern (Seitenpanel im Belegungsplan). Prüft vorab auf Überschneidungen
 * und schlägt das nächste freie Zeitfenster vor; das Backend prüft trotzdem.
 */
@Component({
  selector: 'app-booking-editor',
  imports: [BookingFormPanelComponent],
  template: `
    @if (ready()) {
      <app-booking-form-panel
        [form]="form"
        [isNew]="bookingId() === null"
        [vehicles]="vehicleOptions()"
        [employees]="usage.employees()"
        [conflict]="conflict()"
        [formErrors]="formErrors()"
        [saving]="usage.saving()"
        (save)="save()"
        (applySuggestion)="applySuggestion()"
        (closed)="closed.emit()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingEditorComponent {
  /** null = neue Buchung */
  readonly bookingId = input<number | null>(null);
  /** Vorbelegung aus dem Klick auf einen freien Tag */
  readonly vehicleId = input<number | null>(null);
  readonly day = input<Date | null>(null);
  readonly closed = output<void>();

  protected readonly usage = inject(UsageStore);
  private readonly vehicles = inject(VehiclesStore);
  private readonly auth = inject(AuthStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly form = createBookingForm(inject(NonNullableFormBuilder));
  protected readonly formErrors = signal<string[]>([]);
  private readonly initialized = signal(false);
  private readonly today = startOfDay(new Date());

  private readonly booking = computed(() => {
    const id = this.bookingId();
    return id === null ? null : this.usage.byId(id);
  });
  protected readonly ready = computed(() => this.initialized() && this.vehicles.loaded());

  /** buchbar: nicht außer Dienst, nicht gesperrt – das Fahrzeug der geänderten Buchung bleibt wählbar */
  protected readonly vehicleOptions = computed<VehicleOption[]>(() => {
    const current = this.booking()?.vehicle.id;
    return this.vehicles
      .sorted()
      .filter((v) => v.id === current || (v.status !== 'decommissioned' && v.status !== 'blocked'))
      .map((v) => ({ id: v.id, label: `${v.license_plate} · ${v.manufacturer.name} ${v.model.name}` }));
  });

  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly conflict = computed(() => {
    const value = this.value() as Partial<BookingFormValue>;
    const period = periodOf(value);
    if (!value.vehicle_id || !period || period.end <= period.start) return null;
    return this.usage.conflictFor(value.vehicle_id, period, this.bookingId(), this.today);
  });

  constructor() {
    void this.usage.loadEmployees();
    // Formular einmal füllen, sobald die Buchung (beim Ändern) bekannt ist
    effect(() => {
      if (this.initialized()) return;
      const id = this.bookingId();
      const booking = this.booking();
      if (id !== null && !booking) return;
      untracked(() => {
        if (booking) {
          this.form.reset(toBookingFormValue(booking));
        } else {
          const day = this.day() ?? new Date();
          this.form.reset({
            ...this.form.getRawValue(),
            vehicle_id: this.vehicleId(),
            driver_id: this.auth.employeeId(),
            ...periodToFormValue(suggestPeriod(day, new Date())),
          });
        }
        this.initialized.set(true);
      });
    });
  }

  protected applySuggestion(): void {
    const next = this.conflict()?.nextFree;
    if (next) this.form.patchValue(periodToFormValue(next));
  }

  protected async save(): Promise<void> {
    this.formErrors.set([]);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.revealFirstProblem();
      return;
    }
    const result = await this.usage.save(this.bookingId(), toBookingRequest(this.form.getRawValue(), this.auth.isFleetManager()));
    if (result.ok) {
      this.toasts.show(this.bookingId() === null ? 'usage.form.created' : 'usage.form.saved', 'info');
      this.closed.emit();
    } else {
      this.showError(result.error);
    }
  }

  private showError(error: ApiError): void {
    if (error.status === 400) {
      this.formErrors.set(applyServerErrors(this.form, error, FIELD_MAP));
    } else if (error.status !== 403 && error.status < 500 && error.status !== 0) {
      // 403, 5xx und Netzwerk meldet bereits der errorInterceptor per Toast
      this.formErrors.set([error.detail ?? this.translate.instant(error.messageKey)]);
    }
    this.revealFirstProblem();
  }

  /** Erstes ungültiges Feld fokussieren, sonst die Meldung sichtbar machen */
  private revealFirstProblem(): void {
    afterNextRender(
      () => {
        const target = this.host.nativeElement.querySelector<HTMLElement>(
          '[role=alert], input.ng-invalid, select.ng-invalid',
        );
        if (!target) return;
        if (target.matches('input, select')) target.focus();
        else target.scrollIntoView({ block: 'nearest' });
      },
      { injector: this.injector },
    );
  }
}
