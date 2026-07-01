import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { Router } from '@angular/router';
import { settingsRoutes } from './features/settings/settings.routes';
import { buildTabRoutes } from './shared/constants/nav-tabs.constants';
import { UserService } from './shared/services/user.service';

const requiresOnboarding = () => {
  const completed = inject(UserService).onboardingCompleted();
  return completed ? true : inject(Router).createUrlTree(['/onboarding']);
};

const redirectIfOnboarded = () => {
  const completed = inject(UserService).onboardingCompleted();
  return completed ? inject(Router).createUrlTree(['/home']) : true;
};

export const routes: Routes = [
  {
    path: 'onboarding',
    canActivate: [redirectIfOnboarded],
    loadComponent: () => import('./features/onboarding/onboarding').then((m) => m.Onboarding),
  },
  ...buildTabRoutes([requiresOnboarding]),
  {
    path: 'routine/session',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/routine/session/session').then((m) => m.RoutineSession),
  },
  ...settingsRoutes.map((route) => ({ ...route, canActivate: [requiresOnboarding] })),
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];
