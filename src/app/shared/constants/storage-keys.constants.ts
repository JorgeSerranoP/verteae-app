/** localStorage keys owned by persisted root services. */
export const STORAGE_KEYS = {
  user: 'verteae.user',
  settings: 'verteae.settings',
  progress: 'verteae.progress',
  install: 'verteae.install',
  analytics: 'verteae.analytics',
  routine: 'verteae.routine',
  authUser: 'verteae.authUser',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
