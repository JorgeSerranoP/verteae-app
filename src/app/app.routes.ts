import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { settingsRoutes } from './features/settings/settings.routes';
import { APP_ROUTES } from './shared/constants/app-routes.constants';
import { buildTabRoutes } from './shared/constants/nav-tabs.constants';
import { UserService } from './shared/services/user.service';

const requiresOnboarding = () => {
  const completed = inject(UserService).onboardingCompleted();
  return completed ? true : inject(Router).createUrlTree([APP_ROUTES.onboarding]);
};

const redirectIfOnboarded = () => {
  const completed = inject(UserService).onboardingCompleted();
  return completed ? inject(Router).createUrlTree([APP_ROUTES.home]) : true;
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
    canDeactivate: [
      (component: { canLeave(): boolean | Promise<boolean> }) => component.canLeave(),
    ],
    loadComponent: () => import('./features/routine/session/session').then((m) => m.RoutineSession),
  },
  {
    path: 'routine/:routineId',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/routine/preview/preview').then((m) => m.RoutinePreview),
  },
  ...settingsRoutes.map((route) => ({ ...route, canActivate: [requiresOnboarding] })),
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];
