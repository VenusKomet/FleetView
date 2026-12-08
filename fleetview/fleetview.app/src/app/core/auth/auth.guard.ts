import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';

import { RoleName } from '../api/models';
import { AuthStore } from './auth.store';

/** Nur angemeldet: sonst zur Anmeldung, danach zurück zur gewünschten Seite. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  if (auth.isAuthenticated()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Login-Seite nur für Abgemeldete; wer angemeldet ist, landet auf der Startseite. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  return auth.isAuthenticated() ? inject(Router).createUrlTree(['/']) : true;
};

/**
 * Route passt nur, wenn der Employee mindestens eine der Rollen hat (canMatch).
 * Passt sie nicht, sucht der Router weiter – so fällt `/` für Mitarbeiter auf „Meine Buchungen“ durch.
 *
 * Ist noch niemand angemeldet, lässt der Guard die Route passen: Dann greift der authGuard der Shell
 * und leitet mit der richtigen returnUrl zur Anmeldung. Nach dem Login wird die Rolle geprüft.
 *
 * Das ist nur Komfort – die eigentliche Rechteprüfung machen die DRF-Permissions im Backend.
 */
export function roleGuard(...roles: RoleName[]): CanMatchFn {
  return () => {
    const auth = inject(AuthStore);
    return !auth.isAuthenticated() || auth.hasAnyRole(roles);
  };
}
