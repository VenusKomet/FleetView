import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { LayoutStore } from './layout.store';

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
}
