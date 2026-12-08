import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PagePlaceholderComponent } from '../../../shared/ui/page-placeholder/page-placeholder';

/** Platzhalter – Inhalt folgt in einem späteren Schritt (siehe docs/architektur.md, Umsetzungsreihenfolge). */
@Component({
  selector: 'app-my-bookings-page',
  imports: [PagePlaceholderComponent],
  template: '<app-page-placeholder titleKey="usage.myBookings.title" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class MyBookingsPage {}
