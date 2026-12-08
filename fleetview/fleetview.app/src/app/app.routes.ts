import { Routes } from '@angular/router';

// Vorläufig (Teilschritt 3): nur die Übersicht. Das vollständige Routing mit Shell und Guards folgt in Teilschritt 4.
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/dashboard/dashboard.page') },
  { path: '**', redirectTo: '' },
];
