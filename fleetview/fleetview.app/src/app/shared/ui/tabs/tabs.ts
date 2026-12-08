import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export interface TabItem {
  readonly id: string;
  readonly labelKey: string;
  /** kleiner Hinweis neben dem Titel, z. B. „Admin“ */
  readonly badgeKey?: string;
}

/** Reiterleiste. Welcher Reiter aktiv ist, entscheidet die Seite (z. B. über den Query-Parameter `tab`). */
@Component({
  selector: 'app-tabs',
  imports: [TranslatePipe],
  template: `
    <div role="tablist" class="flex gap-2 overflow-x-auto overflow-y-hidden border-b border-line px-3 md:px-4">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          [id]="'tab-' + tab.id"
          [attr.aria-selected]="tab.id === activeId()"
          [attr.aria-controls]="'tabpanel-' + tab.id"
          class="-mb-px flex min-h-12 items-center gap-2 border-b-2 px-3 font-medium whitespace-nowrap"
          [class.border-primary]="tab.id === activeId()"
          [class.text-primary]="tab.id === activeId()"
          [class.border-transparent]="tab.id !== activeId()"
          [class.text-ink]="tab.id !== activeId()"
          (click)="selected.emit(tab.id)"
        >
          {{ tab.labelKey | translate }}
          @if (tab.badgeKey) {
            <span class="rounded-full bg-status-off px-2 py-0.5 text-xs text-status-off-ink">{{ tab.badgeKey | translate }}</span>
          }
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsComponent {
  readonly tabs = input.required<readonly TabItem[]>();
  readonly activeId = input.required<string>();
  readonly selected = output<string>();
}
