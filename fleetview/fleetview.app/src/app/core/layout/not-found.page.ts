import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

/** Unbekannte Adresse oder ein Bereich, für den die Rolle fehlt (canMatch greift nicht). */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, TranslatePipe],
  template: `
    <div class="max-w-xl">
      <h1 class="text-3xl font-semibold text-ink">{{ 'layout.notFound.title' | translate }}</h1>
      <p class="mt-2 text-ink-muted">{{ 'layout.notFound.text' | translate }}</p>
      <a routerLink="/" class="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-surface hover:bg-primary-hover">
        {{ 'layout.notFound.home' | translate }}
      </a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class NotFoundPage {}
