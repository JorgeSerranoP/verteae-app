/**
 * Absolute app URLs for navigation (`routerLink`, `navigate`, `navigateByUrl`, guards).
 * Route path segments without leading `/` stay in `NAV_TABS` / `SETTINGS_DEEP_PATHS`.
 */
export const APP_ROUTES = {
  home: '/home',
  onboarding: '/onboarding',
  history: '/history',
  routine: '/routine',
  routineSession: '/routine/session',
  settings: '/settings',
  settingsAccount: '/settings/account',
  settingsContact: '/settings/contact',
  settingsFeedback: '/settings/feedback',
} as const;

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];

export function routinePreviewPath(id: string): string {
  return `${APP_ROUTES.routine}/${id}`;
}
