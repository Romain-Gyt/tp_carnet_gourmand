import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./login/login').then((m) => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./component-register/component-register').then((m) => m.RegisterComponent) },
  {
    path: 'ajout',
    canActivate: [authGuard],
    loadComponent: () => import('./recipe-form/recipe-form.component').then((m) => m.RecipeFormComponent),
  },
  {
    path: 'edit/:name',
    canActivate: [authGuard],
    loadComponent: () => import('./recipe-form/recipe-form.component').then((m) => m.RecipeFormComponent),
  },
];
