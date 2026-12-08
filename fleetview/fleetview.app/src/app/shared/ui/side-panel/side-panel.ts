import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../icon/icon';

/**
 * Seitenpanel von rechts über dem Inhalt (z. B. Werkstattbesuch). Inhalt per ng-content,
 * Knöpfe unten über `<ng-content select="[panelFooter]">`.
 * Schließen: X, Klick auf die Abdunklung oder Esc. Beim Öffnen bekommt das erste Feld den Fokus,
 * beim Schließen kehrt er zum auslösenden Element zurück.
 */
@Component({
  selector: 'app-side-panel',
  imports: [TranslatePipe, IconComponent],
  template: `
    <button type="button" class="fixed inset-0 z-40 cursor-default bg-ink/40" tabindex="-1" aria-hidden="true" (click)="closed.emit()"></button>
    <div
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="panelId() + '-title'"
      class="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col bg-surface shadow-xl"
    >
      <div class="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 [id]="panelId() + '-title'" class="text-xl font-semibold text-ink">{{ titleKey() | translate: titleParams() }}</h2>
        <button type="button" class="inline-flex size-11 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas"
          [attr.aria-label]="'common.actions.close' | translate" (click)="closed.emit()">
          <app-icon name="close" />
        </button>
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto px-6 py-5">
        <ng-content />
      </div>
      <div class="flex flex-wrap justify-end gap-3 border-t border-line bg-canvas px-6 py-4">
        <ng-content select="[panelFooter]" />
      </div>
    </div>
  `,
  host: { '(document:keydown.escape)': 'closed.emit()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelComponent implements OnDestroy {
  readonly panelId = input.required<string>();
  readonly titleKey = input.required<string>();
  readonly titleParams = input<Record<string, unknown>>({});
  readonly closed = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly opener = document.activeElement as HTMLElement | null;

  constructor() {
    afterNextRender(() => {
      this.host.nativeElement.querySelector<HTMLElement>('[role=dialog] input, [role=dialog] select, [role=dialog] textarea')?.focus();
    });
  }

  ngOnDestroy(): void {
    this.opener?.focus?.();
  }
}
