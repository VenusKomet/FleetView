import { patchState, signalStore, withMethods, withProps, withState } from '@ngrx/signals';
import { Observable, Subject } from 'rxjs';

export type ToastKind = 'error' | 'info';

export interface Toast {
  readonly id: number;
  readonly messageKey: string;
  readonly kind: ToastKind;
  /** zeigt den Button „Erneut versuchen“ */
  readonly retry: boolean;
}

const AUTO_HIDE_MS = 6000;

/** Kurze Meldungen unten rechts. Wird vom errorInterceptor befüllt, angezeigt vom ToastOutlet. */
export const ToastStore = signalStore(
  { providedIn: 'root' },
  withState({ toasts: [] as Toast[] }),
  withProps(() => ({
    _nextId: { value: 1 },
    _retryRequests: new Map<number, Subject<void>>(),
  })),
  withMethods((store) => {
    const add = (messageKey: string, kind: ToastKind, retry: boolean): number => {
      const id = store._nextId.value++;
      patchState(store, (s) => ({ toasts: [...s.toasts, { id, messageKey, kind, retry }] }));
      return id;
    };
    const remove = (id: number) => patchState(store, (s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));

    return {
      show(messageKey: string, kind: ToastKind = 'error'): void {
        const id = add(messageKey, kind, false);
        setTimeout(() => remove(id), AUTO_HIDE_MS);
      },

      /**
       * Zeigt eine Meldung mit „Erneut versuchen“. Das Observable meldet sich, sobald der Nutzer
       * auf „Erneut versuchen“ klickt, und bricht mit einem Fehler ab, wenn er die Meldung schließt.
       */
      offerRetry(messageKey: string): Observable<void> {
        return new Observable<void>((subscriber) => {
          const id = add(messageKey, 'error', true);
          const decision = new Subject<void>();
          store._retryRequests.set(id, decision);
          const subscription = decision.subscribe({
            next: () => {
              subscriber.next();
              subscriber.complete();
            },
            error: (e: unknown) => subscriber.error(e),
          });
          return () => {
            subscription.unsubscribe();
            store._retryRequests.delete(id);
            remove(id);
          };
        });
      },

      retry(id: number): void {
        store._retryRequests.get(id)?.next();
      },

      dismiss(id: number): void {
        const decision = store._retryRequests.get(id);
        if (decision) decision.error(new Error('dismissed'));
        else remove(id);
      },
    };
  }),
);
