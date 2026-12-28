import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Marés NOAA — Tábua de marés e previsões oceânicas',
    loadComponent: () => import('./pages/tides-page/tides-page').then((m) => m.TidesPageComponent),
  },
  { path: '**', redirectTo: '' },
];
