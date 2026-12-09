import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withProps, withState } from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { EmployeeAccount, EmployeeAccountRequest } from '../../../core/api/models';
import { EmployeeAccountsService } from '../../../core/api/services';
import { ApiError, toApiError } from '../../../core/http/api-error';
import { ROLE_NAMES } from './employee-form';
import { MasterDataStore } from '../../../core/master-data/master-data.store';

export type AccountSaveResult = { ok: true; account: EmployeeAccount } | { ok: false; error: ApiError };

interface EmployeeAccountsState {
  accounts: EmployeeAccount[];
  loaded: boolean;
  loading: boolean;
  errorKey: string | null;
  saving: boolean;
}

const initialState: EmployeeAccountsState = { accounts: [], loaded: false, loading: false, errorKey: null, saving: false };

/** Mitarbeiterkonten für den Tab „Mitarbeiter & Rollen“ (nur admin). Gebraucht nur in den Einstellungen. */
export const EmployeeAccountsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({ _api: inject(EmployeeAccountsService), _masterData: inject(MasterDataStore) })),
  withComputed(({ accounts }) => ({
    /** aktive zuerst, dann nach Name; Rollen in fester Reihenfolge */
    sorted: computed(() =>
      accounts()
        .map((a) => ({ ...a, roles: ROLE_NAMES.filter((r) => a.roles.includes(r)) }))
        .sort(
        (a, b) =>
          Number(b.is_active ?? true) - Number(a.is_active ?? true) ||
          a.last_name.localeCompare(b.last_name, 'de') ||
          a.first_name.localeCompare(b.first_name, 'de'),
      ),
    ),
  })),
  withMethods((store) => ({
    async load(): Promise<void> {
      if (store.loading()) return;
      patchState(store, { loading: true, errorKey: null });
      try {
        const accounts = await firstValueFrom(store._api.employeeAccountsList());
        patchState(store, { accounts, loaded: true, loading: false });
      } catch (error) {
        patchState(store, { loading: false, errorKey: toApiError(error).messageKey });
      }
    },

    byId(id: number): EmployeeAccount | null {
      return store.accounts().find((a) => a.id === id) ?? null;
    },

    /** Anlegen (id = null) oder ändern. Ein leeres Passwort beim Ändern bleibt unverändert. */
    async save(id: number | null, body: EmployeeAccountRequest): Promise<AccountSaveResult> {
      patchState(store, { saving: true });
      try {
        const account = await firstValueFrom(
          id === null
            ? store._api.employeeAccountsCreate({ body })
            : store._api.employeeAccountsPartialUpdate({ id, body }),
        );
        patchState(store, (s) => ({
          saving: false,
          accounts: s.accounts.some((a) => a.id === account.id)
            ? s.accounts.map((a) => (a.id === account.id ? account : a))
            : [...s.accounts, account],
        }));
        // Mitarbeiterzahlen der Abteilungen ändern sich
        void store._masterData.reload();
        return { ok: true, account };
      } catch (error) {
        patchState(store, { saving: false });
        return { ok: false, error: toApiError(error) };
      }
    },
  })),
);
