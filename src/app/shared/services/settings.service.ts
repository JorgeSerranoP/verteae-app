import { Injectable, signal } from '@angular/core';

export type Difficulty = 'easy' | 'medium' | 'hard';

@Injectable({ providedIn: 'root' })
export class SettingsService {
    // Rutina
    private readonly _activeDays = signal<boolean[]>([true, true, true, true, true, false, false]);
    private readonly _duration = signal<number>(15);
    private readonly _difficulty = signal<Difficulty>('medium');

    // Recordatorios
    private readonly _remindersEnabled = signal<boolean>(true);
    private readonly _reminderTime = signal<string>('08:00');

    // Apariencia
    private readonly _darkMode = signal<boolean>(false);
    private readonly _reduceAnimations = signal<boolean>(false);

    readonly activeDays = this._activeDays.asReadonly();
    readonly duration = this._duration.asReadonly();
    readonly difficulty = this._difficulty.asReadonly();
    readonly remindersEnabled = this._remindersEnabled.asReadonly();
    readonly reminderTime = this._reminderTime.asReadonly();
    readonly darkMode = this._darkMode.asReadonly();
    readonly reduceAnimations = this._reduceAnimations.asReadonly();

    toggleDay(index: number): void {
        this._activeDays.update((days) => days.map((d, i) => (i === index ? !d : d)));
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
        this._activeDays.set([true, true, true, true, true, false, false]);
        this._duration.set(15);
        this._difficulty.set('medium');
        this._remindersEnabled.set(true);
        this._reminderTime.set('08:00');
        this._darkMode.set(false);
        this._reduceAnimations.set(false);
    }
}
