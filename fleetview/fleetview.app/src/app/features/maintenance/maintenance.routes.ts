import { Routes } from '@angular/router';

export default [{ path: '', loadComponent: () => import('./pages/maintenance.page') }] satisfies Routes;
