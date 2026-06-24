import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { Router } from '@angular/router';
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
  {
    path: 'home',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'routine',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/routine/routine').then((m) => m.Routine),
  },
  {
    path: 'routine/session',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/routine/session/session').then((m) => m.RoutineSession),
  },
  {
    path: 'history',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/history/history').then((m) => m.History),
  },
  {
    path: 'settings',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
  },
  {
    path: 'settings/account',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/account/account').then((m) => m.Account),
  },
  {
    path: 'settings/feedback',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/feedback/feedback').then((m) => m.Feedback),
  },
  {
    path: 'settings/contact',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/contact/contact').then((m) => m.Contact),
  },
  {
    path: 'settings/faq',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/faq/faq').then((m) => m.Faq),
  },
  {
    path: 'settings/privacy',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/privacy/privacy').then((m) => m.Privacy),
  },
  {
    path: 'settings/terms',
    canActivate: [requiresOnboarding],
    loadComponent: () => import('./features/settings/terms/terms').then((m) => m.Terms),
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];

export const TAB_PATHS = routes
  .filter(
    (r) =>
      typeof r.path === 'string' &&
      !r.path.includes('/') &&
      r.canActivate?.includes(requiresOnboarding),
  )
  .map((r) => r.path as string);
