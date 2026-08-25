import { computed, effect, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { prefersDarkMode, prefersReducedMotion } from '../utils/media-preference.utils';
import { parseStoredJson } from '../utils/storage.utils';

const DEFAULT_ACTIVE_DAYS = [true, true, true, true, true, false, false] as const;

interface SettingsStorage {
  activeDays?: boolean[];
  remindersEnabled?: boolean;
  reminderTime?: string;
  darkMode?: boolean;
  reduceAnimations?: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  // Recordatorios
  private readonly _activeDays = signal<boolean[]>([...DEFAULT_ACTIVE_DAYS]);
  private readonly _remindersEnabled = signal<boolean>(true);
  private readonly _reminderTime = signal<string>('08:00');

  // Apariencia
  private readonly _darkMode = signal<boolean>(prefersDarkMode());
  private readonly _reduceAnimations = signal<boolean>(prefersReducedMotion());
  private readonly _osPrefersReducedMotion = signal(prefersReducedMotion());

  readonly activeDays = this._activeDays.asReadonly();
  readonly remindersEnabled = this._remindersEnabled.asReadonly();
  readonly reminderTime = this._reminderTime.asReadonly();
  readonly darkMode = this._darkMode.asReadonly();
  readonly reduceAnimations = this._reduceAnimations.asReadonly();
  /** Effective motion reduction (user preference or OS). Drives the settings toggle display. */
  readonly animationsReduced = computed(
    () => this._reduceAnimations() || this._osPrefersReducedMotion(),
  );
  /** When true, the toggle is on + disabled — reduction comes from the OS (not overridable). */
  readonly motionControlledBySystem = this._osPrefersReducedMotion.asReadonly();

  constructor() {
    const data = parseStoredJson<SettingsStorage>(localStorage.getItem(STORAGE_KEYS.settings));
    if (data) {
      if (
        Array.isArray(data.activeDays) &&
        data.activeDays.length === 7 &&
        data.activeDays.every((d) => typeof d === 'boolean')
      )
        this._activeDays.set([...data.activeDays]);
      if (typeof data.remindersEnabled === 'boolean')
        this._remindersEnabled.set(data.remindersEnabled);
      if (typeof data.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(data.reminderTime))
        this._reminderTime.set(data.reminderTime);
      if (typeof data.darkMode === 'boolean') this._darkMode.set(data.darkMode);
      if (typeof data.reduceAnimations === 'boolean')
        this._reduceAnimations.set(data.reduceAnimations);
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addEventListener('change', (event) => {
      this._osPrefersReducedMotion.set(event.matches);
    });

    effect(() => {
      localStorage.setItem(
        STORAGE_KEYS.settings,
        JSON.stringify({
          activeDays: this._activeDays(),
          remindersEnabled: this._remindersEnabled(),
          reminderTime: this._reminderTime(),
          darkMode: this._darkMode(),
          reduceAnimations: this._reduceAnimations(),
        }),
      );
    });
  }

  toggleDay(index: number): void {
    this._activeDays.update((days) => days.map((d, i) => (i === index ? !d : d)));
  }

  setActiveDays(days: boolean[]): void {
    if (days.length !== 7 || days.some((day) => typeof day !== 'boolean')) {
      return;
    }

    this._activeDays.set([...days]);
  }

  setRemindersEnabled(enabled: boolean): void {
    this._remindersEnabled.set(enabled);
  }

  setReminderTime(time: string): void {
    this._reminderTime.set(time);
  }

  setDarkMode(enabled: boolean): void {
    this._darkMode.set(enabled);
  }

  setReduceAnimations(enabled: boolean): void {
    this._reduceAnimations.set(enabled);
  }

  resetAll(): void {
    this._activeDays.set([...DEFAULT_ACTIVE_DAYS]);
    this._remindersEnabled.set(true);
    this._reminderTime.set('08:00');
    this._darkMode.set(false);
    this._reduceAnimations.set(false);
  }
}
