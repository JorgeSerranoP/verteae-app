import { computed, effect, Injectable, signal } from '@angular/core';
import { DIFFICULTY_VALUES, type Difficulty } from '../models/settings.model';
import { prefersDarkMode, prefersReducedMotion } from '../utils/media-preference.utils';
import { parseStoredJson } from '../utils/storage.utils';

const VALID_DIFFICULTIES: readonly Difficulty[] = DIFFICULTY_VALUES;
const DEFAULT_ACTIVE_DAYS = [true, true, true, true, true, false, false] as const;

const STORAGE_KEY = 'align.settings';

interface SettingsStorage {
  activeDays?: boolean[];
  duration?: number;
  difficulty?: Difficulty;
  remindersEnabled?: boolean;
  reminderTime?: string;
  darkMode?: boolean;
  reduceAnimations?: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  // Rutina
  private readonly _activeDays = signal<boolean[]>([...DEFAULT_ACTIVE_DAYS]);
  private readonly _duration = signal<number>(15);
  private readonly _difficulty = signal<Difficulty>('medium');

  // Recordatorios
  private readonly _remindersEnabled = signal<boolean>(true);
  private readonly _reminderTime = signal<string>('08:00');

  // Apariencia
  private readonly _darkMode = signal<boolean>(prefersDarkMode());
  private readonly _reduceAnimations = signal<boolean>(prefersReducedMotion());

  readonly activeDays = this._activeDays.asReadonly();
  readonly duration = this._duration.asReadonly();
  readonly difficulty = this._difficulty.asReadonly();
  readonly remindersEnabled = this._remindersEnabled.asReadonly();
  readonly reminderTime = this._reminderTime.asReadonly();
  readonly darkMode = this._darkMode.asReadonly();
  readonly reduceAnimations = this._reduceAnimations.asReadonly();
  /** Effective motion reduction (user preference or OS). Drives the settings toggle display. */
  readonly animationsReduced = computed(() => this._reduceAnimations() || prefersReducedMotion());
  /** When true, the toggle is on + disabled — reduction comes from the OS (not overridable). */
  readonly motionControlledBySystem = computed(() => prefersReducedMotion());

  constructor() {
    const data = parseStoredJson<SettingsStorage>(localStorage.getItem(STORAGE_KEY));
    if (data) {
      if (
        Array.isArray(data.activeDays) &&
        data.activeDays.length === 7 &&
        data.activeDays.every((d) => typeof d === 'boolean')
      )
        this._activeDays.set([...data.activeDays]);
      if (typeof data.duration === 'number') this._duration.set(data.duration);
      if (data.difficulty && VALID_DIFFICULTIES.includes(data.difficulty))
        this._difficulty.set(data.difficulty);
      if (typeof data.remindersEnabled === 'boolean')
        this._remindersEnabled.set(data.remindersEnabled);
      if (typeof data.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(data.reminderTime))
        this._reminderTime.set(data.reminderTime);
      if (typeof data.darkMode === 'boolean') this._darkMode.set(data.darkMode);
      if (typeof data.reduceAnimations === 'boolean')
        this._reduceAnimations.set(data.reduceAnimations);
    }

    effect(() => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeDays: this._activeDays(),
          duration: this._duration(),
          difficulty: this._difficulty(),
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

  setDuration(minutes: number): void {
    this._duration.set(minutes);
  }

  setDifficulty(level: Difficulty): void {
    this._difficulty.set(level);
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
    this._duration.set(15);
    this._difficulty.set('medium');
    this._remindersEnabled.set(true);
    this._reminderTime.set('08:00');
    this._darkMode.set(false);
    this._reduceAnimations.set(false);
  }
}
