import { IconName } from '../../shared/ui/icon/icons';

export type NavBadge = 'maintenance' | 'myBookings';

export interface NavItem {
  readonly path: string;
  readonly labelKey: string;
  readonly icon: IconName;
  /** nur bei exakt gleicher URL aktiv (für „/“) */
  readonly exact?: boolean;
  /** Zähler neben dem Eintrag: fällige Termine bzw. anstehende eigene Buchungen */
  readonly badge?: NavBadge;
}

const dashboard: NavItem = { path: '/', labelKey: 'nav.dashboard', icon: 'dashboard', exact: true };
const vehicles: NavItem = { path: '/fahrzeuge', labelKey: 'nav.vehicles', icon: 'truck' };
const usagePlan: NavItem = { path: '/belegung', labelKey: 'nav.usagePlan', icon: 'calendar' };
const maintenance: NavItem = { path: '/wartung', labelKey: 'nav.maintenance', icon: 'wrench', badge: 'maintenance' };
const myBookings: NavItem = { path: '/meine-buchungen', labelKey: 'nav.myBookings', icon: 'bookmark', badge: 'myBookings' };

/** Fuhrparkleitung: Reihenfolge wie im Entwurf */
export const FLEET_MANAGER_MENU: readonly NavItem[] = [dashboard, vehicles, usagePlan, maintenance, myBookings];

/** Mitarbeiter: zuerst die eigenen Buchungen */
export const EMPLOYEE_MENU: readonly NavItem[] = [myBookings, usagePlan, vehicles];

/** unten in der Seitenleiste, nur Fuhrparkleitung und Admin */
export const SETTINGS_ITEM: NavItem = { path: '/einstellungen', labelKey: 'nav.settings', icon: 'settings' };
