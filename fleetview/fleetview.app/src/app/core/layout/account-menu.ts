import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { AuthStore } from '../auth/auth.store';
import { ChangePasswordPanelComponent } from './change-password-panel';
import { LANGUAGES, LayoutStore } from './layout.store';

/**
 * Konto-Button rechts in der Navbar mit aufklappendem Menü:
 * Name, Rolle, Personalnummer, Sprache, Passwort ändern, Abmelden.
 * Schließt sich bei Esc (Fokus zurück auf den Button) und bei Klick daneben.
 */
@Component({
  selector: 'app-account-menu',
  imports: [TranslatePipe, IconComponent, ChangePasswordPanelComponent],
  templateUrl: './account-menu.html',
  host: {
    class: 'relative',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeAndFocusTrigger()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountMenuComponent {
  protected readonly auth = inject(AuthStore);
  protected readonly layout = inject(LayoutStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly languages = LANGUAGES;
  protected readonly open = signal(false);
  protected readonly passwordPanelOpen = signal(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }

  protected closeAndFocusTrigger(): void {
    if (!this.open() || this.passwordPanelOpen()) return;
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }

  protected onLanguageChange(event: Event): void {
    this.layout.setLanguage((event.target as HTMLSelectElement).value);
  }

  protected changePassword(): void {
    this.open.set(false);
    this.passwordPanelOpen.set(true);
  }

  protected logout(): void {
    this.open.set(false);
    void this.auth.logout();
  }
}
