import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { AuthStore } from '../auth/auth.store';
import { MaintenanceStore } from '../maintenance/maintenance.store';
import { UsageStore } from '../usage/usage.store';
import { LayoutStore } from './layout.store';
import { NavBadge } from './nav-items';

/**
 * Seitenleiste mit Menü je Rolle. Unten links schaltet ein Button zwischen 248 px und 72 px um;
 * eingeklappt haben die Einträge einen Tooltip (title) und ein aria-label.
 * Auf schmalen Bildschirmen liegt sie als Menü über dem Inhalt (geöffnet über die Navbar).
 */
@Component({
  selector: 'app-sidebar',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, TranslatePipe, IconComponent],
  templateUrl: './sidebar.html',
  host: { class: 'flex' }, // damit die Leiste die volle Höhe einnimmt
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  protected readonly layout = inject(LayoutStore);
  private readonly auth = inject(AuthStore);
  private readonly maintenance = inject(MaintenanceStore);
  private readonly usage = inject(UsageStore);

  /** fällige Termine (überfällig + nächste 30 Tage) bzw. anstehende eigene Buchungen */
  protected badgeCount(badge: NavBadge): number {
    return badge === 'maintenance' ? this.maintenance.attentionCount() : this.usage.upcomingCount();
  }

  constructor() {
    // Termine nur für die Fuhrparkleitung laden – nur sie sieht den Menüpunkt
    effect(() => {
      if (this.auth.isFleetManager()) untracked(() => void this.maintenance.load());
    });
    // eigene Buchungen für alle Rollen (Zähler an „Meine Buchungen“)
    effect(() => {
      if (this.auth.isAuthenticated()) untracked(() => void this.usage.loadMine());
    });
  }
}
