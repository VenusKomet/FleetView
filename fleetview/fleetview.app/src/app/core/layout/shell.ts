import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { LayoutStore } from './layout.store';
import { NavbarComponent } from './navbar';
import { SidebarComponent } from './sidebar';

/**
 * Rahmen um alle angemeldeten Seiten: Navbar oben, Seitenleiste links, nur der Inhalt scrollt.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, TranslatePipe, NavbarComponent, SidebarComponent],
  template: `
    <div class="flex h-dvh flex-col">
      <app-navbar />
      <div class="flex min-h-0 flex-1">
        <app-sidebar />
        @if (layout.mobileNavOpen()) {
          <!-- Abdunklung hinter dem mobilen Menü; Klick schließt es -->
          <button
            type="button"
            class="fixed inset-0 top-16 z-30 bg-ink/40 md:hidden"
            [attr.aria-label]="'layout.closeMenu' | translate"
            (click)="layout.closeMobileNav()"
          ></button>
        }
        <main class="min-w-0 flex-1 overflow-y-auto p-6 md:px-10 md:py-8">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  host: { '(document:keydown.escape)': 'layout.closeMobileNav()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  protected readonly layout = inject(LayoutStore);
}
