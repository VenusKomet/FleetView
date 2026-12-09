import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AppointmentDue } from '../../../core/maintenance/appointment-due';
import { DueTextComponent } from '../../../shared/ui/due-text/due-text';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge';

/** Detailpanel eines fälligen Termins (Raute im Belegungsplan, nur Fuhrparkleitung). */
@Component({
  selector: 'app-appointment-details',
  imports: [RouterLink, TranslatePipe, DueTextComponent, StatusBadgeComponent],
  template: `
    @let a = due().appointment;
    <div class="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
      <div>
        <p class="text-xs font-semibold tracking-wider text-ink-muted uppercase">{{ 'usage.details.appointment' | translate }}</p>
        <h2 class="text-xl font-semibold text-ink">{{ a.vehicle.license_plate }} · {{ a.service_type.name }}</h2>
      </div>
      <app-status-badge kind="appointment" [status]="a.status ?? 'open'" />
    </div>
    <div class="px-6 py-4">
      <app-due-text [due]="due()" />
    </div>
    <div class="flex flex-wrap gap-3 border-t border-line px-6 py-4">
      <a [routerLink]="['/fahrzeuge', a.vehicle.id]" [queryParams]="{ tab: 'historie', werkstatt: 'offen', termin: a.id }"
        class="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-hover">
        {{ 'maintenance.list.recordVisit' | translate }}
      </a>
      <a [routerLink]="['/wartung', a.id, 'bearbeiten']"
        class="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 font-semibold text-ink hover:bg-canvas">
        {{ 'usage.actions.editAppointment' | translate }}
      </a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentDetailsComponent {
  readonly due = input.required<AppointmentDue>();
}
