import { Routes } from '@angular/router';

export const SETTINGS_DEEP_PATHS = [
  'settings/account',
  'settings/feedback',
  'settings/contact',
] as const;

export const settingsRoutes: Routes = [
  {
    path: 'settings/account',
    loadComponent: () => import('./account-link/account-link').then((m) => m.SettingsAccountLink),
  },
  {
    path: 'settings/feedback',
    loadComponent: () => import('./feedback/feedback').then((m) => m.SettingsFeedback),
  },
  {
    path: 'settings/contact',
    loadComponent: () => import('./contact/contact').then((m) => m.SettingsContact),
  },
];
