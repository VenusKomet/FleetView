import { DatePipe, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, effect, input, output, signal, untracked, viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { Booking } from '../../../core/api/models';
import { PeriodComponent } from '../../../shared/ui/period/period';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/**
 * Karte „Nächste Buchung“ bzw. „Laufende Fahrt“: Abholen → Zurückgeben, jeweils mit km-Stand.
 * Der km-Stand wird mit dem aktuellen Wert des Fahrzeugs vorbelegt.
 */
@Component({
  selector: 'app-current-booking-card',
  imports: [DatePipe, DecimalPipe, TranslatePipe, PeriodComponent, StatusBadgeComponent],
  template: `
    @let b = booking();
    @let running = b.status === 'active';
    <section class="rounded-xl border border-line bg-surface" aria-labelledby="current-booking-title">
      <div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <p class="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {{ (running ? 'usage.myBookings.current' : 'usage.myBookings.next') | translate }}
          </p>
          <h2 id="current-booking-title" class="text-2xl font-semibold text-ink">
            {{ b.vehicle.license_plate }} · {{ b.vehicle.manufacturer }} {{ b.vehicle.model }}
          </h2>
        </div>
        <app-status-badge kind="booking" [status]="b.status" />
      </div>

      <div class="px-6 py-5">
        <dl class="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt class="text-sm text-ink-muted">{{ 'usage.details.period' | translate }}</dt>
            <dd class="text-lg text-ink"><app-period [start]="b.start_at" [end]="b.end_at" /></dd>
          </div>
          <div>
            <dt class="text-sm text-ink-muted">{{ 'usage.details.purpose' | translate }}</dt>
            <dd class="text-lg text-ink">{{ b.purpose }}</dd>
          </div>
          <div>
            <dt class="text-sm text-ink-muted">{{ 'usage.myBookings.vehicleType' | translate }}</dt>
            <dd class="text-lg text-ink">{{ b.vehicle.vehicle_type }}</dd>
          </div>
          <div>
            <dt class="text-sm text-ink-muted">{{ 'usage.myBookings.mileageAtPickup' | translate }}</dt>
            <dd class="text-lg text-ink">
              @if (b.mileage_start !== null) {
                {{ 'common.units.km' | translate: { value: (b.mileage_start | number) } }}
              } @else {
                {{ 'usage.myBookings.mileagePending' | translate }}
              }
            </dd>
          </div>
        </dl>

        @if (entering()) {
          <form class="mt-5 flex flex-wrap items-end gap-3" novalidate (submit)="submit($event, km)">
            <div>
              <label for="current-booking-km" class="block text-sm font-medium text-ink">
                {{ (running ? 'usage.myBookings.mileageEnd' : 'usage.myBookings.mileageStart') | translate }}
              </label>
              <input #km id="current-booking-km" type="number" inputmode="numeric" min="0" required
                [value]="running ? '' : b.vehicle.mileage" aria-describedby="current-booking-km-message"
                [attr.aria-invalid]="error() ? true : null"
                class="mt-1.5 block min-h-11 w-48 rounded-lg border border-line bg-surface px-3 text-ink" />
            </div>
            <button type="submit" [disabled]="busy()" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover disabled:opacity-60">
              {{ (running ? 'usage.myBookings.confirmGiveBack' : 'usage.myBookings.confirmPickUp') | translate }}
            </button>
            <button type="button" class="min-h-11 rounded-lg px-3 font-medium text-ink-muted hover:bg-canvas" (click)="entering.set(false)">
              {{ 'common.actions.cancel' | translate }}
            </button>
          </form>
          <p id="current-booking-km-message" class="mt-2 text-sm" [class.text-danger-ink]="error()" [class.text-ink-muted]="!error()"
            [attr.role]="error() ? 'alert' : null">
            {{ error() ?? ((running ? 'usage.myBookings.giveBackHint' : 'usage.myBookings.pickUpHint') | translate) }}
          </p>
        } @else {
          <div class="mt-5 flex flex-wrap gap-3">
            @if (running) {
              <button type="button" class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover" (click)="startEntering()">
                {{ 'usage.myBookings.giveBack' | translate }}
              </button>
            } @else {
              <button type="button" [disabled]="!canPickUp()" (click)="startEntering()"
                class="min-h-11 rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                [attr.aria-describedby]="canPickUp() ? null : 'current-booking-pickup-hint'">
                {{ 'usage.myBookings.pickUp' | translate }}
              </button>
              <button type="button" class="min-h-11 rounded-lg border border-line bg-surface px-5 font-semibold text-ink hover:bg-canvas" (click)="edit.emit()">
                {{ 'usage.actions.edit' | translate }}
              </button>
              <button type="button" [disabled]="busy()" class="min-h-11 rounded-lg border border-danger-ink/40 bg-surface px-5 font-semibold text-danger-ink hover:bg-danger"
                (click)="cancelBooking.emit()">
                {{ 'usage.actions.cancel' | translate }}
              </button>
            }
          </div>
          @if (!running) {
            <p id="current-booking-pickup-hint" class="mt-3 text-sm text-ink-muted">
              @if (canPickUp()) {
                {{ 'usage.myBookings.pickUpHint' | translate }}
              } @else {
                {{ 'usage.myBookings.pickUpFrom' | translate: { date: (b.start_at | date: 'EE, dd.MM.yyyy') } }}
              }
            </p>
          }
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrentBookingCardComponent {
  readonly booking = input.required<Booking>();
  readonly canPickUp = input(false);
  readonly busy = input(false);
  /** Meldung zum km-Stand (Backend) */
  readonly error = input<string | null>(null);

  readonly pickUp = output<number>();
  readonly giveBack = output<number>();
  readonly edit = output<void>();
  readonly cancelBooking = output<void>();

  protected readonly entering = signal(false);
  private readonly kmInput = viewChild<ElementRef<HTMLInputElement>>('km');

  constructor() {
    // nach Abholen oder Zurückgeben (neuer Status) das Eingabefeld wieder schließen
    effect(() => {
      this.booking().status;
      untracked(() => this.entering.set(false));
    });
    afterRenderEffect(() => {
      if (this.entering()) this.kmInput()?.nativeElement.focus();
    });
  }

  protected startEntering(): void {
    this.entering.set(true);
  }

  protected submit(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    if (input.value === '' || !input.checkValidity()) {
      input.focus();
      return;
    }
    const km = Number(input.value);
    if (this.booking().status === 'active') this.giveBack.emit(km);
    else this.pickUp.emit(km);
  }
}
