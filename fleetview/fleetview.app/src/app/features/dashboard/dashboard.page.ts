import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Platzhalter für die Übersicht (nur Fuhrparkleitung). Inhalt folgt in Schritt 6. */
@Component({
  selector: 'app-dashboard-page',
  imports: [TranslatePipe],
  template: `
    <h1 class="text-3xl font-semibold text-ink">{{ 'dashboard.title' | translate }}</h1>
    <p class="mt-2 text-ink-muted">{{ 'common.placeholder.comingSoon' | translate }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage {}
