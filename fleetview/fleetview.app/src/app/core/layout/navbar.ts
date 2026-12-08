import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { AccountMenuComponent } from './account-menu';
import { LayoutStore } from './layout.store';

/** Kopfzeile: links Logo, App- und Firmenname; rechts das Konto-Menü. Auf schmalen Bildschirmen mit Menü-Button. */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, TranslatePipe, IconComponent, AccountMenuComponent],
  template: `
    <header class="flex h-16 items-center justify-between gap-4 border-b border-line bg-surface px-4 md:px-6">
      <div class="flex min-w-0 items-center gap-3">
        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-lg text-ink hover:bg-canvas md:hidden"
          aria-controls="app-sidebar"
          [attr.aria-expanded]="layout.mobileNavOpen()"
          [attr.aria-label]="(layout.mobileNavOpen() ? 'layout.closeMenu' : 'layout.openMenu') | translate"
          (click)="layout.toggleMobileNav()"
        >
          <app-icon [name]="layout.mobileNavOpen() ? 'close' : 'menu'" [size]="22" />
        </button>

        <a routerLink="/" class="flex items-center gap-3" [attr.aria-label]="'layout.home' | translate">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-surface">
            <app-icon name="car" [size]="22" />
          </span>
          <span class="text-lg font-bold text-ink">{{ 'common.app.name' | translate }}</span>
        </a>
        <span class="hidden h-7 border-l border-line sm:block" aria-hidden="true"></span>
        <span class="hidden truncate text-ink-muted sm:block">{{ 'common.app.company' | translate }}</span>
      </div>

      <app-account-menu />
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  protected readonly layout = inject(LayoutStore);
}
