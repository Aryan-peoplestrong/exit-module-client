// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'my-exit',
    canActivate: [authGuard],
    loadComponent: () => import('./features/exit-request/my-exit.component').then(m => m.MyExitComponent)
  },
  {
    path: 'l1-manager',
    canActivate: [authGuard, roleGuard(['L1_MANAGER'])],
    loadComponent: () => import('./features/l1-manager/l1-manager.component').then(m => m.L1ManagerComponent)
  },
  {
    path: 'hr-manager',
    canActivate: [authGuard, roleGuard(['HR'])],
    loadComponent: () => import('./features/hr-manager/hr-manager.component').then(m => m.HrManagerComponent)
  },
  {
    path: 'it-admin',
    canActivate: [authGuard, roleGuard(['IT_OFFICE'])],
    loadComponent: () => import('./features/it-admin/it-admin.component').then(m => m.ItAdminComponent)
  },
  { path: '**', redirectTo: 'auth/login' }
];
