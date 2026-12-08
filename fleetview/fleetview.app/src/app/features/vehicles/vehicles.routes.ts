import { Routes } from '@angular/router';

import { roleGuard } from '../../core/auth/auth.guard';

const vehicleForm = () => import('./pages/vehicle-form.page');

export default [
  { path: '', loadComponent: () => import('./pages/vehicle-list.page') },
  // Formular nur für die Fuhrparkleitung; alle anderen landen auf der Liste bzw. im Detail
  { path: 'neu', canMatch: [roleGuard('fleet_manager')], loadComponent: vehicleForm },
  { path: 'neu', redirectTo: '' },
  { path: ':id/bearbeiten', canMatch: [roleGuard('fleet_manager')], loadComponent: vehicleForm },
  { path: ':id/bearbeiten', redirectTo: ':id' },
  { path: ':id', loadComponent: () => import('./pages/vehicle-detail.page') },
] satisfies Routes;
