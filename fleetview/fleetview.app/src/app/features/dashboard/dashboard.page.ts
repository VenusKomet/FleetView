import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PagePlaceholderComponent } from '../../shared/ui/page-placeholder/page-placeholder';

/** Platzhalter – Inhalt folgt in einem späteren Schritt (siehe docs/architektur.md, Umsetzungsreihenfolge). */
@Component({
  selector: 'app-dashboard-page',
  imports: [PagePlaceholderComponent],
  template: '<app-page-placeholder titleKey="dashboard.title" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage {}
