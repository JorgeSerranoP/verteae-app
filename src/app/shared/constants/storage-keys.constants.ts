/** localStorage keys owned by persisted root services. */
export const STORAGE_KEYS = {
  user: 'align.user',
  settings: 'align.settings',
  progress: 'align.progress',
  install: 'align.install',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
