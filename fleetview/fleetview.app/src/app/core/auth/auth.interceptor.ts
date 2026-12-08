import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { httpStatus } from '../http/api-error';
import { AuthStore } from './auth.store';

/** Diese Endpunkte arbeiten mit dem Refresh-Cookie, nicht mit dem Access-Token. */
const COOKIE_ENDPOINTS = ['/api/auth/token/', '/api/auth/token/refresh/', '/api/auth/logout/'];

/**
 * 1. Hängt `Authorization: Bearer <access>` an jede Anfrage an /api.
 * 2. Antwortet das Backend mit 401 (Access-Token abgelaufen), wird einmal per Refresh-Cookie
 *    ein neuer Token geholt und die Anfrage wiederholt.
 * 3. Scheitert der Refresh oder kommt wieder 401, wird abgemeldet (→ Login mit returnUrl).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/') || COOKIE_ENDPOINTS.includes(req.url)) {
    return next(req);
  }

  const auth = inject(AuthStore);

  return next(withBearer(req, auth.accessToken())).pipe(
    catchError((error: unknown) => {
      if (httpStatus(error) !== 401) return throwError(() => error);

      return auth.refreshAccessToken().pipe(
        switchMap((accessToken) => next(withBearer(req, accessToken))),
        catchError((retryError: unknown) => {
          if (httpStatus(retryError) === 401) auth.sessionExpired();
          return throwError(() => retryError);
        }),
      );
    }),
  );
};

function withBearer(req: HttpRequest<unknown>, accessToken: string | null): HttpRequest<unknown> {
  return accessToken ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } }) : req;
}
