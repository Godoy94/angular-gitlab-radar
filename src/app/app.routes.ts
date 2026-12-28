import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'GitLab Radar — Projetos open-source no GitLab',
    loadComponent: () => import('./pages/explore-page/explore-page').then((m) => m.ExplorePageComponent),
  },
  {
    path: 'favoritos',
    title: 'Projetos favoritos — GitLab Radar',
    loadComponent: () => import('./pages/favorites-page/favorites-page').then((m) => m.FavoritesPageComponent),
  },
  { path: '**', redirectTo: '' },
];
