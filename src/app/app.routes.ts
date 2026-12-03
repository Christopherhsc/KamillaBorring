import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    title: 'Borring Coaching – Building Dreams',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  { path: '**', redirectTo: '' },
];
