import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { IconComponent } from '../../shared/ui/icon/icon';
import { ToastStore } from './toast.store';

/** Zeigt die Meldungen aus dem ToastStore unten rechts an. */
@Component({
  selector: 'app-toast-outlet',
  imports: [TranslatePipe, IconComponent],
  template: `
    <div class="fixed right-4 bottom-4 left-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96" role="status" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div class="flex items-center gap-3 rounded-lg border border-line bg-surface p-3 pl-4 shadow-lg">
          <p class="flex-1 text-sm" [class.text-danger-ink]="toast.kind === 'error'" [class.text-ink]="toast.kind === 'info'">{{ toast.messageKey | translate }}</p>
          @if (toast.retry) {
            <button
              type="button"
              class="min-h-11 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-canvas"
              (click)="toasts.retry(toast.id)"
            >
              {{ 'common.actions.retry' | translate }}
            </button>
          }
          <button
            type="button"
            class="flex size-11 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas"
            [attr.aria-label]="'common.actions.close' | translate"
            (click)="toasts.dismiss(toast.id)"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastOutletComponent {
  protected readonly toasts = inject(ToastStore);
}
