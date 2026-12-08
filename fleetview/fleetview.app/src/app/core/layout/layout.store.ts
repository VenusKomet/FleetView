import { computed, effect, inject, untracked } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { TranslateService } from '@ngx-translate/core';

import { AuthStore } from '../auth/auth.store';
import { EMPLOYEE_MENU, FLEET_MANAGER_MENU, NavItem, SETTINGS_ITEM } from './nav-items';

/** Was pro Nutzer im localStorage gespeichert wird */
interface LayoutPrefs {
  sidebarCollapsed: boolean;
  language: string;
}

const DEFAULT_PREFS: LayoutPrefs = { sidebarCollapsed: false, language: 'de' };

/** Angebotene Sprachen. Eine weitere Sprache = neue Datei public/i18n/<code>.json + Eintrag hier. */
export const LANGUAGES = [{ code: 'de', labelKey: 'account.languages.de' }] as const;

/** Der Schlüssel enthält die Employee-ID: An einem geteilten Rechner behält jeder seine Einstellung. */
const storageKey = (employeeId: number) => `fleetview.layout.${employeeId}`;

function readPrefs(employeeId: number): LayoutPrefs {
  try {
    const raw = localStorage.getItem(storageKey(employeeId));
    const saved = raw ? (JSON.parse(raw) as Partial<LayoutPrefs>) : {};
    return {
      sidebarCollapsed: typeof saved.sidebarCollapsed === 'boolean' ? saved.sidebarCollapsed : DEFAULT_PREFS.sidebarCollapsed,
      language: LANGUAGES.some((l) => l.code === saved.language) ? saved.language! : DEFAULT_PREFS.language,
    };
  } catch {
    return DEFAULT_PREFS; // localStorage gesperrt oder Inhalt kaputt
  }
}

function writePrefs(employeeId: number, prefs: LayoutPrefs): void {
  try {
    localStorage.setItem(storageKey(employeeId), JSON.stringify(prefs));
  } catch {
    // z. B. privater Modus – dann eben ohne Speichern
  }
}

export const LayoutStore = signalStore(
  { providedIn: 'root' },
  withState({
    ...DEFAULT_PREFS,
    /** Seitenleiste auf schmalen Bildschirmen geöffnet (wird nicht gespeichert) */
    mobileNavOpen: false,
    /** für welche Employee-ID die Einstellungen geladen sind – erst danach wird gespeichert */
    _restoredFor: null as number | null,
  }),
  withComputed((_store, auth = inject(AuthStore)) => ({
    /** Menü je Rolle; die Routen schützt zusätzlich der roleGuard, die Rechte prüft das Backend */
    mainNavItems: computed<readonly NavItem[]>(() => (auth.isFleetManager() ? FLEET_MANAGER_MENU : EMPLOYEE_MENU)),
    footerNavItems: computed<readonly NavItem[]>(() => (auth.isFleetManager() || auth.isAdmin() ? [SETTINGS_ITEM] : [])),
  })),
  withMethods((store, translate = inject(TranslateService)) => ({
    toggleSidebar(): void {
      patchState(store, (s) => ({ sidebarCollapsed: !s.sidebarCollapsed }));
    },
    setLanguage(language: string): void {
      patchState(store, { language });
      translate.use(language);
    },
    toggleMobileNav(): void {
      patchState(store, (s) => ({ mobileNavOpen: !s.mobileNavOpen }));
    },
    closeMobileNav(): void {
      patchState(store, { mobileNavOpen: false });
    },
  })),
  withHooks({
    onInit(store, auth = inject(AuthStore), translate = inject(TranslateService)) {
      // Bei jedem Wechsel des angemeldeten Employees (Login, Logout) dessen Einstellungen laden
      effect(() => {
        const employeeId = auth.employeeId();
        untracked(() => {
          const prefs = employeeId === null ? DEFAULT_PREFS : readPrefs(employeeId);
          patchState(store, { ...prefs, mobileNavOpen: false, _restoredFor: employeeId });
          translate.use(prefs.language);
        });
      });

      // Jede Änderung speichern – aber erst, nachdem die gespeicherten Werte geladen sind
      effect(() => {
        const employeeId = store._restoredFor();
        const prefs: LayoutPrefs = { sidebarCollapsed: store.sidebarCollapsed(), language: store.language() };
        if (employeeId !== null) writePrefs(employeeId, prefs);
      });
    },
  }),
);
