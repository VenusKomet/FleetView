import { Routes } from '@angular/router';

const appointmentForm = () => import('./pages/appointment-form.page');

/** Der ganze Bereich ist schon über `roleGuard('fleet_manager')` in app.routes geschützt. */
export default [
  { path: '', loadComponent: () => import('./pages/maintenance.page') },
  { path: 'neu', loadComponent: appointmentForm },
  { path: ':id/bearbeiten', loadComponent: appointmentForm },
] satisfies Routes;
