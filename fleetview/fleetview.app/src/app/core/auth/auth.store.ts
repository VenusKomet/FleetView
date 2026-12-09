import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { Observable, finalize, firstValueFrom, map, shareReplay, tap } from 'rxjs';

import { Me, RoleName } from '../api/models';
import { AuthService } from '../api/services';
import { ApiError, toApiError } from '../http/api-error';

interface AuthState {
  /** Access-Token nur im Arbeitsspeicher – nie im localStorage. Nach dem Neuladen holt restoreSession() einen neuen. */
  accessToken: string | null;
  employee: Me | null;
  loginPending: boolean;
  loginErrorKey: string | null;
}

const initialState: AuthState = { accessToken: null, employee: null, loginPending: false, loginErrorKey: null };

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    _api: inject(AuthService),
    _router: inject(Router),
    /** Läuft gerade ein Refresh, hängen sich weitere 401-Anfragen an diesen an, statt selbst einen zu starten. */
    _refreshInFlight: { current: null as Observable<string> | null },
  })),
  withComputed(({ employee }) => {
    const roles = computed<RoleName[]>(() => employee()?.roles ?? []);
    const isFleetManager = computed(() => roles().includes('fleet_manager'));
    const isAdmin = computed(() => roles().includes('admin'));
    return {
      isAuthenticated: computed(() => employee() !== null),
      employeeId: computed(() => employee()?.id ?? null),
      roles,
      isFleetManager,
      isAdmin,
      isEmployeeOnly: computed(() => roles().length > 0 && !isFleetManager() && !isAdmin()),
      /** Rollen für die Anzeige im Konto-Menü: „employee“ nur, wenn es die einzige Rolle ist */
      displayRoles: computed<RoleName[]>(() => {
        const special = roles().filter((role) => role !== 'employee');
        return special.length > 0 ? special : roles();
      }),
      /** „M. Becker“ wie in der Navbar */
      displayName: computed(() => {
        const e = employee();
        return e ? `${e.first_name.charAt(0)}. ${e.last_name}` : '';
      }),
      fullName: computed(() => {
        const e = employee();
        return e ? `${e.first_name} ${e.last_name}` : '';
      }),
      initials: computed(() => {
        const e = employee();
        return e ? `${e.first_name.charAt(0)}${e.last_name.charAt(0)}`.toUpperCase() : '';
      }),
    };
  }),
  withMethods((store) => {
    const clearSession = () => patchState(store, { accessToken: null, employee: null });

    const loadEmployee = async () => {
      const employee = await firstValueFrom(store._api.authMe());
      patchState(store, { employee });
    };

    /** Holt mit dem Refresh-Cookie einen neuen Access-Token. Gleichzeitige Aufrufe teilen sich eine Anfrage. */
    const refreshAccessToken = (): Observable<string> => {
      store._refreshInFlight.current ??= store._api.authRefresh().pipe(
        map((response) => response.access),
        tap((accessToken) => patchState(store, { accessToken })),
        finalize(() => (store._refreshInFlight.current = null)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      return store._refreshInFlight.current;
    };

    return {
      refreshAccessToken,

      hasAnyRole(roles: readonly RoleName[]): boolean {
        return roles.some((role) => store.roles().includes(role));
      },

      async login(email: string, password: string): Promise<boolean> {
        patchState(store, { loginPending: true, loginErrorKey: null });
        try {
          const { access } = await firstValueFrom(store._api.authLogin({ body: { email, password } }));
          patchState(store, { accessToken: access });
          await loadEmployee();
          patchState(store, { loginPending: false });
          return true;
        } catch (error) {
          const apiError = toApiError(error);
          clearSession();
          patchState(store, {
            loginPending: false,
            loginErrorKey: apiError.status === 401 ? 'auth.login.errors.invalid' : apiError.messageKey,
          });
          return false;
        }
      },

      /** Beim Start der App (provideAppInitializer): Ist noch ein Refresh-Cookie da, bleibt man angemeldet. */
      async restoreSession(): Promise<void> {
        try {
          await firstValueFrom(refreshAccessToken());
          await loadEmployee();
        } catch {
          clearSession();
        }
      },

      /** Eigenes Passwort ändern. Die Anmeldung bleibt bestehen. */
      async changePassword(oldPassword: string, newPassword: string): Promise<{ ok: true } | { ok: false; error: ApiError }> {
        try {
          await firstValueFrom(
            store._api.authPasswordChange({ body: { old_password: oldPassword, new_password: newPassword } }),
          );
          return { ok: true };
        } catch (error) {
          return { ok: false, error: toApiError(error) };
        }
      },

      async logout(): Promise<void> {
        try {
          await firstValueFrom(store._api.authLogout());
        } catch {
          // Auch wenn das Backend nicht erreichbar ist: lokal abmelden
        }
        clearSession();
        await store._router.navigate(['/login']);
      },

      /** Refresh ist gescheitert: abmelden und zur Anmeldung, danach zurück zur aktuellen Seite. */
      sessionExpired(): void {
        const returnUrl = store._router.url;
        clearSession();
        void store._router.navigate(['/login'], {
          queryParams: returnUrl && returnUrl !== '/' && !returnUrl.startsWith('/login') ? { returnUrl } : {},
        });
      },
    };
  }),
);

/** Nur interne Pfade als Rücksprungziel zulassen (kein „//evil.example“). */
export function safeReturnUrl(returnUrl: string | undefined | null): string {
  return returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/';
}
