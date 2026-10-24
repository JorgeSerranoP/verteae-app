import { computed, effect, Injectable, signal } from '@angular/core';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { DayState } from '../models/progress.model';
import { getDaysInMonth, getMondayOf, toDateKey } from '../utils/calendar.utils';
import { parseStoredJson } from '../utils/storage.utils';

interface SessionDurationEntry {
  date: string;
  durationSeconds: number;
}

interface ProgressStorage {
  dates: string[];
  durations: Record<string, number>;
}

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly _completedDates = signal<ReadonlySet<string>>(new Set());
  private readonly _sessionDurations = signal<ReadonlyMap<string, number>>(new Map());

  readonly completedDates = this._completedDates.asReadonly();

  constructor() {
    const data = parseStoredJson<string[] | ProgressStorage>(
      localStorage.getItem(STORAGE_KEYS.progress),
    );
    if (data) {
      if (Array.isArray(data)) {
        this._completedDates.set(new Set(data));
      } else {
        if (Array.isArray(data.dates)) this._completedDates.set(new Set(data.dates));
        if (data.durations && typeof data.durations === 'object') {
          this._sessionDurations.set(
            new Map(
              Object.entries(data.durations).map(([date, seconds]) => [date, Number(seconds)]),
            ),
          );
        }
      }
    }

    effect(() => {
      const payload: ProgressStorage = {
        dates: [...this._completedDates()],
        durations: Object.fromEntries(this._sessionDurations()),
      };
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(payload));
    });
  }

  readonly completedThisWeek = computed(() => {
    const completed = this._completedDates();
    const monday = getMondayOf(new Date());
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      if (completed.has(toDateKey(day))) count++;
    }
    return count;
  });

  readonly minutesThisWeek = computed(() => {
    const durations = this._sessionDurations();
    const monday = getMondayOf(new Date());
    let totalSeconds = 0;
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      totalSeconds += durations.get(toDateKey(day)) ?? 0;
    }
    return Math.round(totalSeconds / 60);
  });

  readonly completedThisMonth = computed(() => {
    const completed = this._completedDates();
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    let count = 0;
    for (let d = 1; d <= getDaysInMonth(today); d++) {
      if (completed.has(toDateKey(new Date(year, month, d)))) count++;
    }
    return count;
  });

  isDayComplete(date: Date): boolean {
    return this._completedDates().has(toDateKey(date));
  }

  storedDuration(date: string): number {
    return this._sessionDurations().get(date) ?? 0;
  }

  getDayState(date: Date): Exclude<DayState, 'empty'> {
    const todayKey = toDateKey(new Date());
    const dateKey = toDateKey(date);
    if (dateKey === todayKey) return this.isDayComplete(date) ? 'today-complete' : 'today';
    if (dateKey < todayKey && this.isDayComplete(date)) return 'complete';
    return 'future';
  }

  markSession(date: string, durationSeconds: number): void {
    this._completedDates.update((prev) => new Set([...prev, date]));
    this._sessionDurations.update((prev) => {
      const next = new Map(prev);
      next.set(date, durationSeconds);
      return next;
    });
  }

  mergeCompletedDates(cloudDates: string[]): void {
    if (cloudDates.length === 0) return;
    this._completedDates.update((prev) => new Set([...prev, ...cloudDates]));
  }

  /** Replaces local history with the signed-in account. Used when the user id changes. */
  replaceFromCloud(cloudDates: string[], sessions: SessionDurationEntry[]): void {
    this._completedDates.set(new Set(cloudDates));
    const durations = new Map<string, number>();
    for (const { date, durationSeconds } of sessions) {
      if (durationSeconds <= 0) continue;
      durations.set(date, durationSeconds);
    }
    this._sessionDurations.set(durations);
  }

  mergeSessionDurations(sessions: SessionDurationEntry[]): void {
    if (sessions.length === 0) return;
    this._sessionDurations.update((prev) => {
      const next = new Map(prev);
      for (const { date, durationSeconds } of sessions) {
        if (durationSeconds <= 0) continue;
        const current = next.get(date) ?? 0;
        if (durationSeconds >= current) next.set(date, durationSeconds);
      }
      return next;
    });
  }

  resetProgress(): void {
    this._completedDates.set(new Set());
    this._sessionDurations.set(new Map());
  }
}
