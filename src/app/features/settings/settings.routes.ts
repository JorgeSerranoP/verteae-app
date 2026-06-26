import { Routes } from '@angular/router';

export const SETTINGS_DEEP_PATHS = [
  'settings/account',
  'settings/feedback',
  'settings/contact',
  'settings/faq',
  'settings/privacy',
  'settings/terms',
] as const;

export const settingsRoutes: Routes = [
  {
    path: 'settings',
    loadComponent: () => import('./settings').then((m) => m.Settings),
  },
  {
    path: 'settings/account',
    loadComponent: () =>
      import('./account-link/account-link').then((m) => m.SettingsAccountLink),
  },
  {
    path: 'settings/feedback',
    loadComponent: () => import('./feedback/feedback').then((m) => m.SettingsFeedback),
  },
  {
    path: 'settings/contact',
    loadComponent: () => import('./contact/contact').then((m) => m.SettingsContact),
  },
  {
    path: 'settings/faq',
    loadComponent: () => import('./faq/faq').then((m) => m.SettingsFaq),
  },
  {
    path: 'settings/privacy',
    loadComponent: () => import('./privacy/privacy').then((m) => m.SettingsPrivacy),
  },
  {
    path: 'settings/terms',
    loadComponent: () => import('./terms/terms').then((m) => m.SettingsTerms),
  },
];
