import { Routes } from '@angular/router';

import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guard';
import { ShellComponent } from './core/layout/shell';

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./core/auth/login.page') },
  {
    path: '',
    component: ShellComponent, // Navbar + Seitenleiste + <router-outlet>
    canActivate: [authGuard],
    children: [
      // Startseite: Fuhrparkleitung → Übersicht; alle anderen fallen auf die Weiterleitung durch
      {
        path: '',
        pathMatch: 'full',
        canMatch: [roleGuard('fleet_manager')],
        loadComponent: () => import('./features/dashboard/pages/dashboard.page'),
      },
      { path: '', pathMatch: 'full', redirectTo: 'meine-buchungen' },
      { path: 'meine-buchungen', loadComponent: () => import('./features/usage/pages/my-bookings.page') },
      { path: 'belegung', loadComponent: () => import('./features/usage/pages/usage-plan.page') },
      { path: 'fahrzeuge', loadChildren: () => import('./features/vehicles/vehicles.routes') },
      {
        path: 'wartung',
        canMatch: [roleGuard('fleet_manager')],
        loadChildren: () => import('./features/maintenance/maintenance.routes'),
      },
      {
        path: 'einstellungen',
        canMatch: [roleGuard('fleet_manager', 'admin')],
        loadComponent: () => import('./features/settings/settings.page'),
      },
      // unbekannte Adresse oder fehlende Rolle: Hinweis statt stiller Weiterleitung
      { path: '**', loadComponent: () => import('./core/layout/not-found.page') },
    ],
  },
  { path: '**', redirectTo: '' },
];
