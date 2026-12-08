import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, retry, throwError } from 'rxjs';

import { ToastStore } from '../layout/toast.store';
import { httpStatus, isServerOrNetworkError, toApiError } from './api-error';

/**
 * Wandelt jede Fehlerantwort in ein einheitliches ApiError um und zeigt allgemeine Meldungen:
 * - 403           → Toast „Dafür fehlt dir die Berechtigung.“
 * - 5xx / Netzwerk → Toast; bei GET mit „Erneut versuchen“ (die Anfrage wartet, bis der Nutzer entscheidet)
 * - 400           → kein Toast, die Seite hängt `fieldErrors` an die Formularfelder
 * - 401           → kommt hier erst an, wenn der authInterceptor nicht mehr erneuern konnte
 *
 * Steht in app.config.ts VOR dem authInterceptor (äußere Schicht) und sieht deshalb nur das Endergebnis.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toasts = inject(ToastStore);
  // Anmelde-Endpunkte zeigen ihre Fehler selbst an (Login-Formular) oder sind still (Refresh beim Start)
  const quiet = req.url.startsWith('/api/auth/');
  const canRetry = req.method === 'GET';

  return next(req).pipe(
    retry({
      delay: (error: unknown) => {
        const status = httpStatus(error);
        if (quiet || !canRetry || !isServerOrNetworkError(status)) return throwError(() => error);
        const messageKey = status === 0 ? 'common.errors.network' : 'common.errors.server';
        return toasts.offerRetry(messageKey).pipe(catchError(() => throwError(() => error)));
      },
    }),
    catchError((error: unknown) => {
      const apiError = toApiError(error);
      if (!quiet) {
        if (apiError.status === 403) toasts.show('common.errors.forbidden');
        else if (!canRetry && isServerOrNetworkError(apiError.status)) toasts.show(apiError.messageKey);
      }
      return throwError(() => apiError);
    }),
  );
};
