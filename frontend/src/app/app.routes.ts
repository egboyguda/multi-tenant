import { Routes } from '@angular/router';

import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./landing/landing.component').then(m => m.LandingComponent) },
  { path: 'admin', loadComponent: () => import('./admin/admin.component').then(m => m.AdminComponent), canActivate: [authGuard] },
  { path: 'dashboard', loadComponent: () => import('./dashboard/user-dashboard.component').then(m => m.UserDashboardComponent), canActivate: [authGuard] },
  { path: 'owner', loadComponent: () => import('./owner/owner-dashboard.component').then(m => m.OwnerDashboardComponent), canActivate: [authGuard] }
];
