import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Leere Seite mit Titel – Platzhalter, bis das Feature umgesetzt ist. */
@Component({
  selector: 'app-page-placeholder',
  imports: [TranslatePipe],
  template: `
    <h1 class="text-3xl font-semibold text-ink">{{ titleKey() | translate }}</h1>
    <p class="mt-2 text-ink-muted">{{ 'common.placeholder.comingSoon' | translate }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PagePlaceholderComponent {
  readonly titleKey = input.required<string>();
}
