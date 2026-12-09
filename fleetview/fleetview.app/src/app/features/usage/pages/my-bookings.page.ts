import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ApiError } from '../../../core/http/api-error';
import { ToastStore } from '../../../core/layout/toast.store';
import { canPickUp, monthKey } from '../../../core/usage/usage-rules';
import { BookingResult, UsageStore } from '../../../core/usage/usage.store';
import { CurrentBookingCardComponent } from '../ui/current-booking-card';
import { TripHistoryTableComponent } from '../ui/trip-history-table';
import { UpcomingBookingListComponent } from '../ui/upcoming-booking-list';

/** Meine Buchungen: nächste Buchung abholen und zurückgeben, weitere Buchungen, vergangene Fahrten. */
@Component({
  selector: 'app-my-bookings-page',
  imports: [RouterLink, TranslatePipe, CurrentBookingCardComponent, TripHistoryTableComponent, UpcomingBookingListComponent],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-semibold text-ink">{{ 'usage.myBookings.title' | translate }}</h1>
        <p class="mt-1 text-ink-muted">{{ 'usage.myBookings.subtitle' | translate }}</p>
      </div>
      <a routerLink="/belegung" [queryParams]="{ buchen: 'neu' }"
        class="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover">
        {{ 'usage.actions.book' | translate }}
      </a>
    </div>

    @if (usage.errorKey(); as errorKey) {
      <p role="alert" class="mt-6 rounded-lg bg-danger px-4 py-3 text-danger-ink">{{ errorKey | translate }}</p>
    }

    @if (!usage.mineLoaded()) {
      <p class="mt-6 text-ink-muted" role="status">{{ 'common.states.loading' | translate }}</p>
    } @else {
      <div class="mt-6 flex flex-col gap-6">
        @if (usage.nextMine(); as next) {
          <app-current-booking-card
            [booking]="next"
            [canPickUp]="pickUpAllowed()"
            [busy]="usage.saving()"
            [error]="cardError()"
            (pickUp)="pickUp(next.id, $event)"
            (giveBack)="giveBack(next.id, $event)"
            (edit)="edit(next.id)"
            (cancelBooking)="cancel(next.id)"
          />
        } @else {
          <section class="rounded-xl border border-line bg-surface px-6 py-5">
            <p class="text-lg text-ink">{{ 'usage.myBookings.none' | translate }}</p>
            <p class="mt-1 text-ink-muted">
              <a routerLink="/belegung" class="font-medium text-primary hover:underline">{{ 'usage.myBookings.noneAction' | translate }}</a>
            </p>
          </section>
        }

        <app-upcoming-booking-list [bookings]="others()" [busy]="usage.saving()" (edit)="edit($event)" (cancelBooking)="cancel($event)" />
        <app-trip-history-table [trips]="usage.pastMine()" />
        <p class="text-ink-muted">{{ 'usage.myBookings.privacy' | translate }}</p>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class MyBookingsPage {
  protected readonly usage = inject(UsageStore);
  private readonly toasts = inject(ToastStore);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);

  /** alle anstehenden außer der nächsten (die hat ihre eigene Karte) */
  protected readonly others = computed(() => this.usage.upcomingMine().filter((b) => b.id !== this.usage.nextMine()?.id));
  protected readonly pickUpAllowed = computed(() => {
    const next = this.usage.nextMine();
    return next !== null && canPickUp(next, new Date());
  });
  protected readonly cardError = signal<string | null>(null);

  constructor() {
    void this.usage.loadMine(true);
  }

  protected async pickUp(id: number, km: number): Promise<void> {
    this.finish(await this.usage.pickUp(id, km), 'usage.myBookings.pickedUp', 'mileage_start');
  }

  protected async giveBack(id: number, km: number): Promise<void> {
    this.finish(await this.usage.giveBack(id, km), 'usage.myBookings.givenBack', 'mileage_end');
  }

  protected edit(id: number): void {
    const booking = this.usage.byId(id);
    void this.router.navigate(['/belegung'], {
      queryParams: { buchen: id, monat: booking ? monthKey(new Date(booking.start_at)) : null },
    });
  }

  protected async cancel(id: number): Promise<void> {
    if (!confirm(this.translate.instant('usage.actions.confirmCancel'))) return;
    const result = await this.usage.cancel(id);
    if (result.ok) this.toasts.show('usage.actions.cancelled', 'info');
    else if (result.error.status === 400) this.toasts.show(this.messageOf(result.error, null));
  }

  private finish(result: BookingResult, successKey: string, field: string): void {
    if (result.ok) {
      this.cardError.set(null);
      this.toasts.show(successKey, 'info');
    } else if (result.error.status === 400) {
      this.cardError.set(this.messageOf(result.error, field));
    }
  }

  /** Feldmeldung, sonst allgemeine Meldung des Backends */
  private messageOf(error: ApiError, field: string | null): string {
    const fieldMessage = (field && error.fieldErrors[field]?.[0]) || Object.values(error.fieldErrors).flat()[0];
    return fieldMessage ?? error.detail ?? this.translate.instant(error.messageKey);
  }
}
